import { drizzle } from 'drizzle-orm/d1';
import * as schema from '../database/schema';
import type { H3Event } from 'h3';

export function useDB(event?: H3Event) {
  const d1 = (event?.context?.cloudflare?.env?.DB || process.env.DB) as any;
  if (!d1) throw new Error('D1 Database binding (DB) not found');
  return drizzle(d1, { schema });
}
