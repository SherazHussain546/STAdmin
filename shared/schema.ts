import { sql } from "drizzle-orm";
import { pgTable, text, varchar, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const leads = pgTable("leads", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  companyName: text("company_name").notNull(),
  website: text("website"),
  summary: text("summary").notNull(),
  potentialNeeds: jsonb("potential_needs").$type<string[]>().notNull(),
  suggestedServices: jsonb("suggested_services").$type<string[]>().notNull(),
  priority: text("priority").notNull().default("medium"),
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
});

export const outreachContent = pgTable("outreach_content", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  leadId: varchar("lead_id").references(() => leads.id).notNull(),
  emailSubject: text("email_subject").notNull(),
  emailBody: text("email_body").notNull(),
  proposalOutline: text("proposal_outline").notNull(),
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const leadSearchSchema = z.object({
  industry: z.string().min(1, "Industry is required"),
  location: z.string().min(1, "Location is required"),
});

export const outreachRequestSchema = z.object({
  leadId: z.string().min(1, "Lead ID is required"),
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type Lead = typeof leads.$inferSelect;
export type OutreachContent = typeof outreachContent.$inferSelect;
export type LeadSearchRequest = z.infer<typeof leadSearchSchema>;
export type OutreachRequest = z.infer<typeof outreachRequestSchema>;
