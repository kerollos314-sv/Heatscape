import React, { useState, useMemo } from "react";
import { District, ParetoSolution } from "@/types";
import { runParetoOptimization } from "@/lib/ml/paretoOptimizer";
import { ProvenanceTag } from "../ui/ProvenanceTag";
import {
  Sparkles,
  DollarSign,
  Shield,
  TrendingDown,
  Users,
  CheckCircle2,
  ArrowRight,
  Sliders,
  Layers,
  HelpCircle,
} from "lucide-react";
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Cell,
} from "recharts";

interface OptimizeViewProps {
  district: District;
  selectedSolution: ParetoSolution;
  onSelectSolution: (sol: ParetoSolution) => void;
  onNavigateToAct: () => void;
}

export const OptimizeView: React.FC<OptimizeViewProps> = ({
  district,
  selectedSolution,
  onSelectSolution,
  onNavigateToAct,
}) => {
  const [budget, setBudget] = useState<number>(2000000); // $2,000,000
  const [objectiveFocus, setObjectiveFocus] = useState<"balance" | "cooling" | "vulnerable" | "cost">("balance");
  const [isOptimizing, setIsOptimizing] = useState<boolean>(false);

  // Compute Pareto solutions
  const paretoResult = useMemo(() => {
    return runParetoOptimization(district, {
      budget,
      weightCooling: objectiveFocus === "cooling" ? 0.9 : 0.4,
      weightVulnerable: objectiveFocus === "vulnerable" ? 0.9 : 0.4,
      weightEquity: objectiveFocus === "vulnerable" ? 0.85 : 0.3,
      weightCostMin: objectiveFocus === "cost" ? 0.9 : 0.2,
      requireCorridor: true,
      minCanopyIncrease: 10,
    });
  }, [district, budget, objectiveFocus]);

  const handleRunOptimization = () => {
    setIsOptimizing(true);
    setTimeout(() => {
      setIsOptimizing(false);
      onSelectSolution(paretoResult.recommendedSolution);
    }, 450);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-xl font-bold text-fg-primary">Multi-Objective Pareto Optimization</h1>
            <ProvenanceTag type="PARETO_OPTIMAL" size="sm" />
          </div>
          <p className="text-xs text-fg-muted font-mono">
            NSGA-II Genetic Algorithm & Heuristic Non-Dominated Solution Frontier
          </p>
        </div>

        <button
          onClick={onNavigateToAct}
          className="flex items-center gap-2 bg-teal-accent hover:bg-teal-hover text-canvas px-4 py-2 rounded-[8px] text-xs font-semibold transition-all shadow-tealGlow self-start sm:self-auto"
        >
          <span>View Spatial Action Plan</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Inputs & Objective Controls */}
      <div className="bg-surface-1 border border-border-subtle rounded-[14px] p-5 shadow-level2 grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Left: Budget Input (5 cols) */}
        <div className="md:col-span-5 space-y-3">
          <div className="flex justify-between items-center text-xs">
            <span className="font-semibold text-fg-primary font-mono uppercase">Municipal Budget Constraint</span>
            <span className="text-sm font-bold font-mono text-teal-accent">
              ${(budget / 1000000).toFixed(2)}M
            </span>
          </div>

          <input
            type="range"
            min={500000}
            max={5000000}
            step={100000}
            value={budget}
            onChange={(e) => setBudget(parseInt(e.target.value))}
            className="w-full accent-teal-accent cursor-pointer"
          />

          <div className="flex justify-between text-[10px] font-mono text-fg-muted">
            <span>Min: $500K</span>
            <span>Recommended: $2.0M</span>
            <span>Max: $5.0M</span>
          </div>
        </div>

        {/* Right: Objective Focus Buttons (7 cols) */}
        <div className="md:col-span-7 space-y-2">
          <div className="text-xs font-mono uppercase text-fg-muted">Primary Decision Priority</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[
              { id: "balance", label: "Best Balance", sub: "Max Impact / $" },
              { id: "vulnerable", label: "Equity Priority", sub: "Vulnerable Pop" },
              { id: "cooling", label: "Max Cooling", sub: "Peak Temp Drop" },
              { id: "cost", label: "Low Cost", sub: "Fast Deploy" },
            ].map((obj) => (
              <button
                key={obj.id}
                onClick={() => setObjectiveFocus(obj.id as any)}
                className={`p-2 rounded-[8px] border text-left transition-all ${
                  objectiveFocus === obj.id
                    ? "bg-teal-accent/15 border-teal-accent text-teal-accent font-semibold shadow-tealGlow"
                    : "bg-surface-2 hover:bg-surface-3 border-border-subtle text-fg-secondary"
                }`}
              >
                <div className="text-xs">{obj.label}</div>
                <div className="text-[10px] text-fg-muted font-mono">{obj.sub}</div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Pareto 2D Frontier Chart & Trade-off Explorer */}
      <div className="bg-surface-1 border border-border-subtle rounded-[14px] p-5 shadow-level2 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-fg-primary">Pareto Optimal Frontier (Cost vs Modeled Cooling)</h3>
            <p className="text-xs text-fg-muted font-mono">Interactive trade-off scatter plot of non-dominated solutions</p>
          </div>
          <span className="text-xs font-mono text-fg-muted">Click any solution point below</span>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 0 }}>
              <XAxis
                type="number"
                dataKey="cost"
                name="Capital Cost"
                unit="M"
                domain={[0, (budget * 1.1) / 1000000]}
                stroke="#718692"
                fontFamily="JetBrains Mono"
                fontSize={11}
              />
              <YAxis
                type="number"
                dataKey="cooling"
                name="Modeled Cooling"
                unit="°C"
                domain={[0, 4.0]}
                stroke="#718692"
                fontFamily="JetBrains Mono"
                fontSize={11}
              />
              <Tooltip
                content={({ payload }) => {
                  if (!payload || !payload[0]) return null;
                  const data = payload[0].payload;
                  return (
                    <div className="bg-surface-2 border border-border-subtle p-2.5 rounded-[8px] text-xs font-mono shadow-level3">
                      <div className="text-teal-accent font-bold mb-1">{data.label}</div>
                      <div>Cost: ${data.cost}M</div>
                      <div>Cooling: -{data.cooling}°C</div>
                      <div>Equity Score: {data.equity}</div>
                    </div>
                  );
                }}
              />
              <ReferenceLine x={budget / 1000000} stroke="#FF6B5B" strokeDasharray="3 3" label={{ value: "Budget Cap", fill: "#FF6B5B", fontSize: 10, fontFamily: "JetBrains Mono" }} />
              <Scatter data={paretoResult.paretoScatterPoints} fill="#4AA8FF">
                {paretoResult.paretoScatterPoints.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={
                      entry.id === selectedSolution.id
                        ? "#31D7C4"
                        : entry.label.startsWith("Iter")
                        ? "#233847"
                        : "#4AA8FF"
                    }
                    r={entry.id === selectedSolution.id ? 8 : 5}
                  />
                ))}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 4 Solution Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {paretoResult.solutions.map((sol) => {
          const isSelected = selectedSolution.id === sol.id;
          return (
            <div
              key={sol.id}
              onClick={() => onSelectSolution(sol)}
              className={`cursor-pointer rounded-[12px] p-4.5 border transition-all flex flex-col justify-between ${
                isSelected
                  ? "bg-surface-2 border-teal-accent shadow-tealGlow ring-1 ring-teal-accent"
                  : "bg-surface-1 hover:bg-surface-2 border-border-subtle"
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span
                    className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                      sol.badge === "BEST BALANCE"
                        ? "bg-teal-accent/20 text-teal-accent border border-teal-accent/40"
                        : sol.badge === "EQUITY PRIORITY"
                        ? "bg-purple-500/20 text-purple-400 border border-purple-500/40"
                        : sol.badge === "MAX COOLING"
                        ? "bg-electric-blue/20 text-electric-blue border border-electric-blue/40"
                        : "bg-risk-medium/20 text-risk-medium border border-risk-medium/40"
                    }`}
                  >
                    {sol.badge}
                  </span>
                  {isSelected && <CheckCircle2 className="w-4 h-4 text-teal-accent" />}
                </div>

                <h4 className="font-bold text-sm text-fg-primary mb-1">{sol.title}</h4>
                <p className="text-[11px] text-fg-secondary leading-snug mb-3">{sol.summary}</p>
              </div>

              <div className="space-y-2 pt-3 border-t border-border-subtle font-mono text-xs">
                <div className="flex justify-between">
                  <span className="text-fg-muted">Investment:</span>
                  <span className="text-fg-primary font-bold">
                    ${(sol.totalCost / 1000000).toFixed(2)}M
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-fg-muted">Modeled Cooling:</span>
                  <span className="text-teal-accent font-bold">-{sol.modeledCooling}°C</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-fg-muted">Vulnerable Protected:</span>
                  <span className="text-purple-400 font-bold">{sol.vulnerableSharePercent}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-fg-muted">Efficiency:</span>
                  <span className="text-electric-blue font-bold">{sol.impactPerMillion}% / $1M</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
