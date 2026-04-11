import { eq, and } from 'drizzle-orm';
import { useDB } from '~/server/utils/db';
import { bundles } from '~/server/database/schema';

export default defineEventHandler(async (event) => {
  const appId = getRouterParam(event, 'id');
  const query = getQuery(event);
  const currentVersion = query.version as string;

  if (!appId) throw createError({ statusCode: 400, statusMessage: 'App ID missing' });

  const db = useDB(event);
  
  const bundleRes = await db.select().from(bundles)
    .where(and(eq(bundles.appId, appId), eq(bundles.isActive, true)))
    .limit(1);
    
  const activeBundle = bundleRes[0];
  
  if (!activeBundle) return { hasUpdate: false };

  if (activeBundle.version !== currentVersion) {
    return {
      hasUpdate: true,
      latestVersion: activeBundle.version,
      checksum: activeBundle.checksum,
      downloadUrl: `/api/client/apps/${appId}/download`
    };
  }

  return { hasUpdate: false };
});
