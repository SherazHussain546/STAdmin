import { sql } from "drizzle-orm";
import { pgTable, text, varchar, jsonb, decimal } from "drizzle-orm/pg-core";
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

export const invoices = pgTable("invoices", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  invoiceNumber: text("invoice_number").notNull().unique(),
  clientName: text("client_name").notNull(),
  clientEmail: text("client_email"),
  clientAddress: text("client_address"),
  items: jsonb("items").$type<InvoiceItem[]>().notNull(),
  subtotal: decimal("subtotal", { precision: 10, scale: 2 }).notNull(),
  taxRate: decimal("tax_rate", { precision: 5, scale: 2 }).default("0.00"),
  taxAmount: decimal("tax_amount", { precision: 10, scale: 2 }).default("0.00"),
  total: decimal("total", { precision: 10, scale: 2 }).notNull(),
  status: text("status").notNull().default("draft"),
  dueDate: text("due_date"),
  notes: text("notes"),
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

export const invoiceItemSchema = z.object({
  description: z.string().min(1, "Description is required"),
  quantity: z.number().min(1, "Quantity must be at least 1"),
  rate: z.number().min(0, "Rate must be positive"),
  amount: z.number().min(0, "Amount must be positive"),
});

export const createInvoiceSchema = z.object({
  clientName: z.string().min(1, "Client name is required"),
  clientEmail: z.string().email("Valid email is required").optional(),
  clientAddress: z.string().optional(),
  items: z.array(invoiceItemSchema).min(1, "At least one item is required"),
  taxRate: z.number().min(0).max(100).default(0),
  dueDate: z.string().optional(),
  notes: z.string().optional(),
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type Lead = typeof leads.$inferSelect;
export type OutreachContent = typeof outreachContent.$inferSelect;
export type Invoice = typeof invoices.$inferSelect;
export type LeadSearchRequest = z.infer<typeof leadSearchSchema>;
export type OutreachRequest = z.infer<typeof outreachRequestSchema>;
export type CreateInvoiceRequest = z.infer<typeof createInvoiceSchema>;
export type InvoiceItem = z.infer<typeof invoiceItemSchema>;
