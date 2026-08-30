import React, { useState } from "react";
import { District } from "@/types";
import { HeatMapCanvas } from "../map/HeatMapCanvas";
import { ProvenanceTag } from "../ui/ProvenanceTag";
import { Play, Pause, RotateCcw, Clock, Thermometer, Sun, Wind, Droplets } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

interface MeasureViewProps {
  district: District;
}

export const MeasureView: React.FC<MeasureViewProps> = ({ district }) => {
  const [selectedHourIndex, setSelectedHourIndex] = useState<number>(4); // Default to 14:00 Peak
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const diurnal = district.diurnalCycle;
  const currentDiurnal = diurnal[selectedHourIndex] || diurnal[4];

  // Auto playback effect
  React.useEffect(() => {
    let interval: any = null;
    if (isPlaying) {
      interval = setInterval(() => {
        setSelectedHourIndex((prev) => (prev + 1) % diurnal.length);
      }, 1500);
    }
    return () => clearInterval(interval);
  }, [isPlaying, diurnal.length]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-xl font-bold text-fg-primary">Heat Intelligence — FortyGuard Thermal Layer</h1>
            <ProvenanceTag type="FORTYGUARD" size="sm" />
            <ProvenanceTag type="OBSERVED" size="sm" />
          </div>
          <p className="text-xs text-fg-muted font-mono">
            Telemetry Overpass: Landsat-9 TIRS & FortyGuard High-Density In-Situ Urban Sensor Mesh
          </p>
        </div>

        <div className="bg-surface-2 border border-border-subtle px-3 py-1.5 rounded-[8px] flex items-center gap-2 text-xs font-mono text-fg-secondary">
          <Clock className="w-3.5 h-3.5 text-teal-accent" />
          <span>Active Timestamp: {currentDiurnal.hour.toString().padStart(2, "0")}:00 Local Time</span>
        </div>
      </div>

      {/* 4 Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-surface-1 border border-border-subtle rounded-[10px] p-4 shadow-level1">
          <div className="text-xs font-mono text-fg-muted mb-1 flex justify-between">
            <span>PEAK TEMPERATURE</span>
            <ProvenanceTag type="OBSERVED" size="sm" />
          </div>
          <div className="text-3xl font-bold font-mono text-risk-heat">{district.baselinePeakTemp}°C</div>
          <div className="text-[11px] text-fg-muted mt-1">Observed at 14:00 peak solar zenith</div>
        </div>

        <div className="bg-surface-1 border border-border-subtle rounded-[10px] p-4 shadow-level1">
          <div className="text-xs font-mono text-fg-muted mb-1 flex justify-between">
            <span>AVERAGE TEMPERATURE</span>
            <ProvenanceTag type="OBSERVED" size="sm" />
          </div>
          <div className="text-3xl font-bold font-mono text-electric-blue">{district.baselineAvgTemp}°C</div>
          <div className="text-[11px] text-fg-muted mt-1">24-hour diurnal district mean</div>
        </div>

        <div className="bg-surface-1 border border-border-subtle rounded-[10px] p-4 shadow-level1">
          <div className="text-xs font-mono text-fg-muted mb-1 flex justify-between">
            <span>CURRENT TIME TEMP</span>
            <span className="text-teal-accent font-mono font-bold text-[10px]">DIURNAL PROBE</span>
          </div>
          <div className="text-3xl font-bold font-mono text-fg-primary">{currentDiurnal.temp}°C</div>
          <div className="text-[11px] text-fg-muted mt-1">Heat index: {currentDiurnal.heatIndex}°C</div>
        </div>

        <div className="bg-surface-1 border border-border-subtle rounded-[10px] p-4 shadow-level1">
          <div className="text-xs font-mono text-fg-muted mb-1 flex justify-between">
            <span>HEAT RISK SCORE</span>
            <span className="text-risk-extreme font-bold text-[10px]">EXTREME</span>
          </div>
          <div className="text-3xl font-bold font-mono text-risk-extreme">{district.currentHeatRisk} <span className="text-xs text-fg-muted font-normal">/ 100</span></div>
          <div className="text-[11px] text-fg-muted mt-1">Hazard × Exposure × Vulnerability</div>
        </div>
      </div>

      {/* Map & Timeline Controls */}
      <div className="bg-surface-1 border border-border-subtle rounded-[14px] p-4 shadow-level2 space-y-4">
        <div className="h-[460px] w-full">
          <HeatMapCanvas district={district} showTreeCandidates={false} showCorridors={false} />
        </div>

        {/* 24-Hour Timeline Playback Control */}
        <div className="bg-surface-2 p-3.5 rounded-[10px] border border-border-subtle flex flex-col sm:flex-row items-center gap-4">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="flex items-center gap-2 bg-teal-accent hover:bg-teal-hover text-canvas px-4 py-2 rounded-[8px] text-xs font-semibold transition-all shadow-tealGlow shrink-0"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isPlaying ? "Pause Playback" : "24h Playback"}</span>
          </button>

          <div className="flex-1 w-full space-y-1.5">
            <div className="flex justify-between text-xs font-mono text-fg-muted">
              {diurnal.map((step, idx) => (
                <button
                  key={step.hour}
                  onClick={() => setSelectedHourIndex(idx)}
                  className={`px-1.5 py-0.5 rounded transition-all ${
                    idx === selectedHourIndex
                      ? "text-teal-accent font-bold bg-teal-accent/15 border border-teal-accent/40"
                      : "hover:text-fg-primary"
                  }`}
                >
                  {step.hour.toString().padStart(2, "0")}:00
                </button>
              ))}
            </div>
            <input
              type="range"
              min={0}
              max={diurnal.length - 1}
              value={selectedHourIndex}
              onChange={(e) => setSelectedHourIndex(parseInt(e.target.value))}
              className="w-full cursor-pointer accent-teal-accent"
            />
          </div>
        </div>
      </div>

      {/* Diurnal Thermal Curve Chart */}
      <div className="bg-surface-1 border border-border-subtle rounded-[12px] p-5 shadow-level1">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-semibold text-fg-primary">24-Hour Diurnal Thermal & Heat Index Curve</h3>
            <p className="text-xs text-fg-muted font-mono">Continuous hourly surface temperature vs perceived heat index</p>
          </div>
          <div className="flex items-center gap-4 text-xs font-mono">
            <span className="flex items-center gap-1.5 text-risk-heat">
              <span className="w-2.5 h-2.5 rounded-full bg-risk-heat inline-block" /> Surface Temp (°C)
            </span>
            <span className="flex items-center gap-1.5 text-electric-blue">
              <span className="w-2.5 h-2.5 rounded-full bg-electric-blue inline-block" /> Heat Index (°C)
            </span>
          </div>
        </div>

        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={diurnal} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#FF8A45" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#FF8A45" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="heatIndexGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4AA8FF" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#4AA8FF" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="hour"
                stroke="#718692"
                tickFormatter={(val) => `${val}:00`}
                fontSize={11}
                fontFamily="JetBrains Mono"
              />
              <YAxis stroke="#718692" domain={[20, 50]} fontSize={11} fontFamily="JetBrains Mono" />
              <Tooltip
                contentStyle={{ backgroundColor: "#0D1721", borderColor: "#233847", borderRadius: "8px", fontSize: "12px", fontFamily: "JetBrains Mono" }}
                labelFormatter={(label) => `Time: ${label}:00`}
              />
              <Area type="monotone" dataKey="temp" stroke="#FF8A45" strokeWidth={2.5} fillOpacity={1} fill="url(#tempGradient)" name="Surface Temp (°C)" />
              <Area type="monotone" dataKey="heatIndex" stroke="#4AA8FF" strokeWidth={2} strokeDasharray="4 4" fillOpacity={1} fill="url(#heatIndexGradient)" name="Heat Index (°C)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
