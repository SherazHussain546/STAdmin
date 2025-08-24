import { useState } from "react";
import Header from "@/components/header";
import LeadFinder from "@/components/lead-finder";
import OutreachGenerator from "@/components/outreach-generator";
import InvoiceGenerator from "@/components/invoice-generator";
import BottomNavigation from "@/components/bottom-navigation";
import ToastComponent from "@/components/toast";
import { Lead } from "@/lib/types";

type TabType = "leadFinder" | "outreach" | "invoice";

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabType>("leadFinder");
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [toastMessage, setToastMessage] = useState<string>("");
  const [showToast, setShowToast] = useState(false);

  const handleGenerateOutreach = (lead: Lead) => {
    setSelectedLead(lead);
    setActiveTab("outreach");
  };

  const showToastMessage = (message: string) => {
    setToastMessage(message);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  return (
    <div className="max-w-md mx-auto bg-sync-bg min-h-screen relative text-sync-text">
      <Header />
      
      <main className="pb-20">
        {activeTab === "leadFinder" && (
          <LeadFinder onGenerateOutreach={handleGenerateOutreach} />
        )}
        
        {activeTab === "outreach" && (
          <OutreachGenerator 
            selectedLead={selectedLead}
            onCopy={showToastMessage}
            onSwitchToLeadFinder={() => setActiveTab("leadFinder")}
          />
        )}
        
        {activeTab === "invoice" && (
          <InvoiceGenerator 
            onCopy={showToastMessage}
          />
        )}
      </main>

      <BottomNavigation 
        activeTab={activeTab} 
        onTabChange={setActiveTab} 
      />

      <ToastComponent 
        message={toastMessage}
        isVisible={showToast}
      />
    </div>
  );
}
