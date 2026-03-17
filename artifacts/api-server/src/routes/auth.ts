import { Router, type IRouter } from "express";
import { db, usersTable, collegesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { hashPassword, verifyPassword } from "../lib/auth";
import { LoginBody, VerifyEmailBody } from "@workspace/api-zod";

const router: IRouter = Router();

function formatUser(user: typeof usersTable.$inferSelect, college?: typeof collegesTable.$inferSelect | null) {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    status: user.status,
    collegeId: user.collegeId ?? null,
    collegeName: college?.name ?? null,
    contactNumber: user.contactNumber ?? null,
    designation: user.designation ?? null,
    collegeIdNumber: user.collegeIdNumber ?? null,
    createdAt: user.createdAt.toISOString(),
  };
}

router.post("/auth/login", async (req, res): Promise<void> => {
  const parsed = LoginBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { email, password, role } = parsed.data;

  const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email));
  if (!user) {
    res.status(401).json({ error: "Invalid email or password" });
    return;
  }

  if (user.role !== role) {
    res.status(401).json({ error: "Invalid credentials for this login type" });
    return;
  }

  if (!verifyPassword(password, user.passwordHash)) {
    res.status(401).json({ error: "Invalid email or password" });
    return;
  }

  if (user.status === "pending_verification") {
    res.status(401).json({ error: "Please verify your email before logging in" });
    return;
  }

  if (user.status === "pending_approval") {
    res.status(401).json({ error: "Your account is pending Super Admin approval" });
    return;
  }

  if (user.status === "rejected") {
    res.status(401).json({ error: "Your account has been rejected" });
    return;
  }

  if (user.status === "suspended") {
    res.status(401).json({ error: "Your account has been suspended" });
    return;
  }

  let college: typeof collegesTable.$inferSelect | null = null;
  if (user.collegeId) {
    const [c] = await db.select().from(collegesTable).where(eq(collegesTable.id, user.collegeId));
    college = c ?? null;
  }

  (req.session as any).userId = user.id;

  res.json({
    user: formatUser(user, college),
    message: "Login successful",
  });
});

router.post("/auth/logout", async (req, res): Promise<void> => {
  (req.session as any).userId = null;
  req.session.destroy(() => {});
  res.json({ message: "Logged out" });
});

router.get("/auth/me", async (req, res): Promise<void> => {
  const userId = (req.session as any)?.userId;
  if (!userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  if (!user) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  let college: typeof collegesTable.$inferSelect | null = null;
  if (user.collegeId) {
    const [c] = await db.select().from(collegesTable).where(eq(collegesTable.id, user.collegeId));
    college = c ?? null;
  }

  res.json(formatUser(user, college));
});

router.post("/auth/verify-email", async (req, res): Promise<void> => {
  const parsed = VerifyEmailBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid token" });
    return;
  }

  const { token } = parsed.data;

  const [user] = await db.select().from(usersTable).where(eq(usersTable.emailVerificationToken, token));
  if (!user) {
    res.status(400).json({ error: "Invalid or expired verification token" });
    return;
  }

  await db.update(usersTable)
    .set({ status: "active", emailVerificationToken: null })
    .where(eq(usersTable.id, user.id));

  res.json({ message: "Email verified successfully. You can now log in." });
});

export default router;
