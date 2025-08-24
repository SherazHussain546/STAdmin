import type { Express } from "express";
import { createServer, type Server } from "http";
import { z } from "zod";
import { leadSearchSchema, outreachRequestSchema, createInvoiceSchema } from "@shared/schema";
import { generateLeads, generateOutreachContent } from "./services/openai";
import { storage } from "./storage";

export async function registerRoutes(app: Express): Promise<Server> {
  // Lead search endpoint
  app.post("/api/leads/search", async (req, res) => {
    try {
      const { industry, location } = leadSearchSchema.parse(req.body);
      
      const leads = await generateLeads(industry, location);
      res.json(leads);
    } catch (error) {
      console.error("Error searching leads:", error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to search leads" 
      });
    }
  });

  // Outreach generation endpoint
  app.post("/api/outreach/generate", async (req, res) => {
    try {
      const { leadId } = outreachRequestSchema.parse(req.body);
      
      // In a real implementation, you would fetch the lead from the database
      // For now, we'll use the leadId to generate content
      const outreachContent = await generateOutreachContent(leadId);
      res.json(outreachContent);
    } catch (error) {
      console.error("Error generating outreach:", error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to generate outreach content" 
      });
    }
  });

  // Invoice endpoints
  app.post("/api/invoices", async (req, res) => {
    try {
      const invoiceData = createInvoiceSchema.parse(req.body);
      const invoice = await storage.createInvoice(invoiceData);
      res.json(invoice);
    } catch (error) {
      console.error("Error creating invoice:", error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to create invoice" 
      });
    }
  });

  app.get("/api/invoices", async (req, res) => {
    try {
      const invoices = await storage.getInvoices();
      res.json(invoices);
    } catch (error) {
      console.error("Error fetching invoices:", error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to fetch invoices" 
      });
    }
  });

  app.get("/api/invoices/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const invoice = await storage.getInvoice(id);
      if (!invoice) {
        return res.status(404).json({ message: "Invoice not found" });
      }
      res.json(invoice);
    } catch (error) {
      console.error("Error fetching invoice:", error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to fetch invoice" 
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
