import type { Express } from "express";
import { createServer, type Server } from "http";
import { z } from "zod";
import { leadSearchSchema, outreachRequestSchema } from "@shared/schema";
import { generateLeads, generateOutreachContent } from "./services/openai";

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

  const httpServer = createServer(app);
  return httpServer;
}
