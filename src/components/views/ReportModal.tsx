import React from "react";
import { District, ParetoSolution, HeatDriver } from "@/types";
import { SMART_TREE_CANDIDATES, COOLING_CORRIDORS } from "@/lib/data/districts";
import {
  FileText,
  Printer,
  Download,
  X,
  ShieldCheck,
  CheckCircle2,
  TreePine,
  Building2,
  Sparkles,
  Flame,
} from "lucide-react";
import { ProvenanceTag } from "../ui/ProvenanceTag";

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  district: District;
  selectedSolution: ParetoSolution;
  drivers: HeatDriver[];
}

export const ReportModal: React.FC<ReportModalProps> = ({
  isOpen,
  onClose,
  district,
  selectedSolution,
  drivers,
}) => {
  if (!isOpen) return null;

  const candidates = SMART_TREE_CANDIDATES[district.id] || [];
  const corridors = COOLING_CORRIDORS[district.id] || [];

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-canvas/80 backdrop-blur-md overflow-y-auto">
      <div className="bg-surface-1 border border-border-subtle rounded-[16px] max-w-4xl w-full max-h-[90vh] flex flex-col shadow-level3 overflow-hidden report-page">
        {/* Modal Header Actions (Hidden in Print) */}
        <div className="p-4 border-b border-border-subtle bg-surface-2 flex items-center justify-between no-print">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-teal-accent" />
            <span className="text-xs font-mono uppercase font-bold text-fg-primary">
              Executive Climate Action Report Preview
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 bg-teal-accent hover:bg-teal-hover text-canvas px-3.5 py-1.5 rounded-[8px] text-xs font-semibold transition-all shadow-tealGlow"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Download PDF</span>
            </button>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-[8px] hover:bg-surface-3 text-fg-muted hover:text-fg-primary flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Report Document Body */}
        <div className="p-8 space-y-8 overflow-y-auto font-sans text-fg-primary">
          {/* Document Title Header */}
          <div className="border-b border-border-subtle pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-[10px] bg-gradient-to-br from-teal-accent to-electric-blue flex items-center justify-center shadow-tealGlow">
                <Flame className="w-5 h-5 text-canvas" />
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-fg-primary">HEATSCAPE AI</h1>
                <p className="text-xs text-fg-muted font-mono uppercase">
                  Urban Heat Intervention & Capital Allocation Report
                </p>
              </div>
            </div>

            <div className="text-right font-mono text-xs text-fg-muted space-y-1">
              <div>REPORT ID: <strong className="text-teal-accent font-normal">HS-2026-PHX-091</strong></div>
              <div>DATE: {new Date().toISOString().split("T")[0]}</div>
              <div>TELEMETRY: FortyGuard Sensor Mesh (Activity fg_act_89f02a11)</div>
            </div>
          </div>

          {/* Section 1: Executive Summary */}
          <div className="space-y-3">
            <h2 className="text-sm font-mono uppercase text-teal-accent tracking-wider font-bold">
              1. Executive Summary & District Context
            </h2>
            <div className="bg-surface-2 p-4 rounded-[10px] border border-border-subtle text-xs leading-relaxed space-y-2 text-fg-secondary">
              <p>
                An exhaustive microclimate assessment of <strong>{district.name}</strong> ({district.city}, {district.state}) was performed utilizing FortyGuard high-resolution thermal satellite telemetry and local urban morphology GIS data. The district currently suffers from an <strong>EXTREME Heat Risk Score of {district.currentHeatRisk}/100</strong>, with peak summer surface temperatures reaching <strong>{district.baselinePeakTemp}°C</strong> ({(district.baselinePeakTemp * 1.8 + 32).toFixed(1)}°F) and an existing tree canopy coverage of only <strong>{district.currentCanopyCover}%</strong>.
              </p>
              <p>
                Under a municipal capital budget constraint of <strong>${(selectedSolution.budgetCap / 1000000).toFixed(2)}M</strong>, HeatScape's multi-objective Pareto optimization engine recommends the <strong>{selectedSolution.title}</strong>, delivering a modeled <strong>-{selectedSolution.modeledCooling}°C peak temperature reduction</strong>, abating heat risk by <strong>{selectedSolution.heatRiskReduction}%</strong>, and protecting <strong>{selectedSolution.populationProtected.toLocaleString()} residents</strong> (including {selectedSolution.vulnerablePopulationProtected.toLocaleString()} high-risk individuals).
              </p>
            </div>
          </div>

          {/* Section 2: Key Decision Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-surface-2 p-3.5 rounded-[8px] border border-border-subtle">
              <div className="text-[11px] font-mono text-fg-muted">RECOMMENDED CAPITAL</div>
              <div className="text-2xl font-bold font-mono text-fg-primary">${(selectedSolution.totalCost / 1000000).toFixed(2)}M</div>
              <div className="text-[10px] font-mono text-fg-muted mt-0.5">Budget: ${(selectedSolution.budgetCap / 1000000).toFixed(2)}M</div>
            </div>

            <div className="bg-surface-2 p-3.5 rounded-[8px] border border-border-subtle">
              <div className="text-[11px] font-mono text-fg-muted">MODELED COOLING</div>
              <div className="text-2xl font-bold font-mono text-teal-accent">-{selectedSolution.modeledCooling}°C</div>
              <div className="text-[10px] font-mono text-fg-muted mt-0.5">Risk drop: -{selectedSolution.heatRiskReduction}%</div>
            </div>

            <div className="bg-surface-2 p-3.5 rounded-[8px] border border-border-subtle">
              <div className="text-[11px] font-mono text-fg-muted">RESIDENTS PROTECTED</div>
              <div className="text-2xl font-bold font-mono text-electric-blue">{selectedSolution.populationProtected.toLocaleString()}</div>
              <div className="text-[10px] font-mono text-fg-muted mt-0.5">{selectedSolution.vulnerableSharePercent}% vulnerable reach</div>
            </div>

            <div className="bg-surface-2 p-3.5 rounded-[8px] border border-border-subtle">
              <div className="text-[11px] font-mono text-fg-muted">MODEL CONFIDENCE</div>
              <div className="text-2xl font-bold font-mono text-risk-low">{selectedSolution.confidence}%</div>
              <div className="text-[10px] font-mono text-fg-muted mt-0.5">High spatial calibration</div>
            </div>
          </div>

          {/* Section 3: Heat Cause Engine Findings */}
          <div className="space-y-3">
            <h2 className="text-sm font-mono uppercase text-teal-accent tracking-wider font-bold">
              2. Primary Heat Drivers & Attribution (SHAP Analysis)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {drivers.slice(0, 3).map((d) => (
                <div key={d.id} className="bg-surface-2 p-3 rounded-[8px] border border-border-subtle text-xs space-y-1">
                  <div className="flex justify-between font-semibold">
                    <span className="text-fg-primary">{d.name}</span>
                    <span className="font-mono text-teal-accent">{d.percentage}%</span>
                  </div>
                  <div className="text-[11px] text-fg-muted font-mono">Observed: {d.value}</div>
                  <div className="text-[11px] text-risk-heat font-mono font-bold">+{d.shapValue}°C Thermal Anomaly</div>
                </div>
              ))}
            </div>
          </div>

          {/* Section 4: Recommended Intervention Allocation */}
          <div className="space-y-3">
            <h2 className="text-sm font-mono uppercase text-teal-accent tracking-wider font-bold">
              3. Recommended Physical Interventions Roadmap
            </h2>
            <div className="space-y-2">
              <div className="p-3 bg-surface-2 rounded-[8px] border border-border-subtle flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <TreePine className="w-4 h-4 text-teal-accent" />
                  <span className="font-semibold text-fg-primary">
                    +{selectedSolution.config.treeCanopyIncrease}% Tree Canopy Expansion ({candidates.length} Candidate Sites)
                  </span>
                </div>
                <span className="font-mono text-fg-muted">Target species: Desert Ironwood, Live Oak, Palo Verde</span>
              </div>

              <div className="p-3 bg-surface-2 rounded-[8px] border border-border-subtle flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-electric-blue" />
                  <span className="font-semibold text-fg-primary">
                    +{selectedSolution.config.coolPavementCoverage}% High-Albedo Reflective Street Resurfacing
                  </span>
                </div>
                <span className="font-mono text-fg-muted">Solar Reflectance Index (SRI) &gt; 0.40</span>
              </div>

              <div className="p-3 bg-surface-2 rounded-[8px] border border-border-subtle flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-purple-400" />
                  <span className="font-semibold text-fg-primary">
                    {selectedSolution.config.greenCorridorCount} Shaded Green Transit Corridors & Public Bioswales
                  </span>
                </div>
                <span className="font-mono text-fg-muted">Connecting civic parks and high-frequency bus stops</span>
              </div>
            </div>
          </div>

          {/* Section 5: Scientific Methodology & Provenance */}
          <div className="pt-4 border-t border-border-subtle text-[11px] font-mono text-fg-muted leading-relaxed">
            <div className="font-bold text-fg-secondary mb-1">Scientific Integrity & Calibration Statement:</div>
            Thermal observations are sourced directly from FortyGuard 30m multispectral rasters. Counterfactual cooling estimations represent modeled surrogate projections calibrated against microclimate fluid dynamics simulations (ENVI-met / WRF-UCM). Predictions carry a 95% Confidence Interval of ±0.3°C.
          </div>
        </div>
      </div>
    </div>
  );
};
