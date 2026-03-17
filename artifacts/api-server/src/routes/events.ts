import { Router, type IRouter } from "express";
import { db, eventsTable, collegesTable, eventRegistrationsTable } from "@workspace/db";
import { eq, count, and, gte, sql } from "drizzle-orm";
import { CreateEventBody, UpdateEventBody, ListEventsQueryParams } from "@workspace/api-zod";

const router: IRouter = Router();

async function formatEvent(event: typeof eventsTable.$inferSelect) {
  const [college] = await db.select().from(collegesTable).where(eq(collegesTable.id, event.collegeId));
  const [regCountRow] = await db.select({ count: count() }).from(eventRegistrationsTable).where(eq(eventRegistrationsTable.eventId, event.id));

  return {
    id: event.id,
    title: event.title,
    description: event.description,
    category: event.category,
    date: event.date,
    time: event.time ?? null,
    venue: event.venue,
    capacity: event.capacity ?? null,
    collegeId: event.collegeId,
    collegeName: college?.name ?? "Unknown College",
    registrationCount: Number(regCountRow?.count ?? 0),
    status: event.status,
    createdAt: event.createdAt.toISOString(),
  };
}

router.get("/events", async (req, res): Promise<void> => {
  const params = ListEventsQueryParams.safeParse(req.query);
  const filters = [];

  if (params.success) {
    if (params.data.collegeId) {
      filters.push(eq(eventsTable.collegeId, params.data.collegeId));
    }
    if (params.data.category) {
      filters.push(eq(eventsTable.category, params.data.category));
    }
    if (params.data.date) {
      filters.push(eq(eventsTable.date, params.data.date));
    }
    if (params.data.upcoming) {
      filters.push(eq(eventsTable.status, "upcoming"));
    }
  }

  const events = filters.length > 0
    ? await db.select().from(eventsTable).where(and(...filters)).orderBy(eventsTable.date)
    : await db.select().from(eventsTable).orderBy(eventsTable.date);

  const formatted = await Promise.all(events.map(formatEvent));
  res.json(formatted);
});

router.post("/events", async (req, res): Promise<void> => {
  const userId = (req.session as any)?.userId;
  if (!userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  const parsed = CreateEventBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { db: dbModule } = await import("@workspace/db");
  const { usersTable: ut } = await import("@workspace/db");
  const [admin] = await db.select().from(ut).where(eq(ut.id, userId));

  if (!admin || admin.role !== "college_admin" || !admin.collegeId) {
    res.status(403).json({ error: "Only college admins can create events" });
    return;
  }

  const [event] = await db.insert(eventsTable).values({
    ...parsed.data,
    time: parsed.data.time ?? null,
    capacity: parsed.data.capacity ?? null,
    collegeId: admin.collegeId,
    status: "upcoming",
  }).returning();

  res.status(201).json(await formatEvent(event));
});

router.get("/events/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);

  const [event] = await db.select().from(eventsTable).where(eq(eventsTable.id, id));
  if (!event) {
    res.status(404).json({ error: "Event not found" });
    return;
  }

  res.json(await formatEvent(event));
});

router.patch("/events/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);

  const parsed = UpdateEventBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updateData: Record<string, any> = {};
  if (parsed.data.title !== null && parsed.data.title !== undefined) updateData.title = parsed.data.title;
  if (parsed.data.description !== null && parsed.data.description !== undefined) updateData.description = parsed.data.description;
  if (parsed.data.category !== null && parsed.data.category !== undefined) updateData.category = parsed.data.category;
  if (parsed.data.date !== null && parsed.data.date !== undefined) updateData.date = parsed.data.date;
  if (parsed.data.time !== undefined) updateData.time = parsed.data.time;
  if (parsed.data.venue !== null && parsed.data.venue !== undefined) updateData.venue = parsed.data.venue;
  if (parsed.data.capacity !== undefined) updateData.capacity = parsed.data.capacity;
  if (parsed.data.status !== null && parsed.data.status !== undefined) updateData.status = parsed.data.status;

  const [event] = await db.update(eventsTable)
    .set(updateData)
    .where(eq(eventsTable.id, id))
    .returning();

  if (!event) {
    res.status(404).json({ error: "Event not found" });
    return;
  }

  res.json(await formatEvent(event));
});

router.delete("/events/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);

  const [event] = await db.delete(eventsTable).where(eq(eventsTable.id, id)).returning();
  if (!event) {
    res.status(404).json({ error: "Event not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
