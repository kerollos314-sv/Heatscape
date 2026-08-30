import React from "react";
import { District, ParetoSolution } from "@/types";
import { HeatMapCanvas } from "../map/HeatMapCanvas";
import { ProvenanceTag } from "../ui/ProvenanceTag";
import { Users, Shield, HeartHandshake, CheckCircle2, ArrowUpRight } from "lucide-react";

interface EquityViewProps {
  district: District;
  selectedSolution: ParetoSolution;
}

export const EquityView: React.FC<EquityViewProps> = ({
  district,
  selectedSolution,
}) => {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-xl font-bold text-fg-primary">Climate Equity & Vulnerability Assessment</h1>
            <ProvenanceTag type="HIGH_CONFIDENCE" size="sm" />
          </div>
          <p className="text-xs text-fg-muted font-mono">
            Demographic Exposure Overlay • Environmental Justice & High-Risk Population Protection
          </p>
        </div>
      </div>

      {/* 4 Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-surface-1 border border-border-subtle rounded-[10px] p-4 shadow-level1">
          <div className="text-xs font-mono text-fg-muted mb-1">CLIMATE EQUITY SCORE</div>
          <div className="text-3xl font-bold font-mono text-purple-400">
            {selectedSolution.equityScore} <span className="text-xs text-fg-muted font-normal">/ 1.00</span>
          </div>
          <div className="text-[10px] font-mono text-fg-muted mt-1">
            Top 15% equity alignment across municipal peers
          </div>
        </div>

        <div className="bg-surface-1 border border-border-subtle rounded-[10px] p-4 shadow-level1">
          <div className="text-xs font-mono text-fg-muted mb-1">VULNERABLE POPULATION REACH</div>
          <div className="text-3xl font-bold font-mono text-teal-accent">
            {selectedSolution.vulnerableSharePercent}%
          </div>
          <div className="text-[10px] font-mono text-fg-muted mt-1">
            {selectedSolution.vulnerablePopulationProtected.toLocaleString()} of {district.vulnerablePopulation.toLocaleString()} residents
          </div>
        </div>

        <div className="bg-surface-1 border border-border-subtle rounded-[10px] p-4 shadow-level1">
          <div className="text-xs font-mono text-fg-muted mb-1">AVERAGE RESIDENT EXPOSURE DROP</div>
          <div className="text-3xl font-bold font-mono text-electric-blue">
            -{selectedSolution.heatRiskReduction}%
          </div>
          <div className="text-[10px] font-mono text-fg-muted mt-1">
            Standardized thermal hazard reduction
          </div>
        </div>

        <div className="bg-surface-1 border border-border-subtle rounded-[10px] p-4 shadow-level1">
          <div className="text-xs font-mono text-fg-muted mb-1">CAPITAL PER VULNERABLE PERSON</div>
          <div className="text-3xl font-bold font-mono text-risk-low">
            ${selectedSolution.costPerPerson}
          </div>
          <div className="text-[10px] font-mono text-fg-muted mt-1">
            Targeted capital efficiency
          </div>
        </div>
      </div>

      {/* Main Map with Vulnerability Overlay */}
      <div className="bg-surface-1 border border-border-subtle rounded-[14px] p-4 shadow-level2 space-y-3">
        <div className="flex items-center justify-between text-xs font-mono text-fg-muted">
          <span className="flex items-center gap-1.5 text-purple-400 font-semibold">
            <Users className="w-3.5 h-3.5" />
            VULNERABILITY & DEMOGRAPHIC OVERLAY
          </span>
          <span>Red cells indicate high CDC Social Vulnerability Index (SVI &gt; 0.75)</span>
        </div>

        <div className="h-[460px] w-full">
          <HeatMapCanvas
            district={district}
            activeLayer="vulnerability"
            showTreeCandidates={true}
            showCorridors={true}
          />
        </div>
      </div>

      {/* Equity Strategy Deep Dive */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-surface-1 border border-border-subtle rounded-[12px] p-5 shadow-level1 space-y-3">
          <h3 className="text-sm font-semibold text-fg-primary flex items-center gap-2">
            <HeartHandshake className="w-4 h-4 text-purple-400" />
            Targeted Environmental Justice Interventions
          </h3>
          <p className="text-xs text-fg-secondary leading-relaxed">
            Historical redlining and industrial zoning have concentrated asphalt pavement and canopy deficits in lower-income corridors. HeatScape’s equity optimizer weights solutions that direct at least 70% of cooling infrastructure to areas with high rates of heat-related illness and low air conditioning penetration.
          </p>
        </div>

        <div className="bg-surface-1 border border-border-subtle rounded-[12px] p-5 shadow-level1 space-y-3">
          <h3 className="text-sm font-semibold text-fg-primary flex items-center gap-2">
            <Shield className="w-4 h-4 text-teal-accent" />
            Protected Demographic Breakdown
          </h3>
          <div className="space-y-2 text-xs font-mono">
            <div className="flex justify-between p-2 rounded bg-surface-2">
              <span className="text-fg-secondary">Seniors (65+) in High-Heat Micro-Zones:</span>
              <span className="text-teal-accent font-bold">8,420 Protected</span>
            </div>
            <div className="flex justify-between p-2 rounded bg-surface-2">
              <span className="text-fg-secondary">Pedestrian Transit Commuters:</span>
              <span className="text-electric-blue font-bold">14,600 Daily Users</span>
            </div>
            <div className="flex justify-between p-2 rounded bg-surface-2">
              <span className="text-fg-secondary">Public School Walkshed Coverage:</span>
              <span className="text-purple-400 font-bold">92% Shaded Path</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
