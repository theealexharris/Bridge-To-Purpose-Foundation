import { Router } from "express";
import { db, resourcesTable, favoritesTable } from "@workspace/db";
import { eq, and, ilike, or, sql } from "drizzle-orm";
import { requireAuth, requireAdmin, optionalAuth } from "../middlewares/auth";

const router = Router();

router.get("/resources/stats", async (_req, res): Promise<void> => {
  const stats = await db
    .select({
      category: resourcesTable.category,
      count: sql<number>`count(*)::int`,
    })
    .from(resourcesTable)
    .groupBy(resourcesTable.category)
    .orderBy(resourcesTable.category);

  res.json(stats);
});

router.get("/resources", optionalAuth, async (req, res): Promise<void> => {
  const search = typeof req.query.search === "string" ? req.query.search : undefined;
  const category = typeof req.query.category === "string" ? req.query.category : undefined;
  const page = Math.max(1, parseInt(String(req.query.page || "1"), 10));
  const limit = Math.min(50, Math.max(1, parseInt(String(req.query.limit || "12"), 10)));
  const offset = (page - 1) * limit;

  let conditions: ReturnType<typeof eq>[] = [];
  if (category) conditions.push(eq(resourcesTable.category, category));

  const baseQuery = db.select().from(resourcesTable);
  const countQuery = db.select({ count: sql<number>`count(*)::int` }).from(resourcesTable);

  let resources;
  let total;

  if (search && category) {
    resources = await db.select().from(resourcesTable)
      .where(and(
        eq(resourcesTable.category, category),
        or(
          ilike(resourcesTable.title, `%${search}%`),
          ilike(resourcesTable.description, `%${search}%`)
        )
      ))
      .limit(limit)
      .offset(offset);

    const [ct] = await db.select({ count: sql<number>`count(*)::int` }).from(resourcesTable)
      .where(and(
        eq(resourcesTable.category, category),
        or(
          ilike(resourcesTable.title, `%${search}%`),
          ilike(resourcesTable.description, `%${search}%`)
        )
      ));
    total = ct.count;
  } else if (search) {
    resources = await db.select().from(resourcesTable)
      .where(or(
        ilike(resourcesTable.title, `%${search}%`),
        ilike(resourcesTable.description, `%${search}%`)
      ))
      .limit(limit)
      .offset(offset);

    const [ct] = await db.select({ count: sql<number>`count(*)::int` }).from(resourcesTable)
      .where(or(
        ilike(resourcesTable.title, `%${search}%`),
        ilike(resourcesTable.description, `%${search}%`)
      ));
    total = ct.count;
  } else if (category) {
    resources = await db.select().from(resourcesTable)
      .where(eq(resourcesTable.category, category))
      .limit(limit)
      .offset(offset);

    const [ct] = await db.select({ count: sql<number>`count(*)::int` }).from(resourcesTable)
      .where(eq(resourcesTable.category, category));
    total = ct.count;
  } else {
    resources = await db.select().from(resourcesTable).limit(limit).offset(offset);
    const [ct] = await db.select({ count: sql<number>`count(*)::int` }).from(resourcesTable);
    total = ct.count;
  }

  let favoritedIds = new Set<number>();
  if (req.user) {
    const favs = await db.select().from(favoritesTable).where(eq(favoritesTable.userId, req.user.userId));
    favoritedIds = new Set(favs.map(f => f.resourceId));
  }

  const data = resources.map(r => ({
    ...r,
    isFavorited: favoritedIds.has(r.id),
  }));

  res.json({ data, total, page, limit });
});

router.get("/resources/:id", optionalAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const [resource] = await db.select().from(resourcesTable).where(eq(resourcesTable.id, id));
  if (!resource) {
    res.status(404).json({ error: "Resource not found" });
    return;
  }

  let isFavorited = false;
  if (req.user) {
    const [fav] = await db.select().from(favoritesTable)
      .where(and(eq(favoritesTable.userId, req.user.userId), eq(favoritesTable.resourceId, id)));
    isFavorited = !!fav;
  }

  res.json({ ...resource, isFavorited });
});

router.post("/resources", requireAdmin, async (req, res): Promise<void> => {
  const { title, category, description, address, phone, website, email, tags } = req.body;
  if (!title || !category || !description) {
    res.status(400).json({ error: "title, category, and description are required" });
    return;
  }

  const [resource] = await db.insert(resourcesTable).values({
    title,
    category,
    description,
    address: address || null,
    phone: phone || null,
    website: website || null,
    email: email || null,
    tags: tags || [],
  }).returning();

  res.status(201).json({ ...resource, isFavorited: false });
});

router.patch("/resources/:id", requireAdmin, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const updates: Record<string, unknown> = {};
  const fields = ["title", "category", "description", "address", "phone", "website", "email", "tags"];
  for (const f of fields) {
    if (req.body[f] !== undefined) updates[f] = req.body[f];
  }

  const [resource] = await db.update(resourcesTable).set(updates).where(eq(resourcesTable.id, id)).returning();
  if (!resource) { res.status(404).json({ error: "Resource not found" }); return; }

  res.json({ ...resource, isFavorited: false });
});

router.delete("/resources/:id", requireAdmin, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  await db.delete(resourcesTable).where(eq(resourcesTable.id, id));
  res.sendStatus(204);
});

router.post("/resources/:id/favorite", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const resourceId = parseInt(raw, 10);
  if (isNaN(resourceId)) { res.status(400).json({ error: "Invalid id" }); return; }

  const userId = req.user!.userId;
  const [existing] = await db.select().from(favoritesTable)
    .where(and(eq(favoritesTable.userId, userId), eq(favoritesTable.resourceId, resourceId)));

  if (existing) {
    await db.delete(favoritesTable).where(eq(favoritesTable.id, existing.id));
    res.json({ isFavorited: false });
  } else {
    await db.insert(favoritesTable).values({ userId, resourceId });
    res.json({ isFavorited: true });
  }
});

export default router;
