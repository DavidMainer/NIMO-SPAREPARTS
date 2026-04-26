import { Router, type IRouter, type Response } from "express";
import { sql, gte, and, isNotNull } from "drizzle-orm";
import {
  db,
  pageVisitsTable,
  ordersTable,
} from "@workspace/db";
import { TrackVisitBody } from "@workspace/api-zod";
import { requireAdmin, type AuthenticatedRequest } from "../lib/auth";

const router: IRouter = Router();

router.post(
  "/analytics/visit",
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const parsed = TrackVisitBody.safeParse(req.body);
    if (!parsed.success) {
      res.sendStatus(204);
      return;
    }
    const userId = req.user?.sub ?? null;
    await db.insert(pageVisitsTable).values({
      path: parsed.data.path.slice(0, 500),
      sessionId: parsed.data.sessionId.slice(0, 128),
      userId,
    });
    res.sendStatus(204);
  },
);

router.get(
  "/admin/analytics",
  requireAdmin,
  async (_req: AuthenticatedRequest, res: Response): Promise<void> => {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const sevenDaysAgo = new Date(todayStart.getTime() - 6 * 24 * 60 * 60 * 1000);
    const fifteenMinAgo = new Date(now.getTime() - 15 * 60 * 1000);

    const [todayVisits] = await db
      .select({ c: sql<string>`count(*)::text` })
      .from(pageVisitsTable)
      .where(gte(pageVisitsTable.createdAt, todayStart));

    const [weekVisits] = await db
      .select({ c: sql<string>`count(*)::text` })
      .from(pageVisitsTable)
      .where(gte(pageVisitsTable.createdAt, sevenDaysAgo));

    const [activeRow] = await db
      .select({ c: sql<string>`count(distinct ${pageVisitsTable.sessionId})::text` })
      .from(pageVisitsTable)
      .where(gte(pageVisitsTable.createdAt, fifteenMinAgo));

    const [loggedInRow] = await db
      .select({ c: sql<string>`count(distinct ${pageVisitsTable.userId})::text` })
      .from(pageVisitsTable)
      .where(
        and(
          gte(pageVisitsTable.createdAt, fifteenMinAgo),
          isNotNull(pageVisitsTable.userId),
        ),
      );

    const [todayOrders] = await db
      .select({ c: sql<string>`count(*)::text` })
      .from(ordersTable)
      .where(gte(ordersTable.createdAt, todayStart));

    const [weekOrders] = await db
      .select({ c: sql<string>`count(*)::text` })
      .from(ordersTable)
      .where(gte(ordersTable.createdAt, sevenDaysAgo));

    const visitsDaily = await db
      .select({
        date: sql<string>`to_char(date_trunc('day', ${pageVisitsTable.createdAt}), 'YYYY-MM-DD')`,
        c: sql<string>`count(*)::text`,
      })
      .from(pageVisitsTable)
      .where(gte(pageVisitsTable.createdAt, sevenDaysAgo))
      .groupBy(sql`date_trunc('day', ${pageVisitsTable.createdAt})`);

    const ordersDaily = await db
      .select({
        date: sql<string>`to_char(date_trunc('day', ${ordersTable.createdAt}), 'YYYY-MM-DD')`,
        c: sql<string>`count(*)::text`,
      })
      .from(ordersTable)
      .where(gte(ordersTable.createdAt, sevenDaysAgo))
      .groupBy(sql`date_trunc('day', ${ordersTable.createdAt})`);

    const visitMap = new Map(visitsDaily.map((r) => [r.date, Number(r.c)]));
    const orderMap = new Map(ordersDaily.map((r) => [r.date, Number(r.c)]));
    const daily: Array<{ date: string; visits: number; orders: number }> = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(todayStart.getTime() - i * 24 * 60 * 60 * 1000);
      const key = d.toISOString().slice(0, 10);
      daily.push({
        date: key,
        visits: visitMap.get(key) ?? 0,
        orders: orderMap.get(key) ?? 0,
      });
    }

    res.json({
      visitsToday: Number(todayVisits?.c ?? 0),
      visitsLast7Days: Number(weekVisits?.c ?? 0),
      activeSessions: Number(activeRow?.c ?? 0),
      loggedInUsers: Number(loggedInRow?.c ?? 0),
      ordersToday: Number(todayOrders?.c ?? 0),
      ordersLast7Days: Number(weekOrders?.c ?? 0),
      daily,
    });
  },
);

export default router;
