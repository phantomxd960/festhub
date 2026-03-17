import { Router, type IRouter } from "express";
import { db, usersTable, collegesTable, eventsTable, eventRegistrationsTable } from "@workspace/db";
import { eq, count } from "drizzle-orm";

const router: IRouter = Router();

function formatUser(user: typeof usersTable.$inferSelect, collegeName?: string | null) {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    status: user.status,
    collegeId: user.collegeId ?? null,
    collegeName: collegeName ?? null,
    contactNumber: user.contactNumber ?? null,
    designation: user.designation ?? null,
    collegeIdNumber: user.collegeIdNumber ?? null,
    createdAt: user.createdAt.toISOString(),
  };
}

router.get("/admin/pending-admins", async (_req, res): Promise<void> => {
  const users = await db.select().from(usersTable)
    .where(eq(usersTable.role, "college_admin"));

  const pendingUsers = users.filter(u => u.status === "pending_approval");

  const formatted = await Promise.all(pendingUsers.map(async (user) => {
    let collegeName: string | null = null;
    if (user.collegeId) {
      const [c] = await db.select().from(collegesTable).where(eq(collegesTable.id, user.collegeId));
      collegeName = c?.name ?? null;
    }
    return formatUser(user, collegeName);
  }));

  res.json(formatted);
});

router.get("/admin/users", async (_req, res): Promise<void> => {
  const users = await db.select().from(usersTable);

  const formatted = await Promise.all(users.map(async (user) => {
    let collegeName: string | null = null;
    if (user.collegeId) {
      const [c] = await db.select().from(collegesTable).where(eq(collegesTable.id, user.collegeId));
      collegeName = c?.name ?? null;
    }
    return formatUser(user, collegeName);
  }));

  res.json(formatted);
});

router.get("/admin/stats", async (_req, res): Promise<void> => {
  const [userCount] = await db.select({ count: count() }).from(usersTable);
  const [studentCount] = await db.select({ count: count() }).from(usersTable).where(eq(usersTable.role, "student"));
  const [adminCount] = await db.select({ count: count() }).from(usersTable).where(eq(usersTable.role, "college_admin"));
  const [collegeCount] = await db.select({ count: count() }).from(collegesTable);
  const [eventCount] = await db.select({ count: count() }).from(eventsTable);
  const [regCount] = await db.select({ count: count() }).from(eventRegistrationsTable);

  const pendingAdmins = await db.select().from(usersTable)
    .where(eq(usersTable.role, "college_admin"));
  const pendingAdminCount = pendingAdmins.filter(u => u.status === "pending_approval").length;

  const colleges = await db.select().from(collegesTable).where(eq(collegesTable.status, "pending"));

  res.json({
    totalUsers: Number(userCount?.count ?? 0),
    totalStudents: Number(studentCount?.count ?? 0),
    totalAdmins: Number(adminCount?.count ?? 0),
    totalColleges: Number(collegeCount?.count ?? 0),
    totalEvents: Number(eventCount?.count ?? 0),
    totalRegistrations: Number(regCount?.count ?? 0),
    pendingCollegeApprovals: colleges.length,
    pendingAdminApprovals: pendingAdminCount,
  });
});

router.post("/admin/users/:id/approve", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);

  const [user] = await db.update(usersTable)
    .set({ status: "active" })
    .where(eq(usersTable.id, id))
    .returning();

  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  if (user.collegeId) {
    await db.update(collegesTable)
      .set({ status: "approved" })
      .where(eq(collegesTable.id, user.collegeId));
  }

  let collegeName: string | null = null;
  if (user.collegeId) {
    const [c] = await db.select().from(collegesTable).where(eq(collegesTable.id, user.collegeId));
    collegeName = c?.name ?? null;
  }

  res.json(formatUser(user, collegeName));
});

router.post("/admin/users/:id/reject", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);

  const [user] = await db.update(usersTable)
    .set({ status: "rejected" })
    .where(eq(usersTable.id, id))
    .returning();

  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  if (user.collegeId) {
    await db.update(collegesTable)
      .set({ status: "rejected" })
      .where(eq(collegesTable.id, user.collegeId));
  }

  let collegeName: string | null = null;
  if (user.collegeId) {
    const [c] = await db.select().from(collegesTable).where(eq(collegesTable.id, user.collegeId));
    collegeName = c?.name ?? null;
  }

  res.json(formatUser(user, collegeName));
});

router.post("/admin/users/:id/suspend", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);

  const [user] = await db.update(usersTable)
    .set({ status: "suspended" })
    .where(eq(usersTable.id, id))
    .returning();

  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  let collegeName: string | null = null;
  if (user.collegeId) {
    const [c] = await db.select().from(collegesTable).where(eq(collegesTable.id, user.collegeId));
    collegeName = c?.name ?? null;
  }

  res.json(formatUser(user, collegeName));
});

export default router;
