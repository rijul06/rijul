import {sqliteTable,integer,text} from 'drizzle-orm/sqlite-core'
export const enquiries=sqliteTable('enquiries',{id:integer('id').primaryKey(),received:text('received').notNull(),name:text('name').notNull(),phone:text('phone').notNull(),subject:text('subject').notNull(),details:text('details').notNull()})
export const contacts=sqliteTable('contacts',{id:integer('id').primaryKey(),phone:text('phone').notNull(),email:text('email').notNull(),office:text('office').notNull(),whatsapp:integer('whatsapp',{mode:'boolean'}).notNull()})
export const limits=sqliteTable('submission_limits',{bucket:text('bucket').primaryKey(),expires:integer('expires').notNull(),hits:integer('hits').notNull()})
