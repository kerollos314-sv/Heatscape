import React from "react";
import { District, HeatDriver } from "@/types";
import { HeatMapCanvas } from "../map/HeatMapCanvas";
import { ProvenanceTag } from "../ui/ProvenanceTag";
import { Flame, Users, TreePine, AlertTriangle, ArrowRight, Activity, ShieldCheck } from "lucide-react";

interface OverviewViewProps {
  district: District;
  drivers: HeatDriver[];
  onNavigateToExplain: () => void;
  onNavigateToSimulate: () => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  district,
  drivers,
  onNavigateToExplain,
  onNavigateToSimulate,
}) => {
  return (
    <div className="space-y-6">
      {/* Top Header & Metrics Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-xl font-bold text-fg-primary">{district.name}</h1>
            <ProvenanceTag type="FORTYGUARD" size="sm" />
          </div>
          <p className="text-xs text-fg-muted font-mono">
            Location: {district.city}, {district.state} • Area: {district.totalAreaKm2} km² • Coordinate: {district.center.lat.toFixed(4)}, {district.center.lng.toFixed(4)}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={onNavigateToExplain}
            className="flex items-center gap-2 bg-surface-2 hover:bg-surface-3 border border-border-subtle hover:border-border-bright text-fg-primary px-3.5 py-2 rounded-[8px] text-xs font-medium transition-all"
          >
            <span>Why Is It Hot?</span>
            <ArrowRight className="w-3.5 h-3.5 text-teal-accent" />
          </button>
          <button
            onClick={onNavigateToSimulate}
            className="flex items-center gap-2 bg-teal-accent hover:bg-teal-hover text-canvas px-3.5 py-2 rounded-[8px] text-xs font-semibold transition-all shadow-tealGlow"
          >
            <span>Design Future</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 4 Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {/* Card 1: Heat Risk */}
        <div className="bg-surface-1 border border-border-subtle rounded-[10px] p-4 shadow-level1 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-fg-muted mb-2 font-mono">
            <span>HEAT RISK SCORE</span>
            <span
              className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${
                district.riskLevel === "EXTREME"
                  ? "bg-risk-extreme/20 text-risk-extreme"
                  : "bg-risk-high/20 text-risk-high"
              }`}
            >
              {district.riskLevel}
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono text-fg-primary">{district.currentHeatRisk}</span>
            <span className="text-xs font-mono text-fg-muted">/ 100</span>
          </div>
          <div className="mt-2 text-[11px] text-fg-muted flex items-center gap-1">
            <AlertTriangle className="w-3.5 h-3.5 text-risk-extreme" />
            <span>Hazard × Exposure × Vulnerability</span>
          </div>
        </div>

        {/* Card 2: Peak Thermal */}
        <div className="bg-surface-1 border border-border-subtle rounded-[10px] p-4 shadow-level1 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-fg-muted mb-2 font-mono">
            <span>PEAK SURFACE TEMP</span>
            <ProvenanceTag type="OBSERVED" size="sm" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono text-risk-heat">{district.baselinePeakTemp}°C</span>
            <span className="text-xs font-mono text-fg-muted">({(district.baselinePeakTemp * 1.8 + 32).toFixed(1)}°F)</span>
          </div>
          <div className="mt-2 text-[11px] text-fg-muted">
            +{(district.baselinePeakTemp - district.baselineAvgTemp).toFixed(1)}°C above 24h baseline avg
          </div>
        </div>

        {/* Card 3: Population */}
        <div className="bg-surface-1 border border-border-subtle rounded-[10px] p-4 shadow-level1 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-fg-muted mb-2 font-mono">
            <span>VULNERABLE POPULATION</span>
            <Users className="w-3.5 h-3.5 text-electric-blue" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono text-fg-primary">{district.vulnerablePopulation.toLocaleString()}</span>
            <span className="text-xs font-mono text-fg-muted">residents</span>
          </div>
          <div className="mt-2 text-[11px] text-fg-muted">
            {Math.round((district.vulnerablePopulation / district.population) * 100)}% of total district residents
          </div>
        </div>

        {/* Card 4: Tree Canopy */}
        <div className="bg-surface-1 border border-border-subtle rounded-[10px] p-4 shadow-level1 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-fg-muted mb-2 font-mono">
            <span>EXISTING TREE CANOPY</span>
            <TreePine className="w-3.5 h-3.5 text-teal-accent" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono text-teal-accent">{district.currentCanopyCover}%</span>
            <span className="text-xs font-mono text-fg-muted">target: 30%</span>
          </div>
          <div className="mt-2 text-[11px] text-fg-muted">
            -{(30 - district.currentCanopyCover).toFixed(1)}% canopy deficit below benchmark
          </div>
        </div>
      </div>

      {/* Main Map Canvas */}
      <div className="bg-surface-1 border border-border-subtle rounded-[14px] p-4 shadow-level2">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono uppercase text-fg-muted">Spatial Thermal Grid</span>
            <span className="text-xs text-fg-secondary">• FortyGuard 30m Micro-Zones</span>
          </div>
          <span className="text-[11px] font-mono text-fg-muted">Hover probe inspects microclimate cells</span>
        </div>
        <div className="h-[440px] w-full">
          <HeatMapCanvas district={district} showTreeCandidates={true} showCorridors={true} />
        </div>
      </div>

      {/* Bottom Insights Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Left: Top Drivers */}
        <div className="bg-surface-1 border border-border-subtle rounded-[12px] p-4 shadow-level1">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-mono uppercase text-fg-muted tracking-wider">Top Contributing Drivers</h3>
            <span className="text-xs text-teal-accent font-mono cursor-pointer hover:underline" onClick={onNavigateToExplain}>
              Full Breakdown →
            </span>
          </div>
          <div className="space-y-3">
            {drivers.slice(0, 3).map((driver) => (
              <div key={driver.id} className="space-y-1">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-fg-primary">{driver.name}</span>
                  <span className="font-mono text-teal-accent">{driver.percentage}%</span>
                </div>
                <div className="w-full bg-surface-3 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-teal-accent to-electric-blue h-full rounded-full"
                    style={{ width: `${driver.percentage}%` }}
                  />
                </div>
                <div className="flex justify-between text-[10px] text-fg-muted font-mono">
                  <span>Current: {driver.value}</span>
                  <span>{driver.benchmark}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Priority Areas */}
        <div className="bg-surface-1 border border-border-subtle rounded-[12px] p-4 shadow-level1">
          <h3 className="text-xs font-mono uppercase text-fg-muted tracking-wider mb-3">Priority Action Zones</h3>
          <div className="space-y-2">
            {[
              { zone: "Zone A (Central Transit Core)", risk: "EXTREME (88/100)", pop: "14,200 exposed", action: "Tensile shade + mature trees" },
              { zone: "Zone B (Commercial Asphalt Corridor)", risk: "HIGH (76/100)", pop: "18,400 exposed", action: "Cool pavement coating" },
              { zone: "Zone C (Public Housing & Senior Hub)", risk: "HIGH (72/100)", pop: "11,800 exposed", action: "Cooling corridor link" },
            ].map((item, i) => (
              <div key={i} className="p-2.5 rounded-[8px] bg-surface-2 border border-border-subtle flex items-center justify-between text-xs">
                <div>
                  <div className="font-semibold text-fg-primary">{item.zone}</div>
                  <div className="text-[11px] text-fg-muted font-mono">{item.pop} • {item.action}</div>
                </div>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-risk-extreme/15 text-risk-extreme border border-risk-extreme/30">
                  {item.risk}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
