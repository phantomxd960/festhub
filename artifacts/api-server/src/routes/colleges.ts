import { Router, type IRouter } from "express";
import { db, collegesTable, usersTable, eventsTable } from "@workspace/db";
import { eq, count } from "drizzle-orm";

const router: IRouter = Router();

async function formatCollege(college: typeof collegesTable.$inferSelect) {
  let admin: typeof usersTable.$inferSelect | null = null;
  if (college.adminId) {
    const [a] = await db.select().from(usersTable).where(eq(usersTable.id, college.adminId));
    admin = a ?? null;
  }

  const [eventCountRow] = await db.select({ count: count() }).from(eventsTable).where(eq(eventsTable.collegeId, college.id));

  return {
    id: college.id,
    name: college.name,
    status: college.status,
    adminId: college.adminId ?? null,
    adminName: admin?.fullName ?? null,
    adminEmail: admin?.email ?? null,
    eventCount: Number(eventCountRow?.count ?? 0),
    createdAt: college.createdAt.toISOString(),
  };
}

router.get("/colleges", async (_req, res): Promise<void> => {
  const colleges = await db.select().from(collegesTable).where(eq(collegesTable.status, "approved"));
  const formatted = await Promise.all(colleges.map(formatCollege));
  res.json(formatted);
});

router.get("/colleges/all", async (_req, res): Promise<void> => {
  const colleges = await db.select().from(collegesTable);
  const formatted = await Promise.all(colleges.map(formatCollege));
  res.json(formatted);
});

router.get("/colleges/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }

  const [college] = await db.select().from(collegesTable).where(eq(collegesTable.id, id));
  if (!college) {
    res.status(404).json({ error: "College not found" });
    return;
  }

  res.json(await formatCollege(college));
});

router.post("/colleges/:id/approve", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);

  const [college] = await db.update(collegesTable)
    .set({ status: "approved" })
    .where(eq(collegesTable.id, id))
    .returning();

  if (!college) {
    res.status(404).json({ error: "College not found" });
    return;
  }

  if (college.adminId) {
    await db.update(usersTable)
      .set({ status: "active" })
      .where(eq(usersTable.id, college.adminId));
  }

  res.json(await formatCollege(college));
});

router.post("/colleges/:id/reject", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);

  const [college] = await db.update(collegesTable)
    .set({ status: "rejected" })
    .where(eq(collegesTable.id, id))
    .returning();

  if (!college) {
    res.status(404).json({ error: "College not found" });
    return;
  }

  if (college.adminId) {
    await db.update(usersTable)
      .set({ status: "rejected" })
      .where(eq(usersTable.id, college.adminId));
  }

  res.json(await formatCollege(college));
});

router.post("/colleges/:id/suspend", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);

  const [college] = await db.update(collegesTable)
    .set({ status: "suspended" })
    .where(eq(collegesTable.id, id))
    .returning();

  if (!college) {
    res.status(404).json({ error: "College not found" });
    return;
  }

  res.json(await formatCollege(college));
});

export default router;
