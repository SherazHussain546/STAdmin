import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { Email, Description, Business, ContentCopy } from "@mui/icons-material";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { apiRequest } from "@/lib/queryClient";
import { Lead, OutreachContent } from "@/lib/types";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";

interface OutreachGeneratorProps {
  selectedLead: Lead | null;
  onCopy: (message: string) => void;
  onSwitchToLeadFinder: () => void;
}

export default function OutreachGenerator({ 
  selectedLead, 
  onCopy, 
  onSwitchToLeadFinder 
}: OutreachGeneratorProps) {
  const [outreachContent, setOutreachContent] = useState<OutreachContent | null>(null);
  const { copyToClipboard } = useCopyToClipboard();

  const generateOutreachMutation = useMutation({
    mutationFn: async (leadId: string) => {
      const response = await apiRequest("POST", "/api/outreach/generate", { leadId });
      return response.json();
    },
    onSuccess: (data: OutreachContent) => {
      setOutreachContent(data);
    },
  });

  useEffect(() => {
    if (selectedLead && !outreachContent) {
      generateOutreachMutation.mutate(selectedLead.id);
    }
  }, [selectedLead]);

  const handleCopyEmail = async () => {
    if (outreachContent) {
      const emailText = `Subject: ${outreachContent.emailSubject}\n\n${outreachContent.emailBody}`;
      const success = await copyToClipboard(emailText);
      onCopy(success ? "Email copied to clipboard!" : "Failed to copy email");
    }
  };

  const handleCopyProposal = async () => {
    if (outreachContent) {
      const success = await copyToClipboard(outreachContent.proposalOutline);
      onCopy(success ? "Proposal copied to clipboard!" : "Failed to copy proposal");
    }
  };

  if (!selectedLead) {
    return (
      <div className="p-6">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-semibold text-sync-text mb-2">Outreach Generator</h1>
          <p className="text-sync-muted">AI-powered personalized outreach content</p>
        </div>

        <div className="text-center py-16">
          <div className="w-20 h-20 bg-sync-surface rounded-full flex items-center justify-center mx-auto mb-4">
            <Description className="text-3xl text-sync-muted" />
          </div>
          <h3 className="text-lg font-semibold text-sync-text mb-2">No Lead Selected</h3>
          <p className="text-sync-muted mb-6">Generate outreach content by selecting a lead from the Lead Finder tab</p>
          <Button 
            onClick={onSwitchToLeadFinder}
            className="bg-sync-primary hover:bg-opacity-90 text-white px-6 py-2 rounded-lg"
            data-testid="button-go-to-lead-finder"
          >
            Go to Lead Finder
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="text-center mb-8">
        <h1 className="text-2xl font-semibold text-sync-text mb-2">Outreach Generator</h1>
        <p className="text-sync-muted">AI-powered personalized outreach content</p>
      </div>

      {/* Selected Lead Info */}
      <Card className="bg-sync-surface border-sync-border">
        <CardContent className="p-5">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-12 h-12 bg-sync-primary bg-opacity-20 rounded-lg flex items-center justify-center">
              <Business className="text-sync-primary" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-sync-text" data-testid="text-selected-lead-name">
                {selectedLead.companyName}
              </h3>
              <p className="text-sync-muted text-sm">Selected Lead</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {generateOutreachMutation.isPending && (
        <div className="text-center py-8">
          <div className="flex justify-center space-x-1 mb-4">
            <div className="w-3 h-3 bg-sync-primary rounded-full loading-dots"></div>
            <div className="w-3 h-3 bg-sync-primary rounded-full loading-dots"></div>
            <div className="w-3 h-3 bg-sync-primary rounded-full loading-dots"></div>
          </div>
          <p className="text-sync-muted">AI is generating personalized outreach content...</p>
        </div>
      )}

      {outreachContent && (
        <>
          {/* Generated Email */}
          <Card className="bg-sync-surface border-sync-border overflow-hidden">
            <CardHeader className="p-4 border-b border-sync-border">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Email className="text-sync-primary" />
                  <h3 className="text-lg font-semibold text-sync-text">Generated Cold Email</h3>
                </div>
                <Button
                  onClick={handleCopyEmail}
                  className="bg-sync-primary hover:bg-opacity-90 text-white px-3 py-1 rounded text-sm flex items-center space-x-1"
                  data-testid="button-copy-email"
                >
                  <ContentCopy className="text-sm" />
                  <span>Copy</span>
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-4">
              <div className="bg-sync-bg rounded-lg p-4 border border-sync-border">
                <div className="space-y-3 text-sm">
                  <div>
                    <strong className="text-sync-text">Subject:</strong>
                    <span className="text-sync-muted ml-2" data-testid="text-email-subject">
                      {outreachContent.emailSubject}
                    </span>
                  </div>
                  <div className="border-t border-sync-border pt-3">
                    <div className="text-sync-text space-y-2 leading-relaxed whitespace-pre-line" data-testid="text-email-body">
                      {outreachContent.emailBody}
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Generated Proposal */}
          <Card className="bg-sync-surface border-sync-border overflow-hidden">
            <CardHeader className="p-4 border-b border-sync-border">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Description className="text-sync-primary" />
                  <h3 className="text-lg font-semibold text-sync-text">Proposal Outline</h3>
                </div>
                <Button
                  onClick={handleCopyProposal}
                  className="bg-sync-primary hover:bg-opacity-90 text-white px-3 py-1 rounded text-sm flex items-center space-x-1"
                  data-testid="button-copy-proposal"
                >
                  <ContentCopy className="text-sm" />
                  <span>Copy</span>
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-4">
              <div className="bg-sync-bg rounded-lg p-4 border border-sync-border">
                <div className="text-sync-text space-y-4 text-sm prose prose-invert max-w-none" data-testid="text-proposal-outline">
                  <div dangerouslySetInnerHTML={{ 
                    __html: outreachContent.proposalOutline.replace(/\n/g, '<br>') 
                  }} />
                </div>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
