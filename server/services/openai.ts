import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key"
});

export async function generateLeads(industry: string, location: string) {
  try {
    const prompt = `You are an expert Business Development AI for SYNC TECH. Find 5 promising business leads in the ${industry} industry in ${location}. For each lead, provide the company name, website, a brief summary of their business, a list of their potential technology needs (e.g., "Outdated website", "No online booking"), and a list of suggested SYNC TECH services that would be a good fit (e.g., "Custom Web Development", "AI Automation"). Also assign a priority level (high, medium, low). Return this information as a structured JSON array with the following format: [{"id": "unique-id", "companyName": "string", "website": "string", "summary": "string", "potentialNeeds": ["string"], "suggestedServices": ["string"], "priority": "high|medium|low"}]`;

    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: "You are a business development expert. Generate realistic, professional business leads based on the requested industry and location. Return only valid JSON."
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || "[]");
    
    // Ensure the result is an array or extract the array from the result
    let leads = Array.isArray(result) ? result : result.leads || [];
    
    // Generate unique IDs if not present
    leads = leads.map((lead: any, index: number) => ({
      ...lead,
      id: lead.id || `lead-${Date.now()}-${index}`,
    }));

    return leads;
  } catch (error) {
    console.error("Error generating leads:", error);
    throw new Error("Failed to generate leads with AI");
  }
}

export async function generateOutreachContent(leadId: string) {
  try {
    // In a real implementation, you would fetch the lead data from the database
    // For this example, we'll generate generic outreach content
    const prompt = `You are an expert proposal writer for SYNC TECH. Based on a business lead, generate: 1. A compelling, personalized cold email subject line and body. 2. A structured business proposal outline in markdown format. The email should be professional and reference their specific needs. The proposal outline should include sections like 'Understanding Your Needs', 'Proposed Solutions', 'Project Phases', and 'Expected Outcomes'. Return this as a structured JSON object containing 'emailSubject', 'emailBody', and 'proposalOutline'.`;

    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: "You are a professional proposal writer and email marketing expert. Generate compelling, personalized outreach content for B2B technology services. Return only valid JSON."
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    
    return {
      emailSubject: result.emailSubject || "Partnership Opportunity with SYNC TECH",
      emailBody: result.emailBody || "Hi there,\n\nI hope this email finds you well...",
      proposalOutline: result.proposalOutline || "# Business Proposal\n\n## Understanding Your Needs\n\n## Proposed Solutions\n\n## Expected Outcomes",
    };
  } catch (error) {
    console.error("Error generating outreach content:", error);
    throw new Error("Failed to generate outreach content with AI");
  }
}
