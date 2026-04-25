import { Router, type IRouter, type Response } from "express";
import { eq, desc, inArray, and } from "drizzle-orm";
import {
  db,
  ordersTable,
  orderItemsTable,
  productsTable,
  usersTable,
  type Order,
  type OrderItem,
  type Product,
  type User,
} from "@workspace/db";
import { CreateOrderBody } from "@workspace/api-zod";
import { requireAuth, type AuthenticatedRequest } from "../lib/auth";

const router: IRouter = Router();

interface OrderWithItems {
  order: Order;
  user: Pick<User, "id" | "name" | "email">;
  items: OrderItem[];
}

function serializeOrder(o: OrderWithItems) {
  return {
    id: o.order.id,
    userId: o.order.userId,
    userName: o.user.name,
    userEmail: o.user.email,
    totalPrice: Number(o.order.totalPrice),
    status: o.order.status,
    shippingAddress: o.order.shippingAddress,
    createdAt: o.order.createdAt.toISOString(),
    items: o.items.map((it) => ({
      id: it.id,
      productId: it.productId,
      productName: it.productName,
      productImage: it.productImage,
      unitPrice: Number(it.unitPrice),
      quantity: it.quantity,
    })),
  };
}

async function loadOrdersWithItems(
  orders: Order[],
): Promise<OrderWithItems[]> {
  if (orders.length === 0) return [];
  const orderIds = orders.map((o) => o.id);
  const userIds = Array.from(new Set(orders.map((o) => o.userId)));
  const [items, users] = await Promise.all([
    db
      .select()
      .from(orderItemsTable)
      .where(inArray(orderItemsTable.orderId, orderIds)),
    db.select().from(usersTable).where(inArray(usersTable.id, userIds)),
  ]);
  const userMap = new Map(users.map((u) => [u.id, u]));
  return orders.map((order) => {
    const u = userMap.get(order.userId);
    return {
      order,
      user: {
        id: order.userId,
        name: u?.name ?? "Unknown",
        email: u?.email ?? "",
      },
      items: items.filter((it) => it.orderId === order.id),
    };
  });
}

router.get(
  "/orders",
  requireAuth,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const userId = req.user!.sub;
    const orders = await db
      .select()
      .from(ordersTable)
      .where(eq(ordersTable.userId, userId))
      .orderBy(desc(ordersTable.createdAt));
    const enriched = await loadOrdersWithItems(orders);
    res.json(enriched.map(serializeOrder));
  },
);

router.get(
  "/orders/:id",
  requireAuth,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const raw = Array.isArray(req.params["id"])
      ? req.params["id"][0]
      : req.params["id"];
    const id = Number(raw);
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
    const [enriched] = await loadOrdersWithItems([order]);
    res.json(serializeOrder(enriched!));
  },
);

router.post(
  "/orders",
  requireAuth,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const parsed = CreateOrderBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }
    const { items, shippingAddress } = parsed.data;
    if (items.length === 0) {
      res.status(400).json({ error: "Cart is empty" });
      return;
    }

    const productIds = Array.from(new Set(items.map((it) => it.productId)));
    const products = await db
      .select()
      .from(productsTable)
      .where(inArray(productsTable.id, productIds));
    const productMap = new Map<number, Product>(
      products.map((p) => [p.id, p]),
    );

    let total = 0;
    const orderItemsData: Array<{
      productId: number;
      productName: string;
      productImage: string;
      unitPrice: string;
      quantity: number;
    }> = [];
    for (const it of items) {
      const product = productMap.get(it.productId);
      if (!product) {
        res
          .status(400)
          .json({ error: `Product ${it.productId} not found` });
        return;
      }
      if (product.stock < it.quantity) {
        res
          .status(400)
          .json({ error: `Not enough stock for ${product.name}` });
        return;
      }
      const unit = Number(product.price);
      total += unit * it.quantity;
      orderItemsData.push({
        productId: product.id,
        productName: product.name,
        productImage: product.image,
        unitPrice: product.price,
        quantity: it.quantity,
      });
    }

    const userId = req.user!.sub;
    const [order] = await db
      .insert(ordersTable)
      .values({
        userId,
        totalPrice: total.toFixed(2),
        status: "pending",
        shippingAddress,
      })
      .returning();
    if (!order) {
      res.status(500).json({ error: "Failed to create order" });
      return;
    }

    await db
      .insert(orderItemsTable)
      .values(orderItemsData.map((it) => ({ ...it, orderId: order.id })));

    // decrement stock
    for (const it of items) {
      const product = productMap.get(it.productId)!;
      await db
        .update(productsTable)
        .set({ stock: product.stock - it.quantity })
        .where(eq(productsTable.id, product.id));
    }

    const [enriched] = await loadOrdersWithItems([order]);
    res.status(201).json(serializeOrder(enriched!));
  },
);

export default router;
export { serializeOrder, loadOrdersWithItems };
