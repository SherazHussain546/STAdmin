import OpenAI from "openai";
import { analyzeWebsite } from "./website-analyzer";
import { storage } from "../storage";
import { Lead } from "@shared/schema";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key"
});

export async function generateLeads(industry: string, location: string) {
  try {
    const prompt = `You are an expert Business Development AI for SYNC TECH. Find 5 real, existing promising business leads in the ${industry} industry in ${location}. For each lead, provide the actual company name, their real website URL (be very accurate with website URLs), a brief summary of their business, and assign a priority level (high, medium, low). IMPORTANT: Use real company names and accurate website URLs. Return this information as a structured JSON array with the following format: [{"companyName": "string", "website": "string", "summary": "string", "priority": "high|medium|low"}]`;

    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: "You are a business development expert. Generate realistic leads with real company names and accurate website URLs based on the requested industry and location. Return only valid JSON."
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || "[]");
    let rawLeads = Array.isArray(result) ? result : result.leads || [];
    
    // Process each lead with website analysis
    const processedLeads = [];
    
    for (let i = 0; i < rawLeads.length; i++) {
      const rawLead = rawLeads[i];
      
      console.log(`Analyzing website for ${rawLead.companyName}: ${rawLead.website}`);
      
      // Analyze the website to get real insights
      let websiteAnalysis;
      try {
        websiteAnalysis = await analyzeWebsite(rawLead.website);
      } catch (error) {
        console.error(`Failed to analyze ${rawLead.website}:`, error);
        websiteAnalysis = {
          title: rawLead.companyName,
          description: rawLead.summary,
          businessType: 'Unknown',
          services: [],
          techNeeds: ['Website Analysis', 'Technical Consultation'],
          keyContent: '',
          contactInfo: {},
          hasOnlineBooking: false,
          hasEcommerce: false,
          hasLivechat: false,
          socialMedia: [],
          technologies: []
        };
      }
      
      // Use AI to analyze the website data and determine specific needs and services
      const analysisPrompt = `Based on this website analysis for ${rawLead.companyName}, determine their specific technology needs and which SYNC TECH services would be most valuable:

Website Title: ${websiteAnalysis.title}
Business Type: ${websiteAnalysis.businessType}
Current Technologies: ${websiteAnalysis.technologies.join(', ') || 'None detected'}
Has Online Booking: ${websiteAnalysis.hasOnlineBooking}
Has E-commerce: ${websiteAnalysis.hasEcommerce}
Has Live Chat: ${websiteAnalysis.hasLivechat}
Social Media: ${websiteAnalysis.socialMedia.join(', ') || 'None'}
Website Content: ${websiteAnalysis.keyContent.substring(0, 500)}

SYNC TECH Services Available:
- Custom Web Development
- E-commerce Solutions
- Mobile App Development
- AI Automation
- Digital Marketing
- SEO Optimization
- Cloud Solutions
- CRM Integration
- Online Booking Systems
- Live Chat Implementation

Return a JSON object with: {"potentialNeeds": ["specific needs based on analysis"], "suggestedServices": ["relevant SYNC TECH services"]}`;

      const analysisResponse = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          {
            role: "system",
            content: "You are a technical consultant analyzing websites to identify specific technology needs and recommend relevant services. Be specific and actionable."
          },
          {
            role: "user",
            content: analysisPrompt,
          },
        ],
        response_format: { type: "json_object" },
      });

      const analysis = JSON.parse(analysisResponse.choices[0].message.content || '{}');
      
      // Create the enhanced lead
      const enhancedLead = {
        companyName: rawLead.companyName,
        website: rawLead.website,
        summary: websiteAnalysis.description || rawLead.summary,
        potentialNeeds: analysis.potentialNeeds || websiteAnalysis.techNeeds,
        suggestedServices: analysis.suggestedServices || ['Technical Consultation'],
        priority: rawLead.priority || 'medium'
      };
      
      // Store the lead in storage
      const storedLead = await storage.createLead(enhancedLead);
      processedLeads.push(storedLead);
      
      console.log(`Processed lead: ${storedLead.companyName} with ${storedLead.potentialNeeds.length} needs identified`);
    }

    return processedLeads;
  } catch (error) {
    console.error("Error generating leads:", error);
    throw new Error("Failed to generate leads with AI");
  }
}

export async function generateOutreachContent(leadId: string) {
  try {
    // Fetch the actual lead data from storage
    const lead = await storage.getLead(leadId);
    if (!lead) {
      throw new Error(`Lead with ID ${leadId} not found`);
    }

    console.log(`Generating outreach content for ${lead.companyName}`);
    
    // Analyze their website again for the most current information
    let websiteAnalysis;
    try {
      websiteAnalysis = await analyzeWebsite(lead.website || '');
    } catch (error) {
      console.error(`Failed to re-analyze website ${lead.website}:`, error);
      websiteAnalysis = null;
    }
    
    const prompt = `You are an expert proposal writer for SYNC TECH. Create highly personalized outreach content for this specific lead:

COMPANY INFORMATION:
Company Name: ${lead.companyName}
Website: ${lead.website}
Business Summary: ${lead.summary}
Potential Needs: ${lead.potentialNeeds.join(', ')}
Suggested Services: ${lead.suggestedServices.join(', ')}
Priority Level: ${lead.priority}

${websiteAnalysis ? `WEBSITE ANALYSIS:
Business Type: ${websiteAnalysis.businessType}
Current Technologies: ${websiteAnalysis.technologies.join(', ') || 'None detected'}
Has Online Booking: ${websiteAnalysis.hasOnlineBooking}
Has E-commerce: ${websiteAnalysis.hasEcommerce}
Has Live Chat: ${websiteAnalysis.hasLivechat}
Social Media Presence: ${websiteAnalysis.socialMedia.join(', ') || 'Limited'}
Contact Email: ${websiteAnalysis.contactInfo.email || 'Not found'}
Key Content: ${websiteAnalysis.keyContent.substring(0, 400)}` : ''}

SYNC TECH COMPANY INFO:
- Leading technology solutions provider
- Specializes in web development, mobile apps, AI automation, e-commerce
- Helps businesses modernize and grow through technology
- Located in Ireland, serving global clients
- Expert team with proven track record

Generate:
1. A compelling, personalized cold email subject line that references their specific business or needs
2. A professional email body that mentions specific insights about their business, references their current website/technology state, and explains how SYNC TECH can help with their specific needs
3. A detailed business proposal outline in markdown format with specific sections tailored to their industry and needs

The email should feel personal, like you've actually visited and studied their website. Reference specific things about their business.

Return as JSON: {"emailSubject": "string", "emailBody": "string", "proposalOutline": "string"}`;

    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: "You are an expert B2B sales professional and proposal writer. Create highly personalized, compelling outreach content that references specific details about the prospect's business. Make it feel like you've personally researched them."
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    
    const outreachContent = {
      emailSubject: result.emailSubject || `Technology Partnership Opportunity - ${lead.companyName}`,
      emailBody: result.emailBody || `Hi there,\n\nI hope this email finds you well. I came across ${lead.companyName} and was impressed by your work in ${lead.summary}...`,
      proposalOutline: result.proposalOutline || `# Technology Partnership Proposal for ${lead.companyName}\n\n## Understanding Your Current Situation\n\n## Proposed Solutions\n\n## Expected Outcomes`,
    };
    
    // Store the outreach content
    await storage.createOutreachContent({
      leadId: leadId,
      emailSubject: outreachContent.emailSubject,
      emailBody: outreachContent.emailBody,
      proposalOutline: outreachContent.proposalOutline
    });
    
    console.log(`Generated personalized outreach content for ${lead.companyName}`);
    
    return outreachContent;
  } catch (error) {
    console.error("Error generating outreach content:", error);
    throw new Error("Failed to generate outreach content with AI");
  }
}
