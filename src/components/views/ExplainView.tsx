import React, { useState } from "react";
import { District, HeatDriver } from "@/types";
import { HeatMapCanvas } from "../map/HeatMapCanvas";
import { ProvenanceTag } from "../ui/ProvenanceTag";
import { HelpCircle, Building2, TreePine, Sun, Compass, ShieldCheck, ArrowRight, Activity } from "lucide-react";

interface ExplainViewProps {
  district: District;
  drivers: HeatDriver[];
  onNavigateToSimulate: () => void;
}

export const ExplainView: React.FC<ExplainViewProps> = ({
  district,
  drivers,
  onNavigateToSimulate,
}) => {
  const [selectedDriver, setSelectedDriver] = useState<HeatDriver>(drivers[0]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-xl font-bold text-fg-primary">Why Is This District Hot? — Heat Cause Engine</h1>
            <ProvenanceTag type="MODELLED" size="sm" />
            <ProvenanceTag type="HIGH_CONFIDENCE" size="sm" />
          </div>
          <p className="text-xs text-fg-muted font-mono">
            SHAP (SHapley Additive exPlanations) Microclimate Attribution & Urban Morphology Diagnostics
          </p>
        </div>

        <button
          onClick={onNavigateToSimulate}
          className="flex items-center gap-2 bg-teal-accent hover:bg-teal-hover text-canvas px-4 py-2 rounded-[8px] text-xs font-semibold transition-all shadow-tealGlow self-start sm:self-auto"
        >
          <span>Test Interventions</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Main Explainability Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Map Canvas (7 cols) */}
        <div className="lg:col-span-7 bg-surface-1 border border-border-subtle rounded-[14px] p-4 shadow-level2 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-mono text-fg-muted uppercase">Thermal Anomaly & Morphology Overlay</span>
            <span className="text-teal-accent font-mono text-[11px]">Active Focus: {selectedDriver.name}</span>
          </div>
          <div className="h-[430px] w-full">
            <HeatMapCanvas
              district={district}
              activeLayer={
                selectedDriver.category === "vegetation"
                  ? "vegetation"
                  : selectedDriver.category === "surface"
                  ? "impervious"
                  : "thermal"
              }
              showTreeCandidates={true}
              showCorridors={false}
            />
          </div>
        </div>

        {/* Right: SHAP Drivers Waterfall & Selection (5 cols) */}
        <div className="lg:col-span-5 bg-surface-1 border border-border-subtle rounded-[14px] p-5 shadow-level2 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xs font-mono uppercase text-fg-muted tracking-wider">
                Contributing Factor Attribution (SHAP %)
              </h3>
              <ProvenanceTag type="MODELLED" size="sm" />
            </div>

            <div className="space-y-3">
              {drivers.map((driver) => {
                const isSelected = selectedDriver.id === driver.id;
                return (
                  <button
                    key={driver.id}
                    onClick={() => setSelectedDriver(driver)}
                    className={`w-full text-left p-3 rounded-[10px] border transition-all ${
                      isSelected
                        ? "bg-surface-2 border-teal-accent shadow-tealGlow"
                        : "bg-surface-2/60 hover:bg-surface-2 border-border-subtle"
                    }`}
                  >
                    <div className="flex justify-between items-center mb-1.5">
                      <span className="font-semibold text-xs text-fg-primary">{driver.name}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-mono text-risk-heat font-bold">+{driver.shapValue}°C</span>
                        <span className="text-xs font-mono text-teal-accent font-bold px-1.5 py-0.5 rounded bg-teal-accent/10 border border-teal-accent/30">
                          {driver.percentage}%
                        </span>
                      </div>
                    </div>

                    {/* Progress bar */}
                    <div className="w-full bg-surface-3 h-2 rounded-full overflow-hidden mb-2">
                      <div
                        className="bg-gradient-to-r from-teal-accent to-electric-blue h-full rounded-full"
                        style={{ width: `${driver.percentage}%` }}
                      />
                    </div>

                    <div className="flex justify-between text-[10px] text-fg-muted font-mono">
                      <span>Observed: {driver.value}</span>
                      <span>{driver.benchmark}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Driver Evidence Deep-Dive */}
          <div className="mt-4 p-3.5 rounded-[10px] bg-surface-2 border border-border-subtle text-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-teal-accent flex items-center gap-1.5">
                <HelpCircle className="w-3.5 h-3.5" />
                Scientific Evidence & Data Provenance
              </span>
              <span className="text-[10px] font-mono text-fg-muted">Confidence: {selectedDriver.confidence}%</span>
            </div>
            <p className="text-fg-secondary text-[11px] leading-relaxed">
              {selectedDriver.description}
            </p>
            <div className="pt-1.5 border-t border-border-subtle/60 flex justify-between text-[10px] font-mono text-fg-muted">
              <span>SOURCE: {selectedDriver.dataSource}</span>
              <span className="text-teal-accent">{selectedDriver.provenance}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Urban Morphology Diagnostics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-surface-1 border border-border-subtle rounded-[10px] p-4 shadow-level1">
          <div className="flex items-center gap-2 text-xs font-mono text-fg-muted mb-2">
            <Building2 className="w-4 h-4 text-electric-blue" />
            <span>STREET CANYON H/W</span>
          </div>
          <div className="text-2xl font-bold font-mono text-fg-primary">1.8 : 1</div>
          <div className="text-[10px] text-fg-muted mt-1">High longwave thermal radiation trapping</div>
        </div>

        <div className="bg-surface-1 border border-border-subtle rounded-[10px] p-4 shadow-level1">
          <div className="flex items-center gap-2 text-xs font-mono text-fg-muted mb-2">
            <Sun className="w-4 h-4 text-risk-heat" />
            <span>SKY VIEW FACTOR (SVF)</span>
          </div>
          <div className="text-2xl font-bold font-mono text-fg-primary">0.68</div>
          <div className="text-[10px] text-fg-muted mt-1">68% unobstructed solar exposure on sidewalks</div>
        </div>

        <div className="bg-surface-1 border border-border-subtle rounded-[10px] p-4 shadow-level1">
          <div className="flex items-center gap-2 text-xs font-mono text-fg-muted mb-2">
            <TreePine className="w-4 h-4 text-teal-accent" />
            <span>TREE CANOPY DEFICIT</span>
          </div>
          <div className="text-2xl font-bold font-mono text-teal-accent">
            -{(30 - district.currentCanopyCover).toFixed(1)}%
          </div>
          <div className="text-[10px] text-fg-muted mt-1">Current: {district.currentCanopyCover}% (Target 30%)</div>
        </div>

        <div className="bg-surface-1 border border-border-subtle rounded-[10px] p-4 shadow-level1">
          <div className="flex items-center gap-2 text-xs font-mono text-fg-muted mb-2">
            <Compass className="w-4 h-4 text-purple-400" />
            <span>ASPHALT IMPERVIOUS</span>
          </div>
          <div className="text-2xl font-bold font-mono text-risk-heat">
            {district.currentImperviousCover}%
          </div>
          <div className="text-[10px] text-fg-muted mt-1">Low-albedo surface solar absorption</div>
        </div>
      </div>
    </div>
  );
};
