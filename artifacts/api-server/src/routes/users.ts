import { Router, type IRouter } from "express";
import { db, usersTable, collegesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { RegisterStudentBody, RegisterAdminBody } from "@workspace/api-zod";
import { hashPassword, generateToken } from "../lib/auth";

const router: IRouter = Router();

router.post("/students/register", async (req, res): Promise<void> => {
  const parsed = RegisterStudentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { fullName, email, password, contactNumber, collegeId, collegeIdNumber } = parsed.data;

  const [existing] = await db.select().from(usersTable).where(eq(usersTable.email, email));
  if (existing) {
    res.status(409).json({ error: "Email already registered" });
    return;
  }

  const [college] = await db.select().from(collegesTable).where(eq(collegesTable.id, collegeId));
  if (!college || college.status !== "approved") {
    res.status(400).json({ error: "Selected college is not approved" });
    return;
  }

  const verificationToken = generateToken();
  const passwordHash = hashPassword(password);

  await db.insert(usersTable).values({
    fullName,
    email,
    passwordHash,
    role: "student",
    status: "pending_verification",
    collegeId,
    contactNumber,
    collegeIdNumber,
    emailVerificationToken: verificationToken,
  });

  console.log(`[EMAIL SIMULATION] Verification email for ${email}: token=${verificationToken}`);

  res.status(201).json({
    message: `Registration successful! Please verify your email to activate your account.`,
    verificationToken,
  });
});

router.post("/admins/register", async (req, res): Promise<void> => {
  const parsed = RegisterAdminBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { fullName, email, password, collegeName, contactNumber, designation } = parsed.data;

  const [existingUser] = await db.select().from(usersTable).where(eq(usersTable.email, email));
  if (existingUser) {
    res.status(409).json({ error: "Email already registered" });
    return;
  }

  const [existingCollege] = await db.select().from(collegesTable).where(eq(collegesTable.name, collegeName));
  if (existingCollege) {
    res.status(409).json({ error: "A college with this name already exists. Only one admin is allowed per college." });
    return;
  }

  const passwordHash = hashPassword(password);

  const [newCollege] = await db.insert(collegesTable).values({
    name: collegeName,
    status: "pending",
  }).returning();

  const [newUser] = await db.insert(usersTable).values({
    fullName,
    email,
    passwordHash,
    role: "college_admin",
    status: "pending_approval",
    collegeId: newCollege.id,
    contactNumber,
    designation: designation ?? null,
  }).returning();

  await db.update(collegesTable)
    .set({ adminId: newUser.id })
    .where(eq(collegesTable.id, newCollege.id));

  res.status(201).json({
    message: "Registration submitted. A Super Admin will review your request. You will be notified once approved.",
  });
});

export default router;
