import { Router, type IRouter } from "express";
import { db, eventRegistrationsTable, eventsTable, usersTable, collegesTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";

const router: IRouter = Router();

async function formatRegistration(reg: typeof eventRegistrationsTable.$inferSelect) {
  const [event] = await db.select().from(eventsTable).where(eq(eventsTable.id, reg.eventId));
  const [student] = await db.select().from(usersTable).where(eq(usersTable.id, reg.studentId));
  const college = event ? (await db.select().from(collegesTable).where(eq(collegesTable.id, event.collegeId)))[0] : null;

  return {
    id: reg.id,
    eventId: reg.eventId,
    eventTitle: event?.title ?? "Unknown Event",
    eventDate: event?.date ?? "",
    eventVenue: event?.venue ?? "",
    eventCollegeName: college?.name ?? "Unknown College",
    studentId: reg.studentId,
    studentName: student?.fullName ?? "Unknown Student",
    studentEmail: student?.email ?? "",
    status: reg.status,
    createdAt: reg.createdAt.toISOString(),
  };
}

router.post("/events/:id/register", async (req, res): Promise<void> => {
  const userId = (req.session as any)?.userId;
  if (!userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const eventId = parseInt(raw, 10);

  const [student] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  if (!student || student.role !== "student") {
    res.status(403).json({ error: "Only students can register for events" });
    return;
  }

  if (student.status !== "active") {
    res.status(400).json({ error: "Your account must be active to register for events" });
    return;
  }

  const [event] = await db.select().from(eventsTable).where(eq(eventsTable.id, eventId));
  if (!event) {
    res.status(404).json({ error: "Event not found" });
    return;
  }

  const [existing] = await db.select().from(eventRegistrationsTable)
    .where(and(eq(eventRegistrationsTable.eventId, eventId), eq(eventRegistrationsTable.studentId, userId)));

  if (existing) {
    res.status(400).json({ error: "You are already registered for this event" });
    return;
  }

  const [reg] = await db.insert(eventRegistrationsTable).values({
    eventId,
    studentId: userId,
    status: "pending",
  }).returning();

  res.status(201).json(await formatRegistration(reg));
});

router.get("/events/:id/registrations", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const eventId = parseInt(raw, 10);

  const regs = await db.select().from(eventRegistrationsTable).where(eq(eventRegistrationsTable.eventId, eventId));
  const formatted = await Promise.all(regs.map(formatRegistration));
  res.json(formatted);
});

router.post("/registrations/:id/approve", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);

  const [reg] = await db.update(eventRegistrationsTable)
    .set({ status: "approved" })
    .where(eq(eventRegistrationsTable.id, id))
    .returning();

  if (!reg) {
    res.status(404).json({ error: "Registration not found" });
    return;
  }

  res.json(await formatRegistration(reg));
});

router.post("/registrations/:id/reject", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);

  const [reg] = await db.update(eventRegistrationsTable)
    .set({ status: "rejected" })
    .where(eq(eventRegistrationsTable.id, id))
    .returning();

  if (!reg) {
    res.status(404).json({ error: "Registration not found" });
    return;
  }

  res.json(await formatRegistration(reg));
});

router.get("/students/my-registrations", async (req, res): Promise<void> => {
  const userId = (req.session as any)?.userId;
  if (!userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  const regs = await db.select().from(eventRegistrationsTable)
    .where(eq(eventRegistrationsTable.studentId, userId));

  const formatted = await Promise.all(regs.map(formatRegistration));
  res.json(formatted);
});

export default router;
