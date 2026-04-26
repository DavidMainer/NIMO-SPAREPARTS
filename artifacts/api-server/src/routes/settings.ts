import { Router, type IRouter, type Response } from "express";
import { sql } from "drizzle-orm";
import { db, siteSettingsTable } from "@workspace/db";
import { AdminUpdateSettingsBody } from "@workspace/api-zod";
import { requireAdmin, type AuthenticatedRequest } from "../lib/auth";

const router: IRouter = Router();

const KEYS = [
  "contactPhone1",
  "contactPhone2",
  "contactEmail",
  "socialFacebook",
  "socialInstagram",
  "socialTwitter",
  "socialWhatsapp",
  "heroImage",
] as const;

const DEFAULTS: Record<(typeof KEYS)[number], string> = {
  contactPhone1: "0725218828",
  contactPhone2: "0722886402",
  contactEmail: "support@nimoautomotives.com",
  socialFacebook: "",
  socialInstagram: "",
  socialTwitter: "",
  socialWhatsapp: "",
  heroImage: "",
};

async function loadSettings(): Promise<Record<string, string>> {
  const rows = await db.select().from(siteSettingsTable);
  const map = new Map(rows.map((r) => [r.key, r.value]));
  const out: Record<string, string> = {};
  for (const key of KEYS) {
    out[key] = map.get(key) ?? DEFAULTS[key];
  }
  return out;
}

async function writeSettings(values: Record<string, string>) {
  for (const [key, value] of Object.entries(values)) {
    await db
      .insert(siteSettingsTable)
      .values({ key, value, updatedAt: new Date() })
      .onConflictDoUpdate({
        target: siteSettingsTable.key,
        set: { value, updatedAt: sql`now()` },
      });
  }
}

router.get(
  "/settings/public",
  async (_req: AuthenticatedRequest, res: Response): Promise<void> => {
    res.json(await loadSettings());
  },
);

router.get(
  "/admin/settings",
  requireAdmin,
  async (_req: AuthenticatedRequest, res: Response): Promise<void> => {
    res.json(await loadSettings());
  },
);

router.put(
  "/admin/settings",
  requireAdmin,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const parsed = AdminUpdateSettingsBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }
    const update: Record<string, string> = {};
    for (const key of KEYS) {
      const v = (parsed.data as Record<string, unknown>)[key];
      if (typeof v === "string") update[key] = v;
    }
    await writeSettings(update);
    res.json(await loadSettings());
  },
);

export default router;
