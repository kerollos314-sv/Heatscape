import React from "react";
import { ProvenanceType } from "@/types";
import { ShieldCheck, Eye, Cpu, BookOpen, HelpCircle, Activity, Sparkles } from "lucide-react";

interface ProvenanceTagProps {
  type: ProvenanceType | string;
  size?: "sm" | "md";
  className?: string;
}

export const ProvenanceTag: React.FC<ProvenanceTagProps> = ({ type, size = "sm", className = "" }) => {
  const getBadgeConfig = () => {
    switch (type) {
      case "FORTYGUARD":
        return {
          label: "FORTYGUARD",
          icon: Activity,
          bg: "bg-electric-blue/10",
          text: "text-electric-blue",
          border: "border-electric-blue/30",
        };
      case "OBSERVED":
        return {
          label: "OBSERVED",
          icon: Eye,
          bg: "bg-teal-accent/10",
          text: "text-teal-accent",
          border: "border-teal-accent/30",
        };
      case "MODELLED":
        return {
          label: "MODELLED",
          icon: Cpu,
          bg: "bg-electric-blue/10",
          text: "text-electric-blue",
          border: "border-electric-blue/30",
        };
      case "LITERATURE":
        return {
          label: "LITERATURE-BASED",
          icon: BookOpen,
          bg: "bg-purple-500/10",
          text: "text-purple-400",
          border: "border-purple-500/30",
        };
      case "ASSUMPTION":
        return {
          label: "ASSUMPTION",
          icon: HelpCircle,
          bg: "bg-risk-medium/10",
          text: "text-risk-medium",
          border: "border-risk-medium/30",
        };
      case "HIGH_CONFIDENCE":
        return {
          label: "HIGH CONFIDENCE",
          icon: ShieldCheck,
          bg: "bg-risk-low/10",
          text: "text-risk-low",
          border: "border-risk-low/30",
        };
      case "PARETO_OPTIMAL":
        return {
          label: "PARETO OPTIMAL",
          icon: Sparkles,
          bg: "bg-teal-accent/10",
          text: "text-teal-accent",
          border: "border-teal-accent/40",
        };
      default:
        return {
          label: type,
          icon: Activity,
          bg: "bg-surface-3",
          text: "text-fg-secondary",
          border: "border-border-subtle",
        };
    }
  };

  const config = getBadgeConfig();
  const Icon = config.icon;

  const sizeClasses = size === "sm" ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-1 text-xs";

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-mono uppercase tracking-wider font-semibold rounded-[4px] border ${config.bg} ${config.text} ${config.border} ${sizeClasses} ${className}`}
    >
      <Icon className={size === "sm" ? "w-3 h-3" : "w-3.5 h-3.5"} />
      {config.label}
    </span>
  );
};
