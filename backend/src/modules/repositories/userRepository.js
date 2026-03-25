const { eq } = require('drizzle-orm');
const { db, schema } = require('../../db');

async function createUser({ id, name, email, passwordHash }) {
  const [user] = await db.insert(schema.users).values({ id, name, email, passwordHash }).returning();
  return user;
}

async function findUserByEmail(email) {
  const [user] = await db.select().from(schema.users).where(eq(schema.users.email, email));
  return user || null;
}

async function findUserById(id) {
  const [user] = await db.select().from(schema.users).where(eq(schema.users.id, id));
  return user || null;
}

module.exports = {
  createUser,
  findUserByEmail,
  findUserById
};
