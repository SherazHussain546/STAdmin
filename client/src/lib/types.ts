export interface Lead {
  id: string;
  companyName: string;
  website?: string;
  summary: string;
  potentialNeeds: string[];
  suggestedServices: string[];
  priority: 'high' | 'medium' | 'low';
}

export interface OutreachContent {
  emailSubject: string;
  emailBody: string;
  proposalOutline: string;
}

export interface SearchForm {
  industry: string;
  location: string;
}
