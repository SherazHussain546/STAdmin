import { type User, type InsertUser, type Lead, type OutreachContent, type Invoice, type CreateInvoiceRequest } from "@shared/schema";
import { randomUUID } from "crypto";

// modify the interface with any CRUD methods
// you might need

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Lead methods
  createLead(lead: Omit<Lead, 'id' | 'createdAt'>): Promise<Lead>;
  getLead(id: string): Promise<Lead | undefined>;
  getLeads(): Promise<Lead[]>;
  
  // Outreach methods
  createOutreachContent(content: Omit<OutreachContent, 'id' | 'createdAt'>): Promise<OutreachContent>;
  getOutreachContentByLeadId(leadId: string): Promise<OutreachContent | undefined>;
  
  // Invoice methods
  createInvoice(invoice: CreateInvoiceRequest): Promise<Invoice>;
  getInvoice(id: string): Promise<Invoice | undefined>;
  getInvoices(): Promise<Invoice[]>;
  updateInvoice(id: string, updates: Partial<Invoice>): Promise<Invoice | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private leads: Map<string, Lead>;
  private outreachContents: Map<string, OutreachContent>;
  private invoices: Map<string, Invoice>;

  constructor() {
    this.users = new Map();
    this.leads = new Map();
    this.outreachContents = new Map();
    this.invoices = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async createLead(leadData: Omit<Lead, 'id' | 'createdAt'>): Promise<Lead> {
    const id = randomUUID();
    const lead: Lead = { 
      ...leadData, 
      id, 
      createdAt: new Date().toISOString() 
    };
    this.leads.set(id, lead);
    return lead;
  }

  async getLead(id: string): Promise<Lead | undefined> {
    return this.leads.get(id);
  }

  async getLeads(): Promise<Lead[]> {
    return Array.from(this.leads.values());
  }

  async createOutreachContent(contentData: Omit<OutreachContent, 'id' | 'createdAt'>): Promise<OutreachContent> {
    const id = randomUUID();
    const content: OutreachContent = { 
      ...contentData, 
      id, 
      createdAt: new Date().toISOString() 
    };
    this.outreachContents.set(id, content);
    return content;
  }

  async getOutreachContentByLeadId(leadId: string): Promise<OutreachContent | undefined> {
    return Array.from(this.outreachContents.values()).find(
      (content) => content.leadId === leadId
    );
  }

  async createInvoice(invoiceData: CreateInvoiceRequest): Promise<Invoice> {
    const id = randomUUID();
    const invoiceNumber = `SYNC-${Date.now()}`;
    const subtotal = invoiceData.items.reduce((sum, item) => sum + item.amount, 0);
    const taxAmount = (subtotal * (invoiceData.taxRate || 0)) / 100;
    const total = subtotal + taxAmount;
    
    const invoice: Invoice = {
      id,
      invoiceNumber,
      clientName: invoiceData.clientName,
      clientEmail: invoiceData.clientEmail || null,
      clientAddress: invoiceData.clientAddress || null,
      items: invoiceData.items,
      subtotal: subtotal.toString(),
      taxRate: (invoiceData.taxRate || 0).toString(),
      taxAmount: taxAmount.toString(),
      total: total.toString(),
      status: "draft",
      dueDate: invoiceData.dueDate || null,
      notes: invoiceData.notes || null,
      createdAt: new Date().toISOString()
    };
    
    this.invoices.set(id, invoice);
    return invoice;
  }

  async getInvoice(id: string): Promise<Invoice | undefined> {
    return this.invoices.get(id);
  }

  async getInvoices(): Promise<Invoice[]> {
    return Array.from(this.invoices.values()).sort((a, b) => 
      new Date(b.createdAt || '').getTime() - new Date(a.createdAt || '').getTime()
    );
  }

  async updateInvoice(id: string, updates: Partial<Invoice>): Promise<Invoice | undefined> {
    const invoice = this.invoices.get(id);
    if (!invoice) return undefined;
    
    const updatedInvoice = { ...invoice, ...updates };
    this.invoices.set(id, updatedInvoice);
    return updatedInvoice;
  }
}

export const storage = new MemStorage();
