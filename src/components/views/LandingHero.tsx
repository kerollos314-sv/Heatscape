import React from "react";
import { District } from "@/types";
import { DISTRICTS } from "@/lib/data/districts";
import { Flame, ArrowRight, ShieldCheck, Sparkles, Activity, Layers, Sliders, ChevronRight } from "lucide-react";
import { ProvenanceTag } from "../ui/ProvenanceTag";

interface LandingHeroProps {
  onStartAnalysis: (district: District) => void;
  onExploreDemo: () => void;
}

export const LandingHero: React.FC<LandingHeroProps> = ({ onStartAnalysis, onExploreDemo }) => {
  return (
    <div className="flex-1 flex flex-col justify-between p-6 lg:p-10 max-w-7xl mx-auto w-full">
      {/* Hero Header */}
      <div className="space-y-6 max-w-3xl">
        <div className="flex items-center gap-3">
          <ProvenanceTag type="FORTYGUARD" size="md" />
          <ProvenanceTag type="HIGH_CONFIDENCE" size="md" />
        </div>

        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-fg-primary leading-[1.15]">
          From Heat Intelligence <br />
          <span className="bg-gradient-to-r from-teal-accent via-electric-blue to-risk-heat bg-clip-text text-transparent">
            to Urban Heat Action.
          </span>
        </h1>

        <p className="text-fg-secondary text-base sm:text-lg leading-relaxed max-w-2xl">
          FortyGuard tells cities where heat is. HeatScape tells them what to change.
          An AI-powered urban microclimate decision engine that simulates, optimizes, and generates explainable capital intervention plans under budget and equity constraints.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-4 pt-2">
          <button
            onClick={() => onStartAnalysis(DISTRICTS[0])}
            className="flex items-center gap-2.5 bg-teal-accent hover:bg-teal-hover text-canvas px-6 py-3.5 rounded-[10px] text-sm font-semibold transition-all shadow-tealGlow hover:scale-105"
          >
            <span>Analyze District</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            onClick={onExploreDemo}
            className="flex items-center gap-2 bg-surface-2 hover:bg-surface-3 border border-border-subtle hover:border-border-bright text-fg-primary px-6 py-3.5 rounded-[10px] text-sm font-medium transition-all"
          >
            <Sparkles className="w-4 h-4 text-electric-blue" />
            <span>Explore Demo (Phoenix Core)</span>
          </button>
        </div>
      </div>

      {/* 6-Step Loop Roadmap Bar */}
      <div className="my-10 bg-surface-1 border border-border-subtle rounded-[16px] p-6 shadow-level2">
        <div className="text-xs font-mono uppercase text-fg-muted tracking-wider mb-4">
          The Scientific Decision Loop:
        </div>
        <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
          {[
            { num: "01", step: "MEASURE", desc: "FortyGuard 30m thermal telemetry" },
            { num: "02", step: "EXPLAIN", desc: "SHAP driver attribution & canyon H/W" },
            { num: "03", step: "SIMULATE", desc: "Surrogate ML counterfactuals" },
            { num: "04", step: "OPTIMIZE", desc: "Multi-objective Pareto frontiers" },
            { num: "05", step: "ACT", desc: "Smart tree & corridor placement" },
            { num: "06", step: "VERIFY", desc: "Closed-loop satellite monitoring" },
          ].map((item, idx) => (
            <div key={item.num} className="bg-surface-2 p-3 rounded-[10px] border border-border-subtle/70">
              <div className="flex items-center justify-between text-[11px] font-mono mb-1">
                <span className="text-teal-accent font-bold">{item.num}</span>
                <span className="text-fg-muted">{item.step}</span>
              </div>
              <p className="text-[11px] text-fg-secondary leading-snug">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Urban Heat Hotspot Presets */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="text-xs font-mono uppercase text-fg-muted tracking-wider">
            Select Active Metropolitan Case Study:
          </div>
          <span className="text-xs text-fg-muted font-mono">5 High-Priority US Districts</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {DISTRICTS.map((district) => (
            <button
              key={district.id}
              onClick={() => onStartAnalysis(district)}
              className="group text-left bg-surface-1 hover:bg-surface-2 border border-border-subtle hover:border-teal-accent/50 p-4 rounded-[12px] transition-all shadow-level1 hover:shadow-tealGlow flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-mono text-fg-muted">{district.city}, {district.state}</span>
                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                      district.riskLevel === "EXTREME"
                        ? "bg-risk-extreme/20 text-risk-extreme border border-risk-extreme/40"
                        : "bg-risk-high/20 text-risk-high border border-risk-high/40"
                    }`}
                  >
                    {district.riskLevel} RISK
                  </span>
                </div>
                <h3 className="font-semibold text-fg-primary text-sm group-hover:text-teal-accent transition-colors">
                  {district.name}
                </h3>
              </div>

              <div className="mt-4 pt-3 border-t border-border-subtle/80 flex items-center justify-between font-mono text-xs">
                <div>
                  <span className="text-fg-muted text-[10px] block">PEAK THERMAL</span>
                  <span className="text-risk-heat font-bold">{district.baselinePeakTemp}°C</span>
                </div>
                <div>
                  <span className="text-fg-muted text-[10px] block">CANOPY</span>
                  <span className="text-fg-primary">{district.currentCanopyCover}%</span>
                </div>
                <div>
                  <span className="text-fg-muted text-[10px] block">VULNERABLE POP</span>
                  <span className="text-fg-secondary">{(district.vulnerablePopulation / 1000).toFixed(1)}k</span>
                </div>
                <ChevronRight className="w-4 h-4 text-fg-muted group-hover:text-teal-accent group-hover:translate-x-1 transition-transform" />
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
