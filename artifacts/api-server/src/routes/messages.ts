import { Router, type IRouter, type Response } from "express";
import { eq, and, asc, inArray } from "drizzle-orm";
import {
  db,
  ordersTable,
  orderMessagesTable,
  usersTable,
} from "@workspace/db";
import { SendOrderMessageBody } from "@workspace/api-zod";
import { requireAuth, type AuthenticatedRequest } from "../lib/auth";

const router: IRouter = Router();

router.get(
  "/orders/:id/messages",
  requireAuth,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const id = Number(req.params["id"]);
    if (!Number.isFinite(id)) {
      res.status(400).json({ error: "Invalid order id" });
      return;
    }
    const userId = req.user!.sub;
    const isAdmin = req.user!.role === "admin";

    const [order] = await db
      .select()
      .from(ordersTable)
      .where(
        isAdmin
          ? eq(ordersTable.id, id)
          : and(eq(ordersTable.id, id), eq(ordersTable.userId, userId)),
      );
    if (!order) {
      res.status(404).json({ error: "Order not found" });
      return;
    }

    const messages = await db
      .select()
      .from(orderMessagesTable)
      .where(eq(orderMessagesTable.orderId, id))
      .orderBy(asc(orderMessagesTable.createdAt));

    const senderIds = Array.from(new Set(messages.map((m) => m.senderId)));
    const senders = senderIds.length
      ? await db.select().from(usersTable).where(inArray(usersTable.id, senderIds))
      : [];
    const senderMap = new Map(senders.map((u) => [u.id, u]));

    res.json(
      messages.map((m) => ({
        id: m.id,
        orderId: m.orderId,
        senderId: m.senderId,
        senderName: senderMap.get(m.senderId)?.name ?? "Unknown",
        senderRole: m.senderRole === "admin" ? "admin" : "customer",
        body: m.body,
        createdAt: m.createdAt.toISOString(),
      })),
    );
  },
);

router.post(
  "/orders/:id/messages",
  requireAuth,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const id = Number(req.params["id"]);
    if (!Number.isFinite(id)) {
      res.status(400).json({ error: "Invalid order id" });
      return;
    }
    const parsed = SendOrderMessageBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }
    const userId = req.user!.sub;
    const isAdmin = req.user!.role === "admin";

    const [order] = await db
      .select()
      .from(ordersTable)
      .where(
        isAdmin
          ? eq(ordersTable.id, id)
          : and(eq(ordersTable.id, id), eq(ordersTable.userId, userId)),
      );
    if (!order) {
      res.status(404).json({ error: "Order not found" });
      return;
    }

    const [created] = await db
      .insert(orderMessagesTable)
      .values({
        orderId: id,
        senderId: userId,
        senderRole: isAdmin ? "admin" : "customer",
        body: parsed.data.body.trim(),
      })
      .returning();
    if (!created) {
      res.status(500).json({ error: "Failed to send message" });
      return;
    }

    const [sender] = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.id, userId));

    res.status(201).json({
      id: created.id,
      orderId: created.orderId,
      senderId: created.senderId,
      senderName: sender?.name ?? "Unknown",
      senderRole: created.senderRole === "admin" ? "admin" : "customer",
      body: created.body,
      createdAt: created.createdAt.toISOString(),
    });
  },
);

export default router;
