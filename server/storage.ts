import { type User, type InsertUser, type Lead, type OutreachContent } from "@shared/schema";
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
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private leads: Map<string, Lead>;
  private outreachContents: Map<string, OutreachContent>;

  constructor() {
    this.users = new Map();
    this.leads = new Map();
    this.outreachContents = new Map();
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
}

export const storage = new MemStorage();
