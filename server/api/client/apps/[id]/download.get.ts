import { eq, and } from 'drizzle-orm';
import { useDB } from '~/server/utils/db';
import { bundles } from '~/server/database/schema';

export default defineEventHandler(async (event) => {
  const appId = getRouterParam(event, 'id');
  if (!appId) throw createError({ statusCode: 400, statusMessage: 'App ID missing' });

  const db = useDB(event);
  
  const bundleRes = await db.select().from(bundles)
    .where(and(eq(bundles.appId, appId), eq(bundles.isActive, true)))
    .limit(1);
    
  const activeBundle = bundleRes[0];
  if (!activeBundle) throw createError({ statusCode: 404, statusMessage: 'No active bundle found' });

  const bucket = event.context.cloudflare?.env?.BUCKET as any;
  if (!bucket) throw createError({ statusCode: 500, statusMessage: 'Storage bucket not configured' });

  const object = await bucket.get(activeBundle.storagePath);

  if (!object) {
    throw createError({ statusCode: 404, statusMessage: 'Bundle file missing in storage' });
  }

  setResponseHeader(event, 'Content-Type', object.httpMetadata?.contentType || 'application/zip');
  setResponseHeader(event, 'Content-Length', object.size);
  
  return object.body;
});
