import React, { useState, useMemo } from "react";
import { District, InterventionConfig } from "@/types";
import { runSurrogateModel } from "@/lib/ml/surrogateModel";
import { HeatMapCanvas } from "../map/HeatMapCanvas";
import { ProvenanceTag } from "../ui/ProvenanceTag";
import {
  Sliders,
  Sparkles,
  TreePine,
  Layers,
  Sun,
  Home,
  DollarSign,
  Users,
  ShieldCheck,
  ArrowRight,
  RotateCcw,
  TrendingDown,
} from "lucide-react";

interface SimulateViewProps {
  district: District;
  onNavigateToOptimize: (initialConfig?: InterventionConfig) => void;
  onDistrictChange?: (newDistrict: District) => void;
}

export const SimulateView: React.FC<SimulateViewProps> = ({
  district,
  onNavigateToOptimize,
  onDistrictChange,
}) => {
  // Intervention slider states
  const [config, setConfig] = useState<InterventionConfig>({
    treeCanopyIncrease: 18,
    coolPavementCoverage: 12,
    greenCorridorCount: 2,
    shadeStructuresPercent: 15,
    coolRoofsCoverage: 20,
  });

  // Calculate live surrogate ML impact
  const simulation = useMemo(() => {
    return runSurrogateModel(district, config);
  }, [district, config]);

  const handleReset = () => {
    setConfig({
      treeCanopyIncrease: 18,
      coolPavementCoverage: 12,
      greenCorridorCount: 2,
      shadeStructuresPercent: 15,
      coolRoofsCoverage: 20,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-xl font-bold text-fg-primary">Design Future — Interactive Intervention Sandbox</h1>
            <ProvenanceTag type="MODELLED" size="sm" />
          </div>
          <p className="text-xs text-fg-muted font-mono">
            Surrogate ML Microclimate Simulation & Live Before/After Thermal Transition
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleReset}
            className="flex items-center gap-1.5 bg-surface-2 hover:bg-surface-3 border border-border-subtle text-fg-secondary px-3 py-1.5 rounded-[8px] text-xs font-medium transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Sliders</span>
          </button>

          <button
            onClick={() => onNavigateToOptimize(config)}
            className="flex items-center gap-2 bg-teal-accent hover:bg-teal-hover text-canvas px-4 py-2 rounded-[8px] text-xs font-semibold transition-all shadow-tealGlow"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Optimize With AI</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Simulation Sandbox Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Before / After Split Map Canvas (7 cols) */}
        <div className="lg:col-span-7 bg-surface-1 border border-border-subtle rounded-[14px] p-4 shadow-level2 space-y-3">
          <div className="flex items-center justify-between text-xs font-mono text-fg-muted">
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-teal-accent animate-pulse" />
              DRAGGABLE SPLIT COMPARISON
            </span>
            <span className="text-teal-accent">
              Modeled Cooling: -{simulation.modeledCoolingPeak}°C Peak
            </span>
          </div>

          <div className="h-[460px] w-full">
            <HeatMapCanvas
              district={district}
              onDistrictChange={onDistrictChange}
              modifiedGrid={simulation.modifiedGrid}
              showBeforeAfterSplit={true}
              showTreeCandidates={true}
              showCorridors={config.greenCorridorCount > 0}
            />
          </div>
        </div>

        {/* Right: Intervention Sliders & Cost Envelope (5 cols) */}
        <div className="lg:col-span-5 bg-surface-1 border border-border-subtle rounded-[14px] p-5 shadow-level2 space-y-5">
          <div className="flex items-center justify-between pb-2 border-b border-border-subtle">
            <h3 className="text-xs font-mono uppercase text-fg-muted tracking-wider">
              Urban Intervention Levers
            </h3>
            <span className="text-xs font-mono text-teal-accent font-semibold">
              Total: ${(simulation.costs.totalCost / 1000).toFixed(0)}k
            </span>
          </div>

          {/* 1. Tree Canopy Slider */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-fg-primary flex items-center gap-1.5">
                <TreePine className="w-3.5 h-3.5 text-teal-accent" />
                Tree Canopy Expansion
              </span>
              <span className="font-mono text-teal-accent font-bold">+{config.treeCanopyIncrease}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={35}
              step={1}
              value={config.treeCanopyIncrease}
              onChange={(e) => setConfig({ ...config, treeCanopyIncrease: parseInt(e.target.value) })}
              className="w-full accent-teal-accent cursor-pointer"
            />
            <div className="flex justify-between text-[10px] font-mono text-fg-muted">
              <span>Cost: ${(simulation.costs.treesCost / 1000).toFixed(0)}k</span>
              <span>Evapotranspirative shade</span>
            </div>
          </div>

          {/* 2. Cool Pavement Slider */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-fg-primary flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-electric-blue" />
                Cool / High-Albedo Pavement
              </span>
              <span className="font-mono text-electric-blue font-bold">+{config.coolPavementCoverage}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={30}
              step={1}
              value={config.coolPavementCoverage}
              onChange={(e) => setConfig({ ...config, coolPavementCoverage: parseInt(e.target.value) })}
              className="w-full accent-electric-blue cursor-pointer"
            />
            <div className="flex justify-between text-[10px] font-mono text-fg-muted">
              <span>Cost: ${(simulation.costs.pavementCost / 1000).toFixed(0)}k</span>
              <span>SRI &gt; 0.40 reflective seal</span>
            </div>
          </div>

          {/* 3. Green Corridors */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-fg-primary flex items-center gap-1.5">
                <TrendingDown className="w-3.5 h-3.5 text-risk-low" />
                Shaded Green Corridors
              </span>
              <span className="font-mono text-risk-low font-bold">{config.greenCorridorCount} routes</span>
            </div>
            <input
              type="range"
              min={0}
              max={4}
              step={1}
              value={config.greenCorridorCount}
              onChange={(e) => setConfig({ ...config, greenCorridorCount: parseInt(e.target.value) })}
              className="w-full accent-risk-low cursor-pointer"
            />
            <div className="flex justify-between text-[10px] font-mono text-fg-muted">
              <span>Cost: ${(simulation.costs.corridorsCost / 1000).toFixed(0)}k</span>
              <span>Linear parklet & bioswale spine</span>
            </div>
          </div>

          {/* 4. Shade Structures */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-fg-primary flex items-center gap-1.5">
                <Sun className="w-3.5 h-3.5 text-risk-medium" />
                Tensile Public Shade Sails
              </span>
              <span className="font-mono text-risk-medium font-bold">+{config.shadeStructuresPercent}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={25}
              step={1}
              value={config.shadeStructuresPercent}
              onChange={(e) => setConfig({ ...config, shadeStructuresPercent: parseInt(e.target.value) })}
              className="w-full accent-risk-medium cursor-pointer"
            />
            <div className="flex justify-between text-[10px] font-mono text-fg-muted">
              <span>Cost: ${(simulation.costs.shadeCost / 1000).toFixed(0)}k</span>
              <span>Transit stops & pedestrian plazas</span>
            </div>
          </div>

          {/* 5. Cool Roofs */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-fg-primary flex items-center gap-1.5">
                <Home className="w-3.5 h-3.5 text-purple-400" />
                Cool Roof Retrofit Rebates
              </span>
              <span className="font-mono text-purple-400 font-bold">+{config.coolRoofsCoverage}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={40}
              step={1}
              value={config.coolRoofsCoverage}
              onChange={(e) => setConfig({ ...config, coolRoofsCoverage: parseInt(e.target.value) })}
              className="w-full accent-purple-400 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] font-mono text-fg-muted">
              <span>Cost: ${(simulation.costs.coolRoofsCost / 1000).toFixed(0)}k</span>
              <span>Commercial & public roofs</span>
            </div>
          </div>
        </div>
      </div>

      {/* Modeled Impact Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-surface-1 border border-border-subtle rounded-[10px] p-4 shadow-level1">
          <div className="text-xs font-mono text-fg-muted mb-1">MODELED PEAK COOLING</div>
          <div className="text-3xl font-bold font-mono text-teal-accent">
            -{simulation.modeledCoolingPeak}°C
          </div>
          <div className="text-[10px] font-mono text-fg-muted mt-1">
            New Peak: {simulation.newPeakTemp}°C (95% CI: ±0.3°C)
          </div>
        </div>

        <div className="bg-surface-1 border border-border-subtle rounded-[10px] p-4 shadow-level1">
          <div className="text-xs font-mono text-fg-muted mb-1">HEAT RISK REDUCTION</div>
          <div className="text-3xl font-bold font-mono text-electric-blue">
            -{simulation.heatRiskReductionPercent}%
          </div>
          <div className="text-[10px] font-mono text-fg-muted mt-1">
            Score drops from {district.currentHeatRisk} → {simulation.newHeatRiskScore} / 100
          </div>
        </div>

        <div className="bg-surface-1 border border-border-subtle rounded-[10px] p-4 shadow-level1">
          <div className="text-xs font-mono text-fg-muted mb-1">POPULATION PROTECTED</div>
          <div className="text-3xl font-bold font-mono text-fg-primary">
            {simulation.populationProtected.toLocaleString()}
          </div>
          <div className="text-[10px] font-mono text-fg-muted mt-1">
            Incl. {simulation.vulnerablePopulationProtected.toLocaleString()} vulnerable residents
          </div>
        </div>

        <div className="bg-surface-1 border border-border-subtle rounded-[10px] p-4 shadow-level1">
          <div className="text-xs font-mono text-fg-muted mb-1">MODEL CONFIDENCE</div>
          <div className="flex items-center gap-2">
            <span className="text-3xl font-bold font-mono text-risk-low">{simulation.confidenceScore}%</span>
            <ProvenanceTag type="HIGH_CONFIDENCE" size="sm" />
          </div>
          <div className="text-[10px] font-mono text-fg-muted mt-1">
            Data Quality: {simulation.dataQuality}
          </div>
        </div>
      </div>
    </div>
  );
};
