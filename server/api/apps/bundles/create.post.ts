import { eq } from 'drizzle-orm';
import { useDB } from '~/server/utils/db';
import { apiTokens, bundles } from '~/server/database/schema';

export default defineEventHandler(async (event) => {
  const authHeader = getHeader(event, 'Authorization');
  if (!authHeader) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' });
  const token = authHeader.replace('Bearer ', '');

  const db = useDB(event);
  const tokenRes = await db.select().from(apiTokens).where(eq(apiTokens.token, token)).limit(1);
  const tokenRecord = tokenRes[0];
  
  if (!tokenRecord) throw createError({ statusCode: 401, statusMessage: 'Invalid Token' });

  const formData = await readMultipartFormData(event);
  if (!formData) throw createError({ statusCode: 400, statusMessage: 'No multipart data provided' });

  const appIdField = formData.find((f) => f.name === 'appId');
  const versionField = formData.find((f) => f.name === 'version');
  const bundleFile = formData.find((f) => f.name === 'bundle' || f.name === 'file');

  if (!appIdField || !versionField || !bundleFile) {
    throw createError({ statusCode: 400, statusMessage: 'Missing appId, version, or bundle file data' });
  }

  const appId = appIdField.data.toString();
  const version = versionField.data.toString();
  const buffer = bundleFile.data;
  
  const bucket = event.context.cloudflare?.env?.BUCKET as any;
  if (!bucket) throw createError({ statusCode: 500, statusMessage: 'R2 Bucket binding not found' });

  const storagePath = `apps/${appId}/${version}/bundle.zip`;
  
  await bucket.put(storagePath, buffer, {
    httpMetadata: { contentType: 'application/zip' }
  });

  const createdBundle = await db.insert(bundles).values({
    appId,
    version,
    storagePath,
    size: buffer.length,
    checksum: 'TBD',
    isActive: true
  }).returning();

  return { success: true, bundle: createdBundle[0] };
});
