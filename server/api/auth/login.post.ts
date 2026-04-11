import { eq } from 'drizzle-orm';
import { useDB } from '~/server/utils/db';
import { users, apiTokens } from '~/server/database/schema';

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const { email, password } = body;

  if (!email || !password) {
    throw createError({ statusCode: 400, statusMessage: 'Email and password required' });
  }

  const db = useDB(event);

  const userRes = await db.select().from(users).where(eq(users.email, email)).limit(1);
  const user = userRes[0];

  // In production, compare secure hashes!
  if (!user || user.passwordHash !== password) {
     throw createError({ statusCode: 401, statusMessage: 'Invalid credentials' });
  }

  const tokenString = `clitok_${crypto.randomUUID()}`;

  await db.insert(apiTokens).values({
    userId: user.id,
    token: tokenString,
    name: 'CLI Session'
  });

  return {
    success: true,
    token: tokenString,
    user: { id: user.id, email: user.email }
  };
});
