import { Router, type IRouter, type Response } from "express";
import { eq } from "drizzle-orm";
import { db, usersTable } from "@workspace/db";
import { RegisterBody, LoginBody, UpdateProfileBody } from "@workspace/api-zod";
import {
  hashPassword,
  verifyPassword,
  signToken,
  requireAuth,
  type AuthenticatedRequest,
} from "../lib/auth";

const router: IRouter = Router();

router.post(
  "/auth/register",
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const parsed = RegisterBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }
    const { name, email, password } = parsed.data;

    const existing = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.email, email.toLowerCase()));
    if (existing.length > 0) {
      res.status(400).json({ error: "Email already registered" });
      return;
    }

    const passwordHash = await hashPassword(password);
    const [user] = await db
      .insert(usersTable)
      .values({
        name,
        email: email.toLowerCase(),
        passwordHash,
        role: "customer",
      })
      .returning();

    if (!user) {
      res.status(500).json({ error: "Failed to create account" });
      return;
    }

    const role = user.role === "admin" ? "admin" : "customer";
    const token = signToken({
      sub: user.id,
      role,
      email: user.email,
      name: user.name,
    });

    res.status(201).json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role,
      },
    });
  },
);

router.post(
  "/auth/login",
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const parsed = LoginBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }
    const { email, password } = parsed.data;

    const [user] = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.email, email.toLowerCase()));

    if (!user) {
      res.status(401).json({ error: "Invalid email or password" });
      return;
    }

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      res.status(401).json({ error: "Invalid email or password" });
      return;
    }

    const role = user.role === "admin" ? "admin" : "customer";
    const token = signToken({
      sub: user.id,
      role,
      email: user.email,
      name: user.name,
    });

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role,
      },
    });
  },
);

router.get(
  "/auth/me",
  requireAuth,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const userId = req.user!.sub;
    const [user] = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.id, userId));
    if (!user) {
      res.status(401).json({ error: "User not found" });
      return;
    }
    const role = user.role === "admin" ? "admin" : "customer";
    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      role,
    });
  },
);

router.patch(
  "/auth/me",
  requireAuth,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const parsed = UpdateProfileBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }
    const { email, currentPassword, newPassword } = parsed.data;
    const userId = req.user!.sub;

    const [user] = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.id, userId));
    if (!user) {
      res.status(401).json({ error: "User not found" });
      return;
    }

    const updates: { email?: string; passwordHash?: string } = {};

    if (email && email.toLowerCase() !== user.email) {
      const normalized = email.toLowerCase();
      const existing = await db
        .select()
        .from(usersTable)
        .where(eq(usersTable.email, normalized));
      if (existing.length > 0 && existing[0]!.id !== userId) {
        res.status(400).json({ error: "Email already in use" });
        return;
      }
      updates.email = normalized;
    }

    if (newPassword) {
      if (!currentPassword) {
        res.status(400).json({ error: "Current password is required" });
        return;
      }
      const valid = await verifyPassword(currentPassword, user.passwordHash);
      if (!valid) {
        res.status(400).json({ error: "Current password is incorrect" });
        return;
      }
      updates.passwordHash = await hashPassword(newPassword);
    }

    if (Object.keys(updates).length === 0) {
      const role = user.role === "admin" ? "admin" : "customer";
      const token = signToken({
        sub: user.id,
        role,
        email: user.email,
        name: user.name,
      });
      res.json({
        token,
        user: { id: user.id, name: user.name, email: user.email, role },
      });
      return;
    }

    const [updated] = await db
      .update(usersTable)
      .set(updates)
      .where(eq(usersTable.id, userId))
      .returning();
    if (!updated) {
      res.status(500).json({ error: "Failed to update profile" });
      return;
    }

    const role = updated.role === "admin" ? "admin" : "customer";
    const token = signToken({
      sub: updated.id,
      role,
      email: updated.email,
      name: updated.name,
    });
    res.json({
      token,
      user: {
        id: updated.id,
        name: updated.name,
        email: updated.email,
        role,
      },
    });
  },
);

export default router;
