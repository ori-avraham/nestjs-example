import {
  pgTable,
  text,
  timestamp,
  pgEnum,
  uuid,
  boolean,
} from 'drizzle-orm/pg-core';

export enum StatusEnum {
  PENDING = 'pending',
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  COMPLETED = 'completed',
}

export enum LabelEnum {
  BUG = 'bug',
  FEATURE = 'feature',
  REFACTOR = 'refactor',
  TEST = 'test',
  DOCS = 'docs',
  CI_CD = 'ci/cd',
  DEPENDENCY = 'dependency',
  PERFORMANCE = 'performance',
  SECURITY = 'security',
  REVIEW = 'review',
}

export enum PriorityEnum {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  URGENT = 'urgent',
}

// Fix: Use the enum objects directly - Drizzle will extract the values
export const priorityEnum = pgEnum('priority', PriorityEnum);
export const statusEnum = pgEnum('status', StatusEnum);
export const labelEnum = pgEnum('label', LabelEnum);

const timestamps = {
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at')
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
};

export const TasksTable = pgTable('tasks', {
  id: uuid('id').defaultRandom().primaryKey(),
  title: text('title').notNull(),
  priority: priorityEnum('priority').notNull(),
  status: statusEnum('status').notNull().default(StatusEnum.PENDING),
  label: labelEnum('label').notNull(),
  dueDate: timestamp('due_date').notNull(),
  ...timestamps,
});

export const UsersTable = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('email_verified')
    .$defaultFn(() => false)
    .notNull(),
  image: text('image'),
  ...timestamps,
});

export const AccountsTable = pgTable('accounts', {
  id: uuid('id').defaultRandom().primaryKey(),
  accountId: uuid('account_id').notNull(),
  providerId: uuid('provider_id').notNull(),
  userId: uuid('user_id')
    .notNull()
    .references(() => UsersTable.id, { onDelete: 'cascade' }),
  accessToken: text('access_token'),
  refreshToken: text('refresh_token'),
  idToken: text('id_token'),
  accessTokenExpiresAt: timestamp('access_token_expires_at'),
  refreshTokenExpiresAt: timestamp('refresh_token_expires_at'),
  scope: text('scope'),
  password: text('password'),
  ...timestamps,
});

export const SessionsTable = pgTable('sessions', {
  id: text('id').primaryKey(),
  expiresAt: timestamp('expires_at').notNull(),
  token: text('token').notNull().unique(),
  ipAddress: text('ip_address'),
  userAgent: text('user_agent'),
  userId: text('user_id')
    .notNull()
    .references(() => UsersTable.id, { onDelete: 'cascade' }),
  ...timestamps,
});

export type TaskSelect = typeof TasksTable.$inferSelect;
export type TaskInsert = typeof TasksTable.$inferInsert;
export type TaskUpdate = Partial<TaskInsert>;
export type Status = (typeof StatusEnum)[keyof typeof StatusEnum];
export type Label = (typeof LabelEnum)[keyof typeof LabelEnum];
