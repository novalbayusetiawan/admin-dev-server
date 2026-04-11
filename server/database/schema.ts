import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

export const users = sqliteTable('users', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
});

export const apps = sqliteTable('apps', {
  id: text('id').primaryKey(),
  userId: integer('user_id').references(() => users.id),
  name: text('name').notNull(),
  platform: text('platform'), // ios, android, both
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
});

export const apiTokens = sqliteTable('api_tokens', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').references(() => users.id),
  token: text('token').notNull().unique(),
  name: text('name'),
  lastUsedAt: text('last_used_at'),
});

export const bundles = sqliteTable('bundles', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  appId: text('app_id').references(() => apps.id),
  version: text('version').notNull(),
  checksum: text('checksum'),
  storagePath: text('storage_path').notNull(),
  size: integer('size'),
  isActive: integer('is_active', { mode: 'boolean' }).default(false),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
});
