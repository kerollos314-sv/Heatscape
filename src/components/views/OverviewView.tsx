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
  onDistrictChange?: (newDistrict: District) => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  district,
  drivers,
  onNavigateToExplain,
  onNavigateToSimulate,
  onDistrictChange,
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
                  ? "bg-risk-extreme/20 text-risk-extreme border border-risk-extreme/40"
                  : "bg-risk-high/20 text-risk-high border border-risk-high/40"
              }`}
            >
              {district.riskLevel}
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold font-mono text-fg-primary">{district.currentHeatRisk}</span>
            <span className="text-xs text-fg-muted font-mono">/ 100</span>
          </div>
          <div className="mt-3 text-[11px] text-fg-secondary">
            Exceeds regional safety threshold by <strong className="text-risk-heat">+34%</strong>
          </div>
        </div>

        {/* Card 2: Peak Surface Temp */}
        <div className="bg-surface-1 border border-border-subtle rounded-[10px] p-4 shadow-level1 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-fg-muted mb-2 font-mono">
            <span>PEAK SURFACE TEMP</span>
            <Flame className="w-4 h-4 text-risk-heat" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold font-mono text-risk-heat">{district.baselinePeakTemp}°C</span>
            <span className="text-xs text-fg-muted font-mono">({(district.baselinePeakTemp * 1.8 + 32).toFixed(1)}°F)</span>
          </div>
          <div className="mt-3 text-[11px] text-fg-secondary">
            Diurnal average: <strong className="text-fg-primary font-mono">{district.baselineAvgTemp}°C</strong>
          </div>
        </div>

        {/* Card 3: Vulnerable Population */}
        <div className="bg-surface-1 border border-border-subtle rounded-[10px] p-4 shadow-level1 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-fg-muted mb-2 font-mono">
            <span>VULNERABLE POPULATION</span>
            <Users className="w-4 h-4 text-electric-blue" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold font-mono text-fg-primary">
              {district.vulnerablePopulation.toLocaleString()}
            </span>
            <span className="text-xs text-fg-muted font-mono">
              ({Math.round((district.vulnerablePopulation / district.population) * 100)}%)
            </span>
          </div>
          <div className="mt-3 text-[11px] text-fg-secondary">
            Total residents exposed: <strong className="text-fg-primary font-mono">{district.population.toLocaleString()}</strong>
          </div>
        </div>

        {/* Card 4: Canopy Deficit */}
        <div className="bg-surface-1 border border-border-subtle rounded-[10px] p-4 shadow-level1 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-fg-muted mb-2 font-mono">
            <span>CANOPY DEFICIT</span>
            <TreePine className="w-4 h-4 text-teal-accent" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold font-mono text-teal-accent">{district.currentCanopyCover}%</span>
            <span className="text-xs text-fg-muted font-mono">Target: 30%</span>
          </div>
          <div className="mt-3 text-[11px] text-fg-secondary">
            Impervious surface: <strong className="text-fg-primary font-mono">{district.currentImperviousCover}%</strong>
          </div>
        </div>
      </div>

      {/* Main Map & Spatial Visualization */}
      <div className="bg-surface-1 border border-border-subtle rounded-[14px] p-4 shadow-level2">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold text-fg-primary">FortyGuard Hyperlocal Thermal Satellite Map</h2>
            <ProvenanceTag type="FORTYGUARD" size="sm" />
          </div>
          <div className="text-xs text-fg-muted font-mono">
            Search any city, draw custom zones, or select US presets
          </div>
        </div>

        <div className="w-full h-[520px] rounded-[10px] overflow-hidden border border-border-subtle">
          <HeatMapCanvas
            district={district}
            onDistrictChange={onDistrictChange}
            showTreeCandidates={true}
            showCorridors={true}
          />
        </div>
      </div>

      {/* Bottom Insights Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-surface-1 border border-border-subtle rounded-[10px] p-4">
          <div className="text-xs font-mono text-teal-accent uppercase mb-1 font-bold">Top Thermal Driver</div>
          <div className="text-sm font-semibold text-fg-primary">{drivers[0]?.name || "Vegetation Deficit"}</div>
          <p className="text-xs text-fg-muted mt-1 leading-relaxed">
            Accounts for {drivers[0]?.percentage || 38}% of excess thermal load in this district.
          </p>
        </div>

        <div className="bg-surface-1 border border-border-subtle rounded-[10px] p-4">
          <div className="text-xs font-mono text-electric-blue uppercase mb-1 font-bold">Cooling Potential</div>
          <div className="text-sm font-semibold text-fg-primary">Up to -2.8°C Maximum Cooling</div>
          <p className="text-xs text-fg-muted mt-1 leading-relaxed">
            Multi-objective Pareto frontier identified 4 actionable investment tiers.
          </p>
        </div>

        <div className="bg-surface-1 border border-border-subtle rounded-[10px] p-4">
          <div className="text-xs font-mono text-risk-low uppercase mb-1 font-bold">Closed-Loop Verification</div>
          <div className="text-sm font-semibold text-fg-primary">Satellite Calibrated (±0.25°C)</div>
          <p className="text-xs text-fg-muted mt-1 leading-relaxed">
            Continuous FortyGuard satellite passes track real-world microclimate changes.
          </p>
        </div>
      </div>
    </div>
  );
};
