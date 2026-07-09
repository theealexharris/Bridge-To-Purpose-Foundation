import { Router } from "express";
import { db, contactMessagesTable, newsletterSubscribersTable } from "@workspace/db";

const router = Router();

router.post("/contact", async (req, res): Promise<void> => {
  const { name, email, subject, message } = req.body;
  if (!name || !email || !message) {
    res.status(400).json({ error: "name, email, and message are required" });
    return;
  }

  await db.insert(contactMessagesTable).values({ name, email, subject: subject || null, message });

  res.json({ message: "Your message has been received. We will be in touch soon." });
});

router.post("/newsletter", async (req, res): Promise<void> => {
  const { email, firstName } = req.body;
  if (!email) {
    res.status(400).json({ error: "email is required" });
    return;
  }

  try {
    await db.insert(newsletterSubscribersTable).values({ email, firstName: firstName || null });
  } catch {
    // Duplicate email — silently succeed
  }

  res.json({ message: "Thank you for subscribing to our newsletter!" });
});

export default router;
