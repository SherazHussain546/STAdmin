import { Search, Email, Receipt } from "@mui/icons-material";
import { Button } from "@/components/ui/button";

interface BottomNavigationProps {
  activeTab: "leadFinder" | "outreach" | "invoice";
  onTabChange: (tab: "leadFinder" | "outreach" | "invoice") => void;
}

export default function BottomNavigation({ activeTab, onTabChange }: BottomNavigationProps) {
  return (
    <nav className="fixed bottom-0 left-1/2 transform -translate-x-1/2 w-full max-w-md bg-sync-surface border-t border-sync-border">
      <div className="flex">
        <Button
          onClick={() => onTabChange("leadFinder")}
          className={`flex-1 py-3 px-2 flex flex-col items-center space-y-1 bg-transparent border-0 hover:bg-sync-border ${
            activeTab === "leadFinder" ? "text-sync-primary" : "text-sync-muted"
          }`}
          data-testid="tab-lead-finder"
        >
          <Search className="text-lg" />
          <span className="text-xs font-medium">Leads</span>
        </Button>
        <Button
          onClick={() => onTabChange("outreach")}
          className={`flex-1 py-3 px-2 flex flex-col items-center space-y-1 bg-transparent border-0 hover:bg-sync-border ${
            activeTab === "outreach" ? "text-sync-primary" : "text-sync-muted"
          }`}
          data-testid="tab-outreach"
        >
          <Email className="text-lg" />
          <span className="text-xs font-medium">Outreach</span>
        </Button>
        <Button
          onClick={() => onTabChange("invoice")}
          className={`flex-1 py-3 px-2 flex flex-col items-center space-y-1 bg-transparent border-0 hover:bg-sync-border ${
            activeTab === "invoice" ? "text-sync-primary" : "text-sync-muted"
          }`}
          data-testid="tab-invoice"
        >
          <Receipt className="text-lg" />
          <span className="text-xs font-medium">Invoice</span>
        </Button>
      </div>
    </nav>
  );
}
