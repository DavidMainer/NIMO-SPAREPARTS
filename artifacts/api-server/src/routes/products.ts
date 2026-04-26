import { Router, type IRouter, type Response } from "express";
import { eq, ilike, or, and, desc, type SQL } from "drizzle-orm";
import { db, productsTable, type Product } from "@workspace/db";
import type { AuthenticatedRequest } from "../lib/auth";

const router: IRouter = Router();

function serializeProduct(p: Product) {
  return {
    id: p.id,
    name: p.name,
    description: p.description,
    price: Number(p.price),
    image: p.image,
    stock: p.stock,
    lowStockThreshold: p.lowStockThreshold,
    category: p.category,
    featured: p.featured,
  };
}

router.get(
  "/products",
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const search =
      typeof req.query["search"] === "string" ? req.query["search"].trim() : "";
    const category =
      typeof req.query["category"] === "string"
        ? req.query["category"].trim()
        : "";

    const conditions: SQL[] = [];
    if (search) {
      const searchClause = or(
        ilike(productsTable.name, `%${search}%`),
        ilike(productsTable.description, `%${search}%`),
        ilike(productsTable.category, `%${search}%`),
      );
      if (searchClause) conditions.push(searchClause);
    }
    if (category) {
      conditions.push(eq(productsTable.category, category));
    }

    const baseQuery = db.select().from(productsTable);
    const filtered =
      conditions.length > 0
        ? baseQuery.where(and(...conditions))
        : baseQuery;
    const rows = await filtered.orderBy(desc(productsTable.createdAt));

    res.json(rows.map(serializeProduct));
  },
);

router.get(
  "/products/featured",
  async (_req: AuthenticatedRequest, res: Response): Promise<void> => {
    const rows = await db
      .select()
      .from(productsTable)
      .where(eq(productsTable.featured, true))
      .orderBy(desc(productsTable.createdAt));
    res.json(rows.map(serializeProduct));
  },
);

router.get(
  "/products/:id",
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const raw = Array.isArray(req.params["id"])
      ? req.params["id"][0]
      : req.params["id"];
    const id = Number(raw);
    if (!Number.isFinite(id)) {
      res.status(400).json({ error: "Invalid product id" });
      return;
    }
    const [row] = await db
      .select()
      .from(productsTable)
      .where(eq(productsTable.id, id));
    if (!row) {
      res.status(404).json({ error: "Product not found" });
      return;
    }
    res.json(serializeProduct(row));
  },
);

export default router;
export { serializeProduct };
