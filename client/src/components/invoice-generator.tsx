import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Receipt, Add, Delete, ContentCopy, Save, Download } from "@mui/icons-material";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Invoice, InvoiceItem } from "@/lib/types";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";
import jsPDF from "jspdf";

interface InvoiceGeneratorProps {
  onCopy: (message: string) => void;
}

export default function InvoiceGenerator({ onCopy }: InvoiceGeneratorProps) {
  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [clientAddress, setClientAddress] = useState("");
  const [taxRate, setTaxRate] = useState(23); // Default VAT for Ireland
  const [dueDate, setDueDate] = useState("");
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState<InvoiceItem[]>([
    { description: "", quantity: 1, rate: 0, amount: 0 }
  ]);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const { copyToClipboard } = useCopyToClipboard();

  // Fetch existing invoices
  const { data: invoices = [] } = useQuery({
    queryKey: ['/api/invoices'],
    queryFn: async () => {
      const response = await apiRequest("GET", "/api/invoices");
      return response.json();
    }
  });

  const createInvoiceMutation = useMutation({
    mutationFn: async (invoiceData: any) => {
      const response = await apiRequest("POST", "/api/invoices", invoiceData);
      return response.json();
    },
    onSuccess: (newInvoice: Invoice) => {
      setSelectedInvoice(newInvoice);
      queryClient.invalidateQueries({ queryKey: ['/api/invoices'] });
      resetForm();
      onCopy("Invoice created successfully!");
    },
  });

  const resetForm = () => {
    setClientName("");
    setClientEmail("");
    setClientAddress("");
    setTaxRate(23);
    setDueDate("");
    setNotes("");
    setItems([{ description: "", quantity: 1, rate: 0, amount: 0 }]);
  };

  const addItem = () => {
    setItems([...items, { description: "", quantity: 1, rate: 0, amount: 0 }]);
  };

  const removeItem = (index: number) => {
    if (items.length > 1) {
      setItems(items.filter((_, i) => i !== index));
    }
  };

  const updateItem = (index: number, field: keyof InvoiceItem, value: string | number) => {
    const updatedItems = [...items];
    updatedItems[index] = { ...updatedItems[index], [field]: value };
    
    // Calculate amount when quantity or rate changes
    if (field === 'quantity' || field === 'rate') {
      updatedItems[index].amount = updatedItems[index].quantity * updatedItems[index].rate;
    }
    
    setItems(updatedItems);
  };

  const getSubtotal = () => {
    return items.reduce((sum, item) => sum + item.amount, 0);
  };

  const getTaxAmount = () => {
    return (getSubtotal() * taxRate) / 100;
  };

  const getTotal = () => {
    return getSubtotal() + getTaxAmount();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const validItems = items.filter(item => item.description.trim() && item.quantity > 0 && item.rate >= 0);
    
    if (!clientName.trim() || validItems.length === 0) {
      onCopy("Please fill in client name and at least one valid item");
      return;
    }

    const invoiceData = {
      clientName: clientName.trim(),
      clientEmail: clientEmail.trim() || undefined,
      clientAddress: clientAddress.trim() || undefined,
      items: validItems,
      taxRate,
      dueDate: dueDate || undefined,
      notes: notes.trim() || undefined,
    };

    createInvoiceMutation.mutate(invoiceData);
  };

  const copyInvoice = async () => {
    if (!selectedInvoice) return;
    
    const invoiceText = `
SYNC TECH - INVOICE
Invoice #: ${selectedInvoice.invoiceNumber}
Date: ${new Date(selectedInvoice.createdAt || '').toLocaleDateString()}
${selectedInvoice.dueDate ? `Due Date: ${new Date(selectedInvoice.dueDate).toLocaleDateString()}` : ''}

BILL TO:
${selectedInvoice.clientName}
${selectedInvoice.clientEmail || ''}
${selectedInvoice.clientAddress || ''}

ITEMS:
${selectedInvoice.items.map(item => 
  `${item.description} | Qty: ${item.quantity} | Rate: €${item.rate} | Amount: €${item.amount.toFixed(2)}`
).join('\\n')}

Subtotal: €${parseFloat(selectedInvoice.subtotal).toFixed(2)}
Tax (${selectedInvoice.taxRate}%): €${parseFloat(selectedInvoice.taxAmount).toFixed(2)}
TOTAL: €${parseFloat(selectedInvoice.total).toFixed(2)}

${selectedInvoice.notes ? `Notes: ${selectedInvoice.notes}` : ''}

Thank you for your business!
SYNC TECH
    `.trim();

    const success = await copyToClipboard(invoiceText);
    onCopy(success ? "Invoice copied to clipboard!" : "Failed to copy invoice");
  };

  const downloadPDF = async () => {
    if (!selectedInvoice) return;

    try {
      const pdf = new jsPDF();
      const margin = 20;
      let y = margin;

      // Set font
      pdf.setFont('helvetica');

      // Header - SYNC TECH Logo
      pdf.setFontSize(28);
      pdf.setTextColor(255, 255, 255); // White
      pdf.text('SYNC', margin, y);
      const syncWidth = pdf.getTextWidth('SYNC');
      
      pdf.setTextColor(20, 201, 158); // Cyan color #14c99e
      pdf.text('TECH', margin + syncWidth + 5, y);
      
      // Invoice title
      pdf.setFontSize(24);
      pdf.setTextColor(0, 0, 0);
      pdf.text('INVOICE', 150, y);
      
      y += 15;
      
      // Invoice details
      pdf.setFontSize(12);
      pdf.text(`Invoice #: ${selectedInvoice.invoiceNumber}`, 150, y);
      y += 10;
      pdf.text(`Date: ${new Date(selectedInvoice.createdAt || '').toLocaleDateString()}`, 150, y);
      y += 10;
      
      if (selectedInvoice.dueDate) {
        pdf.text(`Due Date: ${new Date(selectedInvoice.dueDate).toLocaleDateString()}`, 150, y);
        y += 10;
      }
      
      y += 15;
      
      // From section
      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'bold');
      pdf.text('FROM:', margin, y);
      y += 8;
      
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'normal');
      pdf.text('SYNC TECH', margin, y);
      y += 6;
      pdf.text('Technology Solutions Provider', margin, y);
      y += 6;
      pdf.text('Ireland', margin, y);
      y += 15;
      
      // To section
      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'bold');
      pdf.text('BILL TO:', margin, y);
      y += 8;
      
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'normal');
      pdf.text(selectedInvoice.clientName, margin, y);
      y += 6;
      
      if (selectedInvoice.clientEmail) {
        pdf.text(selectedInvoice.clientEmail, margin, y);
        y += 6;
      }
      
      if (selectedInvoice.clientAddress) {
        const addressLines = selectedInvoice.clientAddress.split('\n');
        addressLines.forEach(line => {
          pdf.text(line, margin, y);
          y += 6;
        });
      }
      
      y += 15;
      
      // Items table header
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'bold');
      pdf.setFillColor(240, 240, 240);
      pdf.rect(margin, y - 5, 170, 10, 'F');
      
      pdf.text('Description', margin + 2, y);
      pdf.text('Qty', 120, y);
      pdf.text('Rate', 140, y);
      pdf.text('Amount', 160, y);
      y += 10;
      
      // Items
      pdf.setFont('helvetica', 'normal');
      selectedInvoice.items.forEach((item, index) => {
        if (y > 250) { // Add new page if needed
          pdf.addPage();
          y = margin;
        }
        
        // Alternate row colors
        if (index % 2 === 0) {
          pdf.setFillColor(250, 250, 250);
          pdf.rect(margin, y - 5, 170, 8, 'F');
        }
        
        pdf.text(item.description, margin + 2, y);
        pdf.text(item.quantity.toString(), 120, y);
        pdf.text(`€${item.rate}`, 140, y);
        pdf.text(`€${item.amount.toFixed(2)}`, 160, y);
        y += 8;
      });
      
      y += 10;
      
      // Totals
      const totalsX = 130;
      pdf.setFont('helvetica', 'normal');
      pdf.text('Subtotal:', totalsX, y);
      pdf.text(`€${parseFloat(selectedInvoice.subtotal).toFixed(2)}`, 160, y);
      y += 8;
      
      pdf.text(`Tax (${selectedInvoice.taxRate}%):`, totalsX, y);
      pdf.text(`€${parseFloat(selectedInvoice.taxAmount).toFixed(2)}`, 160, y);
      y += 8;
      
      // Total with line
      pdf.setLineWidth(0.5);
      pdf.line(totalsX, y - 2, 185, y - 2);
      
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(14);
      pdf.text('TOTAL:', totalsX, y + 5);
      pdf.text(`€${parseFloat(selectedInvoice.total).toFixed(2)}`, 160, y + 5);
      y += 20;
      
      // Notes
      if (selectedInvoice.notes) {
        y += 10;
        pdf.setFontSize(12);
        pdf.setFont('helvetica', 'bold');
        pdf.text('Notes:', margin, y);
        y += 8;
        
        pdf.setFont('helvetica', 'normal');
        const noteLines = selectedInvoice.notes.split('\n');
        noteLines.forEach(line => {
          pdf.text(line, margin, y);
          y += 6;
        });
      }
      
      // Footer
      y = 270; // Bottom of page
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'italic');
      pdf.text('Thank you for your business!', margin, y);
      pdf.text('SYNC TECH - Technology Solutions Provider', margin, y + 6);
      
      // Save the PDF
      const fileName = `SYNC-${selectedInvoice.invoiceNumber}-${selectedInvoice.clientName.replace(/\s+/g, '')}.pdf`;
      pdf.save(fileName);
      
      onCopy("PDF invoice downloaded successfully!");
    } catch (error) {
      console.error("Error generating PDF:", error);
      onCopy("Failed to generate PDF. Please try again.");
    }
  };

  const syncServices = [
    { description: "Custom Web Development", rate: 85 },
    { description: "Mobile App Development", rate: 95 },
    { description: "E-commerce Solution", rate: 90 },
    { description: "AI Automation Implementation", rate: 110 },
    { description: "Digital Marketing Campaign", rate: 75 },
    { description: "SEO Optimization", rate: 65 },
    { description: "Cloud Solutions Setup", rate: 100 },
    { description: "CRM Integration", rate: 80 },
    { description: "Technical Consultation", rate: 125 },
  ];

  const addPresetService = (service: typeof syncServices[0]) => {
    const newItem: InvoiceItem = {
      description: service.description,
      quantity: 1,
      rate: service.rate,
      amount: service.rate
    };
    setItems([...items, newItem]);
  };

  return (
    <div className="p-6 space-y-6">
      <div className="text-center mb-8">
        <h1 className="text-2xl font-semibold text-sync-text mb-2">Invoice Generator</h1>
        <p className="text-sync-muted">Create professional invoices for SYNC TECH services</p>
      </div>

      {!selectedInvoice ? (
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Client Information */}
          <Card className="bg-sync-surface border-sync-border">
            <CardHeader className="pb-4">
              <h3 className="text-lg font-semibold text-sync-text">Client Information</h3>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="block text-sm font-medium text-sync-text mb-2">Client Name *</Label>
                <Input
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Company or Contact Name"
                  className="bg-sync-bg border-sync-border text-sync-text"
                  data-testid="input-client-name"
                />
              </div>
              
              <div>
                <Label className="block text-sm font-medium text-sync-text mb-2">Email</Label>
                <Input
                  type="email"
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  placeholder="client@example.com"
                  className="bg-sync-bg border-sync-border text-sync-text"
                  data-testid="input-client-email"
                />
              </div>
              
              <div>
                <Label className="block text-sm font-medium text-sync-text mb-2">Address</Label>
                <Textarea
                  value={clientAddress}
                  onChange={(e) => setClientAddress(e.target.value)}
                  placeholder="Client address"
                  className="bg-sync-bg border-sync-border text-sync-text"
                  data-testid="textarea-client-address"
                />
              </div>
            </CardContent>
          </Card>

          {/* Services/Items */}
          <Card className="bg-sync-surface border-sync-border">
            <CardHeader className="pb-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-sync-text">Services</h3>
                <Button
                  type="button"
                  onClick={addItem}
                  className="bg-sync-primary text-white text-sm px-3 py-1"
                  data-testid="button-add-item"
                >
                  <Add className="w-4 h-4 mr-1" />
                  Add Item
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Quick Add SYNC Services */}
              <div>
                <Label className="block text-sm font-medium text-sync-text mb-2">Quick Add SYNC Services:</Label>
                <div className="flex flex-wrap gap-2">
                  {syncServices.map((service, index) => (
                    <Button
                      key={index}
                      type="button"
                      onClick={() => addPresetService(service)}
                      className="text-xs bg-sync-bg border border-sync-border text-sync-text hover:bg-sync-border"
                      data-testid={`button-preset-service-${index}`}
                    >
                      {service.description} (€{service.rate}/hr)
                    </Button>
                  ))}
                </div>
              </div>

              {/* Manual Items */}
              {items.map((item, index) => (
                <div key={index} className="grid grid-cols-12 gap-2 items-end">
                  <div className="col-span-5">
                    <Label className="text-xs text-sync-text">Description</Label>
                    <Input
                      value={item.description}
                      onChange={(e) => updateItem(index, 'description', e.target.value)}
                      placeholder="Service description"
                      className="bg-sync-bg border-sync-border text-sync-text text-sm"
                      data-testid={`input-item-description-${index}`}
                    />
                  </div>
                  <div className="col-span-2">
                    <Label className="text-xs text-sync-text">Qty</Label>
                    <Input
                      type="number"
                      value={item.quantity}
                      onChange={(e) => updateItem(index, 'quantity', parseInt(e.target.value) || 0)}
                      min="1"
                      className="bg-sync-bg border-sync-border text-sync-text text-sm"
                      data-testid={`input-item-quantity-${index}`}
                    />
                  </div>
                  <div className="col-span-2">
                    <Label className="text-xs text-sync-text">Rate (€)</Label>
                    <Input
                      type="number"
                      value={item.rate}
                      onChange={(e) => updateItem(index, 'rate', parseFloat(e.target.value) || 0)}
                      min="0"
                      step="0.01"
                      className="bg-sync-bg border-sync-border text-sync-text text-sm"
                      data-testid={`input-item-rate-${index}`}
                    />
                  </div>
                  <div className="col-span-2">
                    <Label className="text-xs text-sync-text">Amount</Label>
                    <div className="text-sm text-sync-text bg-sync-bg border border-sync-border rounded px-2 py-1">
                      €{item.amount.toFixed(2)}
                    </div>
                  </div>
                  <div className="col-span-1">
                    {items.length > 1 && (
                      <Button
                        type="button"
                        onClick={() => removeItem(index)}
                        className="bg-red-600 text-white p-1 w-8 h-8"
                        data-testid={`button-remove-item-${index}`}
                      >
                        <Delete className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Invoice Details */}
          <Card className="bg-sync-surface border-sync-border">
            <CardHeader className="pb-4">
              <h3 className="text-lg font-semibold text-sync-text">Invoice Details</h3>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="block text-sm font-medium text-sync-text mb-2">Tax Rate (%)</Label>
                  <Input
                    type="number"
                    value={taxRate}
                    onChange={(e) => setTaxRate(parseFloat(e.target.value) || 0)}
                    min="0"
                    max="100"
                    step="0.01"
                    className="bg-sync-bg border-sync-border text-sync-text"
                    data-testid="input-tax-rate"
                  />
                </div>
                
                <div>
                  <Label className="block text-sm font-medium text-sync-text mb-2">Due Date</Label>
                  <Input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="bg-sync-bg border-sync-border text-sync-text"
                    data-testid="input-due-date"
                  />
                </div>
              </div>
              
              <div>
                <Label className="block text-sm font-medium text-sync-text mb-2">Notes</Label>
                <Textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Additional notes or terms"
                  className="bg-sync-bg border-sync-border text-sync-text"
                  data-testid="textarea-notes"
                />
              </div>
            </CardContent>
          </Card>

          {/* Totals */}
          <Card className="bg-sync-surface border-sync-border">
            <CardContent className="p-4">
              <div className="space-y-2 text-right">
                <div className="flex justify-between text-sync-text">
                  <span>Subtotal:</span>
                  <span>€{getSubtotal().toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sync-text">
                  <span>Tax ({taxRate}%):</span>
                  <span>€{getTaxAmount().toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-lg font-semibold text-sync-primary border-t border-sync-border pt-2">
                  <span>Total:</span>
                  <span>€{getTotal().toFixed(2)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Button
            type="submit"
            disabled={createInvoiceMutation.isPending}
            className="w-full bg-sync-primary hover:bg-opacity-90 text-white font-semibold py-4 px-6 rounded-lg"
            data-testid="button-create-invoice"
          >
            <Save className="w-5 h-5 mr-2" />
            {createInvoiceMutation.isPending ? "Creating..." : "Create Invoice"}
          </Button>
        </form>
      ) : (
        // Invoice Preview
        <div className="space-y-6">
          <Card className="bg-sync-surface border-sync-border">
            <CardHeader className="text-center pb-4">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-2xl font-bold text-sync-text">SYNC</h2>
                  <span className="text-2xl font-bold text-sync-primary">TECH</span>
                </div>
                <div className="text-right">
                  <h3 className="text-xl font-semibold text-sync-text">INVOICE</h3>
                  <p className="text-sync-muted">#{selectedInvoice.invoiceNumber}</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold text-sync-text mb-2">From:</h4>
                  <p className="text-sync-text">SYNC TECH</p>
                  <p className="text-sync-muted text-sm">Technology Solutions Provider</p>
                  <p className="text-sync-muted text-sm">Ireland</p>
                </div>
                <div>
                  <h4 className="font-semibold text-sync-text mb-2">To:</h4>
                  <p className="text-sync-text">{selectedInvoice.clientName}</p>
                  {selectedInvoice.clientEmail && (
                    <p className="text-sync-muted text-sm">{selectedInvoice.clientEmail}</p>
                  )}
                  {selectedInvoice.clientAddress && (
                    <p className="text-sync-muted text-sm whitespace-pre-line">{selectedInvoice.clientAddress}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div>
                  <p className="text-sync-muted text-sm">Invoice Date:</p>
                  <p className="text-sync-text">{new Date(selectedInvoice.createdAt || '').toLocaleDateString()}</p>
                </div>
                {selectedInvoice.dueDate && (
                  <div>
                    <p className="text-sync-muted text-sm">Due Date:</p>
                    <p className="text-sync-text">{new Date(selectedInvoice.dueDate).toLocaleDateString()}</p>
                  </div>
                )}
              </div>

              <div>
                <h4 className="font-semibold text-sync-text mb-4">Services:</h4>
                <div className="space-y-2">
                  {selectedInvoice.items.map((item, index) => (
                    <div key={index} className="flex justify-between items-center p-3 bg-sync-bg rounded border border-sync-border">
                      <div>
                        <p className="text-sync-text font-medium">{item.description}</p>
                        <p className="text-sync-muted text-sm">Qty: {item.quantity} × €{item.rate}</p>
                      </div>
                      <p className="text-sync-text font-semibold">€{item.amount.toFixed(2)}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2 text-right border-t border-sync-border pt-4">
                <div className="flex justify-between text-sync-text">
                  <span>Subtotal:</span>
                  <span>€{parseFloat(selectedInvoice.subtotal).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sync-text">
                  <span>Tax ({selectedInvoice.taxRate}%):</span>
                  <span>€{parseFloat(selectedInvoice.taxAmount).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-xl font-bold text-sync-primary border-t border-sync-border pt-2">
                  <span>Total:</span>
                  <span>€{parseFloat(selectedInvoice.total).toFixed(2)}</span>
                </div>
              </div>

              {selectedInvoice.notes && (
                <div>
                  <h4 className="font-semibold text-sync-text mb-2">Notes:</h4>
                  <p className="text-sync-muted text-sm whitespace-pre-line">{selectedInvoice.notes}</p>
                </div>
              )}
            </CardContent>
          </Card>

          <div className="flex gap-3">
            <Button
              onClick={copyInvoice}
              className="flex-1 bg-sync-primary text-white"
              data-testid="button-copy-invoice"
            >
              <ContentCopy className="w-4 h-4 mr-2" />
              Copy
            </Button>
            <Button
              onClick={downloadPDF}
              className="flex-1 bg-green-600 hover:bg-green-700 text-white"
              data-testid="button-download-pdf"
            >
              <Download className="w-4 h-4 mr-2" />
              PDF
            </Button>
            <Button
              onClick={() => setSelectedInvoice(null)}
              className="flex-1 bg-sync-surface border border-sync-border text-sync-text"
              data-testid="button-create-new"
            >
              New
            </Button>
          </div>
        </div>
      )}

      {/* Recent Invoices */}
      {invoices.length > 0 && !selectedInvoice && (
        <Card className="bg-sync-surface border-sync-border">
          <CardHeader className="pb-4">
            <h3 className="text-lg font-semibold text-sync-text">Recent Invoices</h3>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {invoices.slice(0, 5).map((invoice: Invoice) => (
                <div
                  key={invoice.id}
                  onClick={() => setSelectedInvoice(invoice)}
                  className="flex justify-between items-center p-3 bg-sync-bg rounded border border-sync-border cursor-pointer hover:bg-sync-border transition-colors"
                  data-testid={`invoice-item-${invoice.id}`}
                >
                  <div>
                    <p className="text-sync-text font-medium">{invoice.clientName}</p>
                    <p className="text-sync-muted text-sm">#{invoice.invoiceNumber}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sync-text font-semibold">€{parseFloat(invoice.total).toFixed(2)}</p>
                    <Badge className="bg-green-100 text-green-800 text-xs">
                      {invoice.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}