import React from "react";
import {
  Layers,
  Thermometer,
  HelpCircle,
  Sliders,
  Sparkles,
  MapPin,
  CheckCheck,
  FileText,
  Users,
  Shield,
} from "lucide-react";

export type NavView =
  | "overview"
  | "measure"
  | "explain"
  | "simulate"
  | "optimize"
  | "act"
  | "equity"
  | "verify"
  | "report";

interface SidebarProps {
  currentView: NavView;
  onNavigate: (view: NavView) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentView, onNavigate }) => {
  const steps: { id: NavView; label: string; stepNumber?: string; icon: React.ElementType }[] = [
    { id: "overview", label: "Overview", icon: Layers },
    { id: "measure", label: "Heat Intelligence", stepNumber: "01", icon: Thermometer },
    { id: "explain", label: "Why Is It Hot?", stepNumber: "02", icon: HelpCircle },
    { id: "simulate", label: "Design Future", stepNumber: "03", icon: Sliders },
    { id: "optimize", label: "Optimize", stepNumber: "04", icon: Sparkles },
    { id: "act", label: "Recommended Plan", stepNumber: "05", icon: MapPin },
    { id: "equity", label: "Climate Equity", icon: Users },
    { id: "verify", label: "Verify & Monitor", stepNumber: "06", icon: CheckCheck },
    { id: "report", label: "Action Report", icon: FileText },
  ];

  return (
    <aside className="w-64 border-r border-border-subtle bg-surface-1 flex flex-col justify-between py-4 shrink-0 hidden md:flex">
      <div className="space-y-6 px-3">
        <div>
          <div className="text-[10px] font-mono uppercase tracking-wider text-fg-muted px-3 mb-2">
            The Decision Loop
          </div>
          <nav className="space-y-1">
            {steps.map((item) => {
              const Icon = item.icon;
              const isActive = currentView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-[8px] text-xs font-medium transition-all group ${
                    isActive
                      ? "bg-teal-accent/10 text-teal-accent border border-teal-accent/30 font-semibold"
                      : "text-fg-secondary hover:text-fg-primary hover:bg-surface-2"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon
                      className={`w-4 h-4 transition-colors ${
                        isActive ? "text-teal-accent" : "text-fg-muted group-hover:text-fg-secondary"
                      }`}
                    />
                    <span>{item.label}</span>
                  </div>
                  {item.stepNumber && (
                    <span
                      className={`text-[10px] font-mono px-1.5 py-0.2 rounded ${
                        isActive ? "bg-teal-accent/20 text-teal-accent" : "text-fg-muted bg-surface-2"
                      }`}
                    >
                      {item.stepNumber}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Footer info badge */}
      <div className="px-4 pt-4 border-t border-border-subtle">
        <div className="bg-surface-2/80 rounded-[8px] p-3 border border-border-subtle">
          <div className="flex items-center gap-2 mb-1.5">
            <Shield className="w-3.5 h-3.5 text-teal-accent" />
            <span className="text-[11px] font-semibold text-fg-primary">FortyGuard Verified</span>
          </div>
          <p className="text-[10px] text-fg-muted leading-relaxed">
            Hyperlocal satellite thermal raster with spatial uncertainty bounds.
          </p>
        </div>
      </div>
    </aside>
  );
};
