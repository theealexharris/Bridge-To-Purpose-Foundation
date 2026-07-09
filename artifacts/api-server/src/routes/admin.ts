import { Router } from "express";
import { db, usersTable, resourcesTable, eventsTable, donationsTable, testimonialsTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import { requireAdmin } from "../middlewares/auth";

const router = Router();

router.get("/admin/stats", requireAdmin, async (_req, res): Promise<void> => {
  const [{ totalUsers }] = await db.select({ totalUsers: sql<number>`count(*)::int` }).from(usersTable);
  const [{ totalResources }] = await db.select({ totalResources: sql<number>`count(*)::int` }).from(resourcesTable);
  const [{ totalEvents }] = await db.select({ totalEvents: sql<number>`count(*)::int` }).from(eventsTable);
  const [donationStats] = await db.select({
    totalDonations: sql<number>`count(*)::int`,
    totalDonationAmount: sql<number>`coalesce(sum(amount::numeric), 0)::float`,
  }).from(donationsTable).where(eq(donationsTable.status, "completed"));
  const [{ pendingTestimonials }] = await db.select({
    pendingTestimonials: sql<number>`count(*)::int`,
  }).from(testimonialsTable).where(eq(testimonialsTable.approved, false));

  const usersByRole = await db
    .select({ role: usersTable.role, count: sql<number>`count(*)::int` })
    .from(usersTable)
    .groupBy(usersTable.role);

  res.json({
    totalUsers,
    totalResources,
    totalEvents,
    totalDonations: donationStats?.totalDonations || 0,
    totalDonationAmount: donationStats?.totalDonationAmount || 0,
    pendingTestimonials,
    usersByRole,
  });
});

router.get("/admin/users", requireAdmin, async (req, res): Promise<void> => {
  const page = Math.max(1, parseInt(String(req.query.page || "1"), 10));
  const limit = Math.min(100, Math.max(1, parseInt(String(req.query.limit || "20"), 10)));
  const offset = (page - 1) * limit;

  const users = await db.select().from(usersTable).limit(limit).offset(offset).orderBy(usersTable.createdAt);
  const [{ total }] = await db.select({ total: sql<number>`count(*)::int` }).from(usersTable);

  const data = users.map(u => ({
    id: u.id,
    firstName: u.firstName,
    lastName: u.lastName,
    email: u.email,
    role: u.role,
    populationServed: u.populationServed,
    avatarUrl: u.avatarUrl,
    createdAt: u.createdAt,
  }));

  res.json({ data, total, page, limit });
});

router.patch("/admin/users/:id", requireAdmin, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const { role } = req.body;
  if (!role || !["admin", "mentor", "beneficiary"].includes(role)) {
    res.status(400).json({ error: "role must be admin, mentor, or beneficiary" });
    return;
  }

  const [user] = await db.update(usersTable).set({ role }).where(eq(usersTable.id, id)).returning();
  if (!user) { res.status(404).json({ error: "User not found" }); return; }

  res.json({
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    role: user.role,
    populationServed: user.populationServed,
    avatarUrl: user.avatarUrl,
    createdAt: user.createdAt,
  });
});

export default router;
