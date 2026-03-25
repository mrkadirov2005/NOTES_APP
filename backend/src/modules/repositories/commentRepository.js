const { eq } = require('drizzle-orm');
const { db, schema } = require('../../db');

async function listComments(noteId) {
  return db
    .select()
    .from(schema.comments)
    .where(eq(schema.comments.noteId, noteId))
    .orderBy(schema.comments.createdAt);
}

async function addComment({ id, noteId, userId, body }) {
  const [comment] = await db
    .insert(schema.comments)
    .values({ id, noteId, userId, body })
    .returning();
  return comment;
}

async function resolveComment(commentId) {
  const [comment] = await db
    .update(schema.comments)
    .set({ resolved: true })
    .where(eq(schema.comments.id, commentId))
    .returning();
  return comment;
}

module.exports = {
  listComments,
  addComment,
  resolveComment
};
