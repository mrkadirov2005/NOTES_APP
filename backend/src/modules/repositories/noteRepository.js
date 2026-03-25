const { eq, and, or, desc, inArray } = require('drizzle-orm');
const { db, schema } = require('../../db');

async function listNotesForUser(userId) {
  const rows = await db
    .select({
      note: schema.notes,
      collaboratorUserId: schema.noteCollaborators.userId
    })
    .from(schema.notes)
    .leftJoin(schema.noteCollaborators, eq(schema.noteCollaborators.noteId, schema.notes.id))
    .where(or(eq(schema.notes.ownerId, userId), eq(schema.noteCollaborators.userId, userId)))
    .orderBy(desc(schema.notes.updatedAt));

  return rows;
}

async function getNoteForUser(noteId, userId) {
  const rows = await db
    .select({ note: schema.notes })
    .from(schema.notes)
    .leftJoin(schema.noteCollaborators, eq(schema.noteCollaborators.noteId, schema.notes.id))
    .where(and(eq(schema.notes.id, noteId), or(eq(schema.notes.ownerId, userId), eq(schema.noteCollaborators.userId, userId))));

  return rows[0]?.note || null;
}

async function createNote({ id, ownerId, title, content }) {
  const [note] = await db
    .insert(schema.notes)
    .values({ id, ownerId, title, content })
    .returning();
  return note;
}

async function updateNote(noteId, data) {
  const [note] = await db
    .update(schema.notes)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(schema.notes.id, noteId))
    .returning();
  return note;
}

async function deleteNote(noteId) {
  await db.delete(schema.notes).where(eq(schema.notes.id, noteId));
}

async function addCollaborator({ noteId, userId, role }) {
  await db
    .insert(schema.noteCollaborators)
    .values({ noteId, userId, role })
    .onConflictDoNothing();
}

async function listCollaborators(noteId) {
  return db
    .select({ userId: schema.noteCollaborators.userId, role: schema.noteCollaborators.role })
    .from(schema.noteCollaborators)
    .where(eq(schema.noteCollaborators.noteId, noteId));
}

async function createVersion({ id, noteId, content, createdBy }) {
  const [version] = await db
    .insert(schema.noteVersions)
    .values({ id, noteId, content, createdBy })
    .returning();
  return version;
}

async function listVersions(noteId, limit = 5) {
  return db
    .select()
    .from(schema.noteVersions)
    .where(eq(schema.noteVersions.noteId, noteId))
    .orderBy(desc(schema.noteVersions.createdAt))
    .limit(limit);
}

async function deleteVersions(versionIds) {
  if (!versionIds.length) return;
  await db.delete(schema.noteVersions).where(inArray(schema.noteVersions.id, versionIds));
}

module.exports = {
  listNotesForUser,
  getNoteForUser,
  createNote,
  updateNote,
  deleteNote,
  addCollaborator,
  listCollaborators,
  createVersion,
  listVersions,
  deleteVersions
};
