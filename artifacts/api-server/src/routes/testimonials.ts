import { Router } from "express";
import { db, testimonialsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAdmin } from "../middlewares/auth";

const router = Router();

router.get("/testimonials", async (_req, res): Promise<void> => {
  const testimonials = await db.select().from(testimonialsTable)
    .where(eq(testimonialsTable.approved, true))
    .orderBy(testimonialsTable.createdAt);

  res.json(testimonials);
});

router.post("/testimonials", async (req, res): Promise<void> => {
  const { name, quote, category, role } = req.body;
  if (!name || !quote || !category) {
    res.status(400).json({ error: "name, quote, and category are required" });
    return;
  }

  const [testimonial] = await db.insert(testimonialsTable).values({
    name,
    quote,
    category,
    role: role || null,
    approved: false,
  }).returning();

  res.status(201).json(testimonial);
});

router.patch("/admin/testimonials/:id/approve", requireAdmin, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const { approved } = req.body;
  if (typeof approved !== "boolean") {
    res.status(400).json({ error: "approved must be a boolean" });
    return;
  }

  const [testimonial] = await db.update(testimonialsTable)
    .set({ approved })
    .where(eq(testimonialsTable.id, id))
    .returning();

  if (!testimonial) { res.status(404).json({ error: "Testimonial not found" }); return; }

  res.json(testimonial);
});

export default router;
