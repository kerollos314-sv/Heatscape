import React, { useState } from "react";
import { District, ParetoSolution, SmartTreeCandidate, CoolingCorridor } from "@/types";
import { SMART_TREE_CANDIDATES, COOLING_CORRIDORS } from "@/lib/data/districts";
import { HeatMapCanvas } from "../map/HeatMapCanvas";
import { ProvenanceTag } from "../ui/ProvenanceTag";
import {
  MapPin,
  TreePine,
  Layers,
  Sparkles,
  DollarSign,
  Users,
  ShieldCheck,
  CheckCircle2,
  HelpCircle,
  FileText,
  TrendingDown,
  Navigation,
} from "lucide-react";

interface ActViewProps {
  district: District;
  selectedSolution: ParetoSolution;
  onOpenReport: () => void;
  onDistrictChange?: (newDistrict: District) => void;
}

export const ActView: React.FC<ActViewProps> = ({
  district,
  selectedSolution,
  onOpenReport,
  onDistrictChange,
}) => {
  const [selectedCandidate, setSelectedCandidate] = useState<SmartTreeCandidate | null>(null);

  const candidates = SMART_TREE_CANDIDATES[district.id] || [];
  const corridors = COOLING_CORRIDORS[district.id] || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-xl font-bold text-fg-primary">Action Plan & Smart Tree Placement</h1>
            <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-teal-accent/20 text-teal-accent border border-teal-accent/40">
              {selectedSolution.badge}
            </span>
            <ProvenanceTag type="HIGH_CONFIDENCE" size="sm" />
          </div>
          <p className="text-xs text-fg-muted font-mono">
            Spatial Deployment Blueprint • Candidate Planting Micro-Zones • Cooling Corridors
          </p>
        </div>

        <button
          onClick={onOpenReport}
          className="flex items-center gap-2 bg-teal-accent hover:bg-teal-hover text-canvas px-4 py-2 rounded-[8px] text-xs font-semibold transition-all shadow-tealGlow self-start sm:self-auto"
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Generate Climate Action Report</span>
        </button>
      </div>

      {/* Hero Plan Metric Highlights */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-surface-1 border border-border-subtle rounded-[10px] p-4 shadow-level1">
          <div className="text-xs font-mono text-fg-muted mb-1">RECOMMENDED INVESTMENT</div>
          <div className="text-2xl sm:text-3xl font-bold font-mono text-fg-primary">
            ${(selectedSolution.totalCost / 1000000).toFixed(2)}M
          </div>
          <div className="text-[10px] font-mono text-fg-muted mt-1">
            Budget Envelope: ${(selectedSolution.budgetCap / 1000000).toFixed(2)}M
          </div>
        </div>

        <div className="bg-surface-1 border border-border-subtle rounded-[10px] p-4 shadow-level1">
          <div className="text-xs font-mono text-fg-muted mb-1">MODELED COOLING</div>
          <div className="text-2xl sm:text-3xl font-bold font-mono text-teal-accent">
            -{selectedSolution.modeledCooling}°C
          </div>
          <div className="text-[10px] font-mono text-fg-muted mt-1">
            Heat Risk drops by -{selectedSolution.heatRiskReduction}%
          </div>
        </div>

        <div className="bg-surface-1 border border-border-subtle rounded-[10px] p-4 shadow-level1">
          <div className="text-xs font-mono text-fg-muted mb-1">POPULATION BENEFITED</div>
          <div className="text-2xl sm:text-3xl font-bold font-mono text-electric-blue">
            {selectedSolution.populationProtected.toLocaleString()}
          </div>
          <div className="text-[10px] font-mono text-fg-muted mt-1">
            Incl. {selectedSolution.vulnerablePopulationProtected.toLocaleString()} vulnerable residents
          </div>
        </div>

        <div className="bg-surface-1 border border-border-subtle rounded-[10px] p-4 shadow-level1">
          <div className="text-xs font-mono text-fg-muted mb-1">CAPITAL EFFICIENCY</div>
          <div className="text-2xl sm:text-3xl font-bold font-mono text-risk-low">
            ${selectedSolution.costPerPerson}
          </div>
          <div className="text-[10px] font-mono text-fg-muted mt-1">
            Per resident protected (${selectedSolution.impactPerMillion}% / $1M)
          </div>
        </div>
      </div>

      {/* Main Spatial Blueprint Map (Left) & Inspector (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Spatial Map Canvas (7 cols) */}
        <div className="lg:col-span-7 bg-surface-1 border border-border-subtle rounded-[14px] p-4 shadow-level2 space-y-3">
          <div className="flex items-center justify-between text-xs font-mono text-fg-muted">
            <span className="flex items-center gap-1.5 text-teal-accent font-semibold">
              <MapPin className="w-3.5 h-3.5" />
              INTERACTIVE INTERVENTION BLUEPRINT
            </span>
            <span>Click green tree pins to inspect candidate sites</span>
          </div>

          <div className="h-[460px] w-full">
            <HeatMapCanvas
              district={district}
              onDistrictChange={onDistrictChange}
              showTreeCandidates={true}
              showCorridors={true}
              selectedCandidateId={selectedCandidate?.id}
              onSelectCandidate={(cand) => setSelectedCandidate(cand)}
            />
          </div>
        </div>

        {/* Right: Candidate Roster & Selected Inspector (5 cols) */}
        <div className="lg:col-span-5 bg-surface-1 border border-border-subtle rounded-[14px] p-5 shadow-level2 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-mono uppercase text-fg-muted tracking-wider">
                Smart Tree Placement Roster
              </h3>
              <span className="text-[11px] font-mono text-teal-accent font-semibold">
                {candidates.length} Candidate Sites
              </span>
            </div>

            <div className="space-y-2.5 max-h-[260px] overflow-y-auto pr-1">
              {candidates.map((cand) => {
                const isSelected = selectedCandidate?.id === cand.id;
                return (
                  <div
                    key={cand.id}
                    onClick={() => setSelectedCandidate(cand)}
                    className={`p-3 rounded-[10px] border cursor-pointer transition-all ${
                      isSelected
                        ? "bg-surface-2 border-teal-accent shadow-tealGlow"
                        : "bg-surface-2/60 hover:bg-surface-2 border-border-subtle"
                    }`}
                  >
                    <div className="flex justify-between items-start mb-1">
                      <div>
                        <div className="font-semibold text-xs text-fg-primary flex items-center gap-1.5">
                          <TreePine className="w-3.5 h-3.5 text-teal-accent" />
                          {cand.recommendedSpecies}
                        </div>
                        <div className="text-[10px] text-fg-muted font-mono">{cand.surfaceType}</div>
                      </div>
                      <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-risk-low/20 text-risk-low border border-risk-low/30">
                        Score {cand.priorityScore}
                      </span>
                    </div>

                    <div className="flex justify-between text-[10px] font-mono text-fg-secondary mt-2 pt-1.5 border-t border-border-subtle/60">
                      <span>Cost: ${cand.estimatedCost.toLocaleString()}</span>
                      <span>Pop: {cand.nearbyPopulation.toLocaleString()} nearby</span>
                      <span className="text-teal-accent">{cand.coolingPotential}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Explainable AI Decision Reasoning */}
          <div className="p-4 rounded-[10px] bg-surface-2 border border-border-subtle text-xs space-y-2">
            <div className="flex items-center gap-1.5 font-semibold text-fg-primary">
              <HelpCircle className="w-3.5 h-3.5 text-teal-accent" />
              Why did HeatScape select this plan?
            </div>
            <ul className="space-y-1.5 text-[11px] text-fg-secondary">
              {selectedSolution.rationalePoints.map((point, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <CheckCircle2 className="w-3 h-3 text-teal-accent shrink-0 mt-0.5" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
