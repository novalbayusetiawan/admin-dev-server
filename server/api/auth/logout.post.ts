import { eq } from 'drizzle-orm';
import { useDB } from '~/server/utils/db';
import { apiTokens } from '~/server/database/schema';

export default defineEventHandler(async (event) => {
  const authHeader = getHeader(event, 'Authorization');
  if (!authHeader) return { success: true };

  const token = authHeader.replace('Bearer ', '');
  const db = useDB(event);

  await db.delete(apiTokens).where(eq(apiTokens.token, token));

  return { success: true };
});
