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

export interface InvoiceItem {
  description: string;
  quantity: number;
  rate: number;
  amount: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  clientName: string;
  clientEmail?: string;
  clientAddress?: string;
  items: InvoiceItem[];
  subtotal: string;
  taxRate: string;
  taxAmount: string;
  total: string;
  status: string;
  dueDate?: string;
  notes?: string;
  createdAt?: string;
}

export interface CreateInvoiceForm {
  clientName: string;
  clientEmail: string;
  clientAddress: string;
  items: InvoiceItem[];
  taxRate: number;
  dueDate: string;
  notes: string;
}
