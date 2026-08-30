import React from "react";
import { District } from "@/types";
import { DISTRICTS } from "@/lib/data/districts";
import { Activity, Flame, FileText, Bot, Layers, ChevronDown, CheckCircle2, ShieldAlert } from "lucide-react";

interface HeaderProps {
  currentDistrict: District;
  onSelectDistrict: (district: District) => void;
  onOpenReport: () => void;
  onToggleAgent: () => void;
  isAgentOpen: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  currentDistrict,
  onSelectDistrict,
  onOpenReport,
  onToggleAgent,
  isAgentOpen,
}) => {
  return (
    <header className="h-16 border-b border-border-subtle bg-surface-1/95 backdrop-blur-md px-4 flex items-center justify-between z-30 sticky top-0">
      {/* Left: Brand & District Selector */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-[8px] bg-gradient-to-br from-teal-accent to-electric-blue flex items-center justify-center shadow-tealGlow">
            <Flame className="w-4 h-4 text-canvas" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold tracking-tight text-fg-primary text-sm">HEATSCAPE</span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-teal-accent/15 text-teal-accent font-bold border border-teal-accent/30">
                AI
              </span>
            </div>
            <p className="text-[10px] text-fg-muted uppercase tracking-wider font-mono">FortyGuard Intelligence</p>
          </div>
        </div>

        <div className="h-6 w-[1px] bg-border-subtle mx-1 hidden sm:block" />

        {/* District Switcher */}
        <div className="relative group">
          <button className="flex items-center gap-2 bg-surface-2 hover:bg-surface-3 border border-border-subtle px-3 py-1.5 rounded-[8px] text-xs text-fg-primary transition-all">
            <span className="font-medium">{currentDistrict.name}</span>
            <span className="text-fg-muted font-mono">({currentDistrict.city})</span>
            <ChevronDown className="w-3.5 h-3.5 text-fg-muted group-hover:text-teal-accent transition-transform group-hover:rotate-180" />
          </button>

          <div className="absolute top-full left-0 mt-1 w-72 bg-surface-2 border border-border-subtle rounded-[10px] shadow-level3 py-1 hidden group-hover:block z-50">
            <div className="px-3 py-1.5 text-[11px] font-mono uppercase text-fg-muted border-b border-border-subtle">
              Select Urban Heat Hotspot
            </div>
            {DISTRICTS.map((d) => (
              <button
                key={d.id}
                onClick={() => onSelectDistrict(d)}
                className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-surface-3 transition-colors ${
                  d.id === currentDistrict.id ? "bg-teal-accent/10 text-teal-accent font-semibold" : "text-fg-secondary"
                }`}
              >
                <div>
                  <div className="text-fg-primary">{d.name}</div>
                  <div className="text-[11px] text-fg-muted">{d.city}, {d.state} • Peak {d.baselinePeakTemp}°C</div>
                </div>
                {d.id === currentDistrict.id && <CheckCircle2 className="w-4 h-4 text-teal-accent" />}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Center: Live Analysis Status */}
      <div className="hidden lg:flex items-center gap-3 bg-surface-2 border border-border-subtle px-3 py-1 rounded-full text-xs">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-accent opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-teal-accent"></span>
        </span>
        <span className="font-mono text-[11px] text-fg-secondary">
          FORTYGUARD API: <strong className="text-teal-accent font-normal">CONNECTED</strong>
        </span>
        <span className="text-border-subtle">|</span>
        <span className="font-mono text-[11px] text-fg-muted">
          Raster Resolution: <span className="text-fg-secondary">30m</span>
        </span>
      </div>

      {/* Right: Quick Actions */}
      <div className="flex items-center gap-2.5">
        <button
          onClick={onOpenReport}
          className="flex items-center gap-1.5 bg-surface-2 hover:bg-surface-3 border border-border-subtle hover:border-border-bright text-fg-secondary hover:text-fg-primary px-3 py-1.5 rounded-[8px] text-xs font-medium transition-all"
        >
          <FileText className="w-3.5 h-3.5 text-electric-blue" />
          <span className="hidden sm:inline">Export Report</span>
        </button>

        <button
          onClick={onToggleAgent}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-xs font-medium transition-all border ${
            isAgentOpen
              ? "bg-teal-accent text-canvas border-teal-accent shadow-tealGlow font-semibold"
              : "bg-teal-accent/15 hover:bg-teal-accent/25 text-teal-accent border-teal-accent/40"
          }`}
        >
          <Bot className="w-3.5 h-3.5" />
          <span>Ask HeatScape</span>
        </button>
      </div>
    </header>
  );
};
