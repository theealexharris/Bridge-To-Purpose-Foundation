import { Router } from "express";
import { db, donationsTable } from "@workspace/db";
import { eq, sql, sum } from "drizzle-orm";
import { requireAuth, optionalAuth } from "../middlewares/auth";
import { logger } from "../lib/logger";
import Stripe from "stripe";

const router = Router();

const stripeKey = process.env.STRIPE_SECRET_KEY;
const stripe = stripeKey ? new Stripe(stripeKey, { apiVersion: "2026-06-24.dahlia" }) : null;

router.get("/donations/stats", async (_req, res): Promise<void> => {
  const [stats] = await db.select({
    totalRaised: sql<number>`coalesce(sum(amount::numeric), 0)::float`,
    totalDonors: sql<number>`count(distinct user_id)::int`,
  }).from(donationsTable).where(eq(donationsTable.status, "completed"));

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const [monthStats] = await db.select({
    thisMonthRaised: sql<number>`coalesce(sum(amount::numeric), 0)::float`,
  }).from(donationsTable)
    .where(sql`status = 'completed' AND created_at >= ${monthStart}`);

  res.json({
    totalRaised: stats?.totalRaised || 0,
    totalDonors: stats?.totalDonors || 0,
    thisMonthRaised: monthStats?.thisMonthRaised || 0,
    impactCount: Math.floor((stats?.totalRaised || 0) / 50),
  });
});

router.get("/donations", requireAuth, async (req, res): Promise<void> => {
  const donations = await db.select().from(donationsTable)
    .where(eq(donationsTable.userId, req.user!.userId))
    .orderBy(donationsTable.createdAt);

  res.json(donations.map(d => ({
    id: d.id,
    amount: parseFloat(d.amount),
    type: d.type,
    status: d.status,
    stripeSessionId: d.stripeSessionId,
    createdAt: d.createdAt,
  })));
});

router.post("/donations", optionalAuth, async (req, res): Promise<void> => {
  const { amount, type } = req.body;
  if (!amount || !type) {
    res.status(400).json({ error: "amount and type are required" });
    return;
  }

  const amountNum = parseFloat(amount);
  if (isNaN(amountNum) || amountNum < 1) {
    res.status(400).json({ error: "Amount must be at least $1" });
    return;
  }

  if (!stripe) {
    // Stripe not configured, return mock response for demo
    const [donation] = await db.insert(donationsTable).values({
      userId: req.user?.userId || null,
      amount: amountNum.toFixed(2),
      type: type || "one_time",
      status: "completed",
      stripeSessionId: null,
    }).returning();

    res.json({ url: "/donate?success=true", sessionId: "demo" });
    return;
  }

  try {
    const domains = process.env.REPLIT_DOMAINS?.split(",")[0];
    const baseUrl = domains ? `https://${domains}` : "http://localhost:80";

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: type === "monthly" ? "subscription" : "payment",
      line_items: [{
        price_data: type === "monthly" ? undefined : {
          currency: "usd",
          unit_amount: Math.round(amountNum * 100),
          product_data: { name: "Donation to Bridge to Purpose Foundation" },
        },
        quantity: 1,
      }].filter(Boolean) as Stripe.Checkout.SessionCreateParams.LineItem[],
      success_url: `${baseUrl}/donate?success=true&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${baseUrl}/donate?cancelled=true`,
      metadata: { type, amount: amountNum.toString() },
    });

    const [donation] = await db.insert(donationsTable).values({
      userId: req.user?.userId || null,
      amount: amountNum.toFixed(2),
      type: type || "one_time",
      status: "pending",
      stripeSessionId: session.id,
    }).returning();

    res.json({ url: session.url!, sessionId: session.id });
  } catch (err) {
    logger.error({ err }, "Stripe error");
    res.status(500).json({ error: "Payment initialization failed" });
  }
});

export default router;
