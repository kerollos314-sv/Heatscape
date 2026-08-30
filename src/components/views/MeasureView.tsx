import React, { useState } from "react";
import { District } from "@/types";
import { HeatMapCanvas } from "../map/HeatMapCanvas";
import { ProvenanceTag } from "../ui/ProvenanceTag";
import { Play, Pause, RotateCcw, Clock, Thermometer, Sun, Wind, Droplets } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

interface MeasureViewProps {
  district: District;
  onDistrictChange?: (newDistrict: District) => void;
}

export const MeasureView: React.FC<MeasureViewProps> = ({ district, onDistrictChange }) => {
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
            <span>HEAT RISK INDEX</span>
            <ProvenanceTag type="OBSERVED" size="sm" />
          </div>
          <div className="text-3xl font-bold font-mono text-risk-extreme">{district.currentHeatRisk}/100</div>
          <div className="text-[11px] text-fg-muted mt-1">Composite Hazard × Vulnerability</div>
        </div>

        <div className="bg-surface-1 border border-border-subtle rounded-[10px] p-4 shadow-level1">
          <div className="text-xs font-mono text-fg-muted mb-1 flex justify-between">
            <span>DIURNAL AMPLITUDE</span>
            <ProvenanceTag type="OBSERVED" size="sm" />
          </div>
          <div className="text-3xl font-bold font-mono text-fg-primary">
            +{(district.baselinePeakTemp - diurnal[1].temp).toFixed(1)}°C
          </div>
          <div className="text-[11px] text-fg-muted mt-1">Day/Night temperature range</div>
        </div>
      </div>

      {/* Main Thermal Map Container */}
      <div className="bg-surface-1 border border-border-subtle rounded-[14px] p-4 shadow-level2">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold text-fg-primary">30m Calibrated Micro-Zone Thermal Surface</h2>
            <ProvenanceTag type="FORTYGUARD" size="sm" />
          </div>
          <div className="text-xs text-fg-muted font-mono">
            {district.gridPoints.length} Micro-Raster Zones Active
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

      {/* 24h Diurnal Playback Timeline */}
      <div className="bg-surface-1 border border-border-subtle rounded-[12px] p-4 shadow-level1 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-teal-accent" />
            <h3 className="text-xs font-mono font-semibold uppercase text-fg-primary">24-Hour Diurnal Temperature Profile</h3>
            <ProvenanceTag type="FORTYGUARD" size="sm" />
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="flex items-center gap-1.5 px-3 py-1 bg-surface-2 hover:bg-surface-3 border border-border-subtle rounded-[6px] text-xs font-mono text-fg-primary transition-colors"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5 text-teal-accent" /> : <Play className="w-3.5 h-3.5 text-teal-accent" />}
              <span>{isPlaying ? "Pause Timeline" : "Auto-Play Cycle"}</span>
            </button>
            <button
              onClick={() => {
                setIsPlaying(false);
                setSelectedHourIndex(4);
              }}
              className="p-1 rounded-[6px] hover:bg-surface-2 text-fg-muted hover:text-fg-primary transition-colors"
              title="Reset to 14:00 Peak"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Diurnal Area Chart */}
        <div className="h-44 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={diurnal}>
              <defs>
                <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#EB5C45" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#284C63" stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="hour"
                tickFormatter={(val) => `${val}:00`}
                stroke="#6B859E"
                fontSize={11}
                tickLine={false}
              />
              <YAxis
                domain={["dataMin - 2", "dataMax + 2"]}
                stroke="#6B859E"
                fontSize={11}
                tickFormatter={(val) => `${val}°C`}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#0D1721",
                  borderColor: "#172A38",
                  borderRadius: 8,
                  fontSize: 12,
                  fontFamily: "monospace",
                }}
                formatter={(val: number) => [`${val.toFixed(1)}°C`, "Surface Temp"]}
                labelFormatter={(label) => `Time: ${label}:00`}
              />
              <Area
                type="monotone"
                dataKey="temp"
                stroke="#EB5C45"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#tempGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
