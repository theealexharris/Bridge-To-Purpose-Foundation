import { Router } from "express";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth";

const router = Router();

router.get("/users/profile", requireAuth, async (req, res): Promise<void> => {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.user!.userId));
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  res.json({
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    role: user.role,
    populationServed: user.populationServed,
    bio: user.bio,
    goals: user.goals,
    skills: user.skills,
    phone: user.phone,
    avatarUrl: user.avatarUrl,
    createdAt: user.createdAt,
  });
});

router.patch("/users/profile", requireAuth, async (req, res): Promise<void> => {
  const { firstName, lastName, bio, goals, skills, phone, populationServed } = req.body;

  const updates: Record<string, string | null> = {};
  if (firstName !== undefined) updates.firstName = firstName;
  if (lastName !== undefined) updates.lastName = lastName;
  if (bio !== undefined) updates.bio = bio;
  if (goals !== undefined) updates.goals = goals;
  if (skills !== undefined) updates.skills = skills;
  if (phone !== undefined) updates.phone = phone;
  if (populationServed !== undefined) updates.populationServed = populationServed;

  const [user] = await db.update(usersTable).set(updates).where(eq(usersTable.id, req.user!.userId)).returning();

  res.json({
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    role: user.role,
    populationServed: user.populationServed,
    bio: user.bio,
    goals: user.goals,
    skills: user.skills,
    phone: user.phone,
    avatarUrl: user.avatarUrl,
    createdAt: user.createdAt,
  });
});

export default router;
