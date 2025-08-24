import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Search, Business, LocationOn } from "@mui/icons-material";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { apiRequest } from "@/lib/queryClient";
import { Lead } from "@/lib/types";

interface LeadFinderProps {
  onGenerateOutreach: (lead: Lead) => void;
}

export default function LeadFinder({ onGenerateOutreach }: LeadFinderProps) {
  const [industry, setIndustry] = useState("");
  const [location, setLocation] = useState("");
  const [leads, setLeads] = useState<Lead[]>([]);

  const findLeadsMutation = useMutation({
    mutationFn: async (data: { industry: string; location: string }) => {
      const response = await apiRequest("POST", "/api/leads/search", data);
      return response.json();
    },
    onSuccess: (data: Lead[]) => {
      setLeads(data);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (industry.trim() && location.trim()) {
      findLeadsMutation.mutate({ industry: industry.trim(), location: location.trim() });
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-sync-primary bg-opacity-20 text-sync-primary';
      case 'medium':
        return 'bg-yellow-500 bg-opacity-20 text-yellow-400';
      case 'low':
        return 'bg-gray-500 bg-opacity-20 text-gray-400';
      default:
        return 'bg-sync-primary bg-opacity-20 text-sync-primary';
    }
  };

  const getPriorityLabel = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'High Priority';
      case 'medium':
        return 'Medium Priority';
      case 'low':
        return 'Low Priority';
      default:
        return 'Medium Priority';
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="text-center mb-8">
        <h1 className="text-2xl font-semibold text-sync-text mb-2">Lead Finder</h1>
        <p className="text-sync-muted">Discover potential clients with AI-powered insights</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label className="block text-sm font-medium text-sync-text mb-2">Industry</Label>
          <div className="relative">
            <Input
              type="text"
              placeholder="e.g. Restaurants, Healthcare, E-commerce"
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              className="w-full px-4 py-3 bg-sync-surface border border-sync-border rounded-lg text-sync-text placeholder-sync-muted focus:ring-2 focus:ring-sync-primary focus:border-transparent transition-all duration-200 pr-12"
              data-testid="input-industry"
            />
            <Business className="absolute right-3 top-3 text-sync-muted" />
          </div>
        </div>

        <div>
          <Label className="block text-sm font-medium text-sync-text mb-2">Location</Label>
          <div className="relative">
            <Input
              type="text"
              placeholder="e.g. Dublin, Ireland"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full px-4 py-3 bg-sync-surface border border-sync-border rounded-lg text-sync-text placeholder-sync-muted focus:ring-2 focus:ring-sync-primary focus:border-transparent transition-all duration-200 pr-12"
              data-testid="input-location"
            />
            <LocationOn className="absolute right-3 top-3 text-sync-muted" />
          </div>
        </div>

        <Button
          type="submit"
          disabled={findLeadsMutation.isPending}
          className="w-full bg-sync-primary hover:bg-opacity-90 text-white font-semibold py-4 px-6 rounded-lg transition-all duration-200 flex items-center justify-center space-x-2 shadow-lg"
          data-testid="button-find-leads"
        >
          <Search />
          <span>{findLeadsMutation.isPending ? "Searching..." : "Find Leads"}</span>
        </Button>
      </form>

      {findLeadsMutation.isPending && (
        <div className="text-center py-8">
          <div className="flex justify-center space-x-1 mb-4">
            <div className="w-3 h-3 bg-sync-primary rounded-full loading-dots"></div>
            <div className="w-3 h-3 bg-sync-primary rounded-full loading-dots"></div>
            <div className="w-3 h-3 bg-sync-primary rounded-full loading-dots"></div>
          </div>
          <p className="text-sync-muted">AI is analyzing potential leads...</p>
        </div>
      )}

      <div className="space-y-4">
        {leads.map((lead, index) => (
          <div key={lead.id} className="gradient-border slide-up" style={{ animationDelay: `${index * 100}ms` }}>
            <Card className="gradient-border-inner border-0">
              <CardContent className="p-5">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="text-lg font-semibold text-sync-text" data-testid={`text-company-name-${lead.id}`}>
                    {lead.companyName}
                  </h3>
                  <Badge className={getPriorityColor(lead.priority)}>
                    {getPriorityLabel(lead.priority)}
                  </Badge>
                </div>
                <p className="text-sync-muted text-sm mb-4" data-testid={`text-summary-${lead.id}`}>
                  {lead.summary}
                </p>
                
                <div className="space-y-3 mb-4">
                  <div>
                    <h4 className="text-sm font-medium text-sync-text mb-2">Potential Needs:</h4>
                    <div className="flex flex-wrap gap-2">
                      {lead.potentialNeeds.map((need, needIndex) => (
                        <Badge key={needIndex} variant="secondary" className="bg-sync-bg text-sync-muted">
                          {need}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="text-sm font-medium text-sync-text mb-2">Suggested Services:</h4>
                    <div className="flex flex-wrap gap-2">
                      {lead.suggestedServices.map((service, serviceIndex) => (
                        <Badge key={serviceIndex} className="bg-sync-primary bg-opacity-20 text-sync-primary">
                          {service}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>

                <Button
                  onClick={() => onGenerateOutreach(lead)}
                  className="w-full bg-sync-surface hover:bg-sync-border border border-sync-border text-sync-primary font-medium py-2 px-4 rounded-lg transition-all duration-200 flex items-center justify-center space-x-2"
                  data-testid={`button-generate-outreach-${lead.id}`}
                >
                  <span className="material-icons text-sm">edit</span>
                  <span>Generate Outreach</span>
                </Button>
              </CardContent>
            </Card>
          </div>
        ))}
      </div>
    </div>
  );
}
