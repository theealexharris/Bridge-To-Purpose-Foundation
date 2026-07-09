import { Router } from "express";
import { db, eventsTable, registrationsTable } from "@workspace/db";
import { eq, and, gte, sql } from "drizzle-orm";
import { requireAuth, requireAdmin, optionalAuth } from "../middlewares/auth";

const router = Router();

router.get("/events", optionalAuth, async (req, res): Promise<void> => {
  const upcoming = req.query.upcoming === "true";
  const page = Math.max(1, parseInt(String(req.query.page || "1"), 10));
  const limit = Math.min(50, Math.max(1, parseInt(String(req.query.limit || "10"), 10)));
  const offset = (page - 1) * limit;

  const baseCondition = upcoming ? gte(eventsTable.startDate, new Date()) : undefined;

  const events = baseCondition
    ? await db.select().from(eventsTable).where(baseCondition).orderBy(eventsTable.startDate).limit(limit).offset(offset)
    : await db.select().from(eventsTable).orderBy(eventsTable.startDate).limit(limit).offset(offset);

  const [{ count: total }] = baseCondition
    ? await db.select({ count: sql<number>`count(*)::int` }).from(eventsTable).where(baseCondition)
    : await db.select({ count: sql<number>`count(*)::int` }).from(eventsTable);

  let registeredEventIds = new Set<number>();
  if (req.user) {
    const regs = await db.select().from(registrationsTable).where(eq(registrationsTable.userId, req.user.userId));
    registeredEventIds = new Set(regs.map(r => r.eventId));
  }

  const attendeeCounts = await db
    .select({ eventId: registrationsTable.eventId, count: sql<number>`count(*)::int` })
    .from(registrationsTable)
    .groupBy(registrationsTable.eventId);
  const countMap = new Map(attendeeCounts.map(a => [a.eventId, a.count]));

  const data = events.map(e => ({
    ...e,
    attendeeCount: countMap.get(e.id) || 0,
    isRegistered: registeredEventIds.has(e.id),
  }));

  res.json({ data, total, page, limit });
});

router.get("/events/:id", optionalAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const [event] = await db.select().from(eventsTable).where(eq(eventsTable.id, id));
  if (!event) { res.status(404).json({ error: "Event not found" }); return; }

  const [{ count: attendeeCount }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(registrationsTable)
    .where(eq(registrationsTable.eventId, id));

  let isRegistered = false;
  if (req.user) {
    const [reg] = await db.select().from(registrationsTable)
      .where(and(eq(registrationsTable.userId, req.user.userId), eq(registrationsTable.eventId, id)));
    isRegistered = !!reg;
  }

  res.json({ ...event, attendeeCount, isRegistered });
});

router.post("/events", requireAdmin, async (req, res): Promise<void> => {
  const { title, description, startDate, endDate, location, isVirtual, maxAttendees, tags } = req.body;
  if (!title || !description || !startDate || !location) {
    res.status(400).json({ error: "title, description, startDate, and location are required" });
    return;
  }

  const [event] = await db.insert(eventsTable).values({
    title,
    description,
    startDate: new Date(startDate),
    endDate: endDate ? new Date(endDate) : null,
    location,
    isVirtual: isVirtual ?? false,
    maxAttendees: maxAttendees ?? null,
    tags: tags || [],
  }).returning();

  res.status(201).json({ ...event, attendeeCount: 0, isRegistered: false });
});

router.patch("/events/:id", requireAdmin, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const updates: Record<string, unknown> = {};
  const fields = ["title", "description", "location", "isVirtual", "maxAttendees", "tags"];
  for (const f of fields) {
    if (req.body[f] !== undefined) updates[f] = req.body[f];
  }
  if (req.body.startDate) updates.startDate = new Date(req.body.startDate);
  if (req.body.endDate) updates.endDate = new Date(req.body.endDate);

  const [event] = await db.update(eventsTable).set(updates).where(eq(eventsTable.id, id)).returning();
  if (!event) { res.status(404).json({ error: "Event not found" }); return; }

  const [{ count: attendeeCount }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(registrationsTable)
    .where(eq(registrationsTable.eventId, id));

  res.json({ ...event, attendeeCount, isRegistered: false });
});

router.delete("/events/:id", requireAdmin, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  await db.delete(eventsTable).where(eq(eventsTable.id, id));
  res.sendStatus(204);
});

router.post("/events/:id/register", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const eventId = parseInt(raw, 10);
  if (isNaN(eventId)) { res.status(400).json({ error: "Invalid id" }); return; }

  const [event] = await db.select().from(eventsTable).where(eq(eventsTable.id, eventId));
  if (!event) { res.status(404).json({ error: "Event not found" }); return; }

  const userId = req.user!.userId;
  const [existing] = await db.select().from(registrationsTable)
    .where(and(eq(registrationsTable.userId, userId), eq(registrationsTable.eventId, eventId)));

  if (existing) {
    await db.delete(registrationsTable).where(eq(registrationsTable.id, existing.id));
    res.json({ registered: false, message: "Registration cancelled" });
  } else {
    if (event.maxAttendees) {
      const [{ count }] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(registrationsTable)
        .where(eq(registrationsTable.eventId, eventId));
      if (count >= event.maxAttendees) {
        res.status(400).json({ error: "Event is full" });
        return;
      }
    }
    await db.insert(registrationsTable).values({ userId, eventId });
    res.json({ registered: true, message: "Successfully registered" });
  }
});

export default router;
