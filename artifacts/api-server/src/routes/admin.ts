import { Router, type IRouter, type Response } from "express";
import { eq, desc, sql, lte, asc } from "drizzle-orm";
import {
  db,
  productsTable,
  ordersTable,
  usersTable,
  type Product,
} from "@workspace/db";
import {
  AdminCreateProductBody,
  AdminUpdateProductBody,
  AdminUpdateOrderStatusBody,
} from "@workspace/api-zod";
import { requireAdmin, type AuthenticatedRequest } from "../lib/auth";
import { serializeProduct } from "./products";
import { loadOrdersWithItems, serializeOrder } from "./orders";

const router: IRouter = Router();

router.post(
  "/admin/products",
  requireAdmin,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const parsed = AdminCreateProductBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }
    const data = parsed.data;
    const [product] = await db
      .insert(productsTable)
      .values({
        name: data.name,
        description: data.description,
        price: data.price.toFixed(2),
        image: data.image,
        stock: data.stock,
        lowStockThreshold: data.lowStockThreshold ?? 5,
        category: data.category,
        featured: data.featured ?? false,
      })
      .returning();
    if (!product) {
      res.status(500).json({ error: "Failed to create product" });
      return;
    }
    res.status(201).json(serializeProduct(product));
  },
);

router.patch(
  "/admin/products/:id",
  requireAdmin,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const raw = Array.isArray(req.params["id"])
      ? req.params["id"][0]
      : req.params["id"];
    const id = Number(raw);
    if (!Number.isFinite(id)) {
      res.status(400).json({ error: "Invalid product id" });
      return;
    }
    const parsed = AdminUpdateProductBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }
    const data = parsed.data;
    const update: Partial<Product> = {};
    if (data.name !== undefined) update.name = data.name;
    if (data.description !== undefined) update.description = data.description;
    if (data.price !== undefined) update.price = data.price.toFixed(2);
    if (data.image !== undefined) update.image = data.image;
    if (data.stock !== undefined) update.stock = data.stock;
    if (data.lowStockThreshold !== undefined)
      update.lowStockThreshold = data.lowStockThreshold;
    if (data.category !== undefined) update.category = data.category;
    if (data.featured !== undefined) update.featured = data.featured;

    if (Object.keys(update).length === 0) {
      const [existing] = await db
        .select()
        .from(productsTable)
        .where(eq(productsTable.id, id));
      if (!existing) {
        res.status(404).json({ error: "Product not found" });
        return;
      }
      res.json(serializeProduct(existing));
      return;
    }

    const [product] = await db
      .update(productsTable)
      .set(update)
      .where(eq(productsTable.id, id))
      .returning();
    if (!product) {
      res.status(404).json({ error: "Product not found" });
      return;
    }
    res.json(serializeProduct(product));
  },
);

router.delete(
  "/admin/products/:id",
  requireAdmin,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const raw = Array.isArray(req.params["id"])
      ? req.params["id"][0]
      : req.params["id"];
    const id = Number(raw);
    if (!Number.isFinite(id)) {
      res.status(400).json({ error: "Invalid product id" });
      return;
    }
    const [deleted] = await db
      .delete(productsTable)
      .where(eq(productsTable.id, id))
      .returning();
    if (!deleted) {
      res.status(404).json({ error: "Product not found" });
      return;
    }
    res.sendStatus(204);
  },
);

router.get(
  "/admin/orders",
  requireAdmin,
  async (_req: AuthenticatedRequest, res: Response): Promise<void> => {
    const orders = await db
      .select()
      .from(ordersTable)
      .orderBy(desc(ordersTable.createdAt));
    const enriched = await loadOrdersWithItems(orders);
    res.json(enriched.map(serializeOrder));
  },
);

router.patch(
  "/admin/orders/:id/status",
  requireAdmin,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const raw = Array.isArray(req.params["id"])
      ? req.params["id"][0]
      : req.params["id"];
    const id = Number(raw);
    if (!Number.isFinite(id)) {
      res.status(400).json({ error: "Invalid order id" });
      return;
    }
    const parsed = AdminUpdateOrderStatusBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }
    const [order] = await db
      .update(ordersTable)
      .set({ status: parsed.data.status })
      .where(eq(ordersTable.id, id))
      .returning();
    if (!order) {
      res.status(404).json({ error: "Order not found" });
      return;
    }
    const [enriched] = await loadOrdersWithItems([order]);
    res.json(serializeOrder(enriched!));
  },
);

router.get(
  "/admin/low-stock",
  requireAdmin,
  async (_req: AuthenticatedRequest, res: Response): Promise<void> => {
    const rows = await db
      .select()
      .from(productsTable)
      .where(lte(productsTable.stock, productsTable.lowStockThreshold))
      .orderBy(asc(productsTable.stock), asc(productsTable.name));
    res.json(rows.map(serializeProduct));
  },
);

router.get(
  "/admin/stats",
  requireAdmin,
  async (_req: AuthenticatedRequest, res: Response): Promise<void> => {
    const [orderStats] = await db
      .select({
        total: sql<string>`count(*)::text`,
        revenue: sql<string>`coalesce(sum(${ordersTable.totalPrice}), 0)::text`,
        pending: sql<string>`sum(case when ${ordersTable.status} in ('pending', 'processing') then 1 else 0 end)::text`,
        shipped: sql<string>`sum(case when ${ordersTable.status} = 'shipped' then 1 else 0 end)::text`,
        delivered: sql<string>`sum(case when ${ordersTable.status} = 'delivered' then 1 else 0 end)::text`,
      })
      .from(ordersTable);

    const [productStats] = await db
      .select({
        total: sql<string>`count(*)::text`,
      })
      .from(productsTable);

    const [lowStock] = await db
      .select({
        total: sql<string>`count(*)::text`,
      })
      .from(productsTable)
      .where(lte(productsTable.stock, productsTable.lowStockThreshold));

    const [customerStats] = await db
      .select({
        total: sql<string>`count(*)::text`,
      })
      .from(usersTable)
      .where(eq(usersTable.role, "customer"));

    res.json({
      totalOrders: Number(orderStats?.total ?? 0),
      totalRevenue: Number(orderStats?.revenue ?? 0),
      pendingOrders: Number(orderStats?.pending ?? 0),
      shippedOrders: Number(orderStats?.shipped ?? 0),
      deliveredOrders: Number(orderStats?.delivered ?? 0),
      totalProducts: Number(productStats?.total ?? 0),
      lowStockProducts: Number(lowStock?.total ?? 0),
      totalCustomers: Number(customerStats?.total ?? 0),
    });
  },
);

export default router;
