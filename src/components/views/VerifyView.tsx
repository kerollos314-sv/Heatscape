import React from "react";
import { District, VerificationRecord } from "@/types";
import { VERIFICATION_LOGS } from "@/lib/data/districts";
import { ProvenanceTag } from "../ui/ProvenanceTag";
import {
  CheckCheck,
  Activity,
  ArrowRight,
  ShieldCheck,
  TrendingUp,
  RefreshCw,
  Clock,
  Sparkles,
} from "lucide-react";

interface VerifyViewProps {
  district: District;
}

export const VerifyView: React.FC<VerifyViewProps> = ({ district }) => {
  const logs: VerificationRecord[] = VERIFICATION_LOGS[district.id] || VERIFICATION_LOGS["phoenix-downtown"];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-xl font-bold text-fg-primary">Verify & Monitoring Closed-Loop</h1>
            <ProvenanceTag type="FORTYGUARD" size="sm" />
            <ProvenanceTag type="OBSERVED" size="sm" />
          </div>
          <p className="text-xs text-fg-muted font-mono">
            Continuous Post-Implementation Telemetry • Predicted vs Observed FortyGuard Calibration
          </p>
        </div>

        <div className="bg-surface-2 border border-border-subtle px-3 py-1.5 rounded-[8px] flex items-center gap-2 text-xs font-mono text-fg-secondary">
          <Activity className="w-3.5 h-3.5 text-teal-accent animate-pulse" />
          <span>Active FortyGuard Telemetry Mesh</span>
        </div>
      </div>

      {/* 4 Calibration Performance Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-surface-1 border border-border-subtle rounded-[10px] p-4 shadow-level1">
          <div className="text-xs font-mono text-fg-muted mb-1">PREDICTED COOLING</div>
          <div className="text-3xl font-bold font-mono text-electric-blue">-2.10°C</div>
          <div className="text-[10px] font-mono text-fg-muted mt-1">Surrogate ML counterfactual</div>
        </div>

        <div className="bg-surface-1 border border-border-subtle rounded-[10px] p-4 shadow-level1">
          <div className="text-xs font-mono text-fg-muted mb-1">OBSERVED FORTYGUARD</div>
          <div className="text-3xl font-bold font-mono text-teal-accent">-1.85°C</div>
          <div className="text-[10px] font-mono text-fg-muted mt-1">Post-overpass measured reduction</div>
        </div>

        <div className="bg-surface-1 border border-border-subtle rounded-[10px] p-4 shadow-level1">
          <div className="text-xs font-mono text-fg-muted mb-1">MODEL ERROR DELTA</div>
          <div className="text-3xl font-bold font-mono text-risk-low">0.25°C</div>
          <div className="text-[10px] font-mono text-fg-muted mt-1">Within 95% Confidence Interval</div>
        </div>

        <div className="bg-surface-1 border border-border-subtle rounded-[10px] p-4 shadow-level1">
          <div className="text-xs font-mono text-fg-muted mb-1">CALIBRATION SCORE</div>
          <div className="text-3xl font-bold font-mono text-purple-400">91%</div>
          <div className="text-[10px] font-mono text-fg-muted mt-1">High empirical concordance</div>
        </div>
      </div>

      {/* Closed-Loop Workflow Visualizer */}
      <div className="bg-surface-1 border border-border-subtle rounded-[14px] p-6 shadow-level2 space-y-4">
        <h3 className="text-xs font-mono uppercase text-fg-muted tracking-wider">
          Continuous Climate Learning Pipeline
        </h3>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {[
            { step: "1. PLAN", title: "Intervention Design", desc: "Select optimal tree & corridor scenario" },
            { step: "2. IMPLEMENT", title: "Municipal Deployment", desc: "Physical installation across priority zones" },
            { step: "3. OBSERVE", title: "FortyGuard Satellite", desc: "Thermal raster overpass telemetry" },
            { step: "4. COMPARE", title: "Residual Analysis", desc: "Calculate modeled vs real temperature delta" },
            { step: "5. LEARN", title: "Model Recalibration", desc: "Weights auto-update for future districts" },
          ].map((item, idx) => (
            <div key={idx} className="p-3.5 rounded-[10px] bg-surface-2 border border-border-subtle space-y-1">
              <div className="text-teal-accent font-mono font-bold text-xs">{item.step}</div>
              <div className="font-semibold text-xs text-fg-primary">{item.title}</div>
              <div className="text-[11px] text-fg-secondary leading-snug">{item.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Telemetry Activity Log Table */}
      <div className="bg-surface-1 border border-border-subtle rounded-[14px] p-5 shadow-level2 space-y-3">
        <h3 className="text-xs font-mono uppercase text-fg-muted tracking-wider">
          FortyGuard Verification & Activity Records
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-border-subtle text-fg-muted text-[11px]">
                <th className="pb-2">TIMESTAMP</th>
                <th className="pb-2">STAGE</th>
                <th className="pb-2">ACTIVITY ID</th>
                <th className="pb-2">PREDICTED</th>
                <th className="pb-2">OBSERVED</th>
                <th className="pb-2">ERROR DELTA</th>
                <th className="pb-2">STATUS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle/50 text-fg-secondary">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-surface-2/50 transition-colors">
                  <td className="py-2.5 text-fg-primary">{log.timestamp}</td>
                  <td className="py-2.5">
                    <span className="px-1.5 py-0.5 rounded bg-surface-3 text-fg-primary font-bold text-[10px]">
                      {log.interventionStage}
                    </span>
                  </td>
                  <td className="py-2.5 text-teal-accent">{log.fortyguardActivityId}</td>
                  <td className="py-2.5">{log.predictedCooling > 0 ? `-${log.predictedCooling}°C` : "0.0°C"}</td>
                  <td className="py-2.5 text-fg-primary">{log.observedCooling > 0 ? `-${log.observedCooling}°C` : "0.0°C"}</td>
                  <td className="py-2.5 text-risk-low">{log.modelErrorDelta > 0 ? `${log.modelErrorDelta}°C` : "0.0°C"}</td>
                  <td className="py-2.5">
                    <span className="text-teal-accent flex items-center gap-1 font-bold text-[10px]">
                      <CheckCheck className="w-3.5 h-3.5" />
                      VERIFIED
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
