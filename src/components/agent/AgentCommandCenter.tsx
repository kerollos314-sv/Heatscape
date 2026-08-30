import React, { useState } from "react";
import { District, AgentMessage, ParetoSolution } from "@/types";
import { AgentEngine } from "@/lib/services/agentEngine";
import { ProvenanceTag } from "../ui/ProvenanceTag";
import {
  Bot,
  Send,
  Sparkles,
  X,
  CheckCircle2,
  Clock,
  ArrowRight,
  HelpCircle,
  Activity,
  Layers,
  ChevronRight,
} from "lucide-react";

interface AgentCommandCenterProps {
  isOpen: boolean;
  onClose: () => void;
  currentDistrict: District;
  onApplyPlan: (plan: ParetoSolution) => void;
}

export const AgentCommandCenter: React.FC<AgentCommandCenterProps> = ({
  isOpen,
  onClose,
  currentDistrict,
  onApplyPlan,
}) => {
  const [messages, setMessages] = useState<AgentMessage[]>([
    {
      id: "welcome-msg",
      sender: "agent",
      text: `Hello, I am HeatScape AI. I orchestrate FortyGuard thermal intelligence, urban morphology diagnostics, and multi-objective Pareto optimization to design cooling action plans.

How can I assist your climate resilience planning today?`,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ]);

  const [inputPrompt, setInputPrompt] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const commandSuggestions = [
    "Reduce heat exposure with a $2M budget.",
    "Protect the most vulnerable population with $1.5M.",
    "Find the hottest pedestrian areas.",
    "Show the cheapest cooling strategy.",
    "Compare trees vs cool pavement.",
  ];

  const handleSendMessage = async (promptText: string) => {
    if (!promptText.trim() || isLoading) return;

    const userMsg: AgentMessage = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: promptText,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputPrompt("");
    setIsLoading(true);

    try {
      const agentResponse = await AgentEngine.executeGoal(promptText, currentDistrict);
      setMessages((prev) => [...prev, agentResponse]);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-y-0 right-0 z-40 w-full sm:w-[480px] bg-surface-1 border-l border-border-subtle shadow-level3 flex flex-col justify-between">
      {/* Agent Header */}
      <div className="p-4 border-b border-border-subtle bg-surface-2 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-[8px] bg-teal-accent text-canvas flex items-center justify-center shadow-tealGlow">
            <Bot className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-xs text-fg-primary">HEATSCAPE AGENT</span>
              <ProvenanceTag type="HIGH_CONFIDENCE" size="sm" />
            </div>
            <p className="text-[10px] text-fg-muted font-mono">
              Target District: {currentDistrict.name}
            </p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-8 h-8 rounded-[8px] hover:bg-surface-3 text-fg-muted hover:text-fg-primary flex items-center justify-center transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Message History */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4 text-xs">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col space-y-2 ${
              msg.sender === "user" ? "items-end" : "items-start"
            }`}
          >
            <div
              className={`p-3.5 rounded-[12px] max-w-[92%] leading-relaxed ${
                msg.sender === "user"
                  ? "bg-teal-accent text-canvas font-medium rounded-tr-none shadow-tealGlow"
                  : "bg-surface-2 border border-border-subtle text-fg-secondary rounded-tl-none space-y-3"
              }`}
            >
              {/* Message text formatted */}
              <div className="whitespace-pre-line text-xs font-sans">
                {msg.text}
              </div>

              {/* Step-by-Step Execution Trace Visualizer */}
              {msg.traces && msg.traces.length > 0 && (
                <div className="pt-3 border-t border-border-subtle/80 space-y-2">
                  <div className="text-[10px] font-mono uppercase text-fg-muted tracking-wider">
                    Agentic Execution Trace:
                  </div>
                  <div className="space-y-1.5 font-mono text-[11px]">
                    {msg.traces.map((trace) => (
                      <div
                        key={trace.id}
                        className="p-2 rounded bg-surface-3 border border-border-subtle/60 flex items-start gap-2"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-teal-accent shrink-0 mt-0.5" />
                        <div>
                          <div className="text-teal-accent font-bold">[{trace.stage}] {trace.title}</div>
                          <div className="text-fg-muted text-[10px]">{trace.description}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Recommended Plan Action Card */}
              {msg.recommendedPlan && (
                <div className="pt-3 border-t border-border-subtle/80 flex items-center justify-between bg-surface-3/80 p-2.5 rounded-[8px] border border-teal-accent/30">
                  <div>
                    <div className="font-bold text-xs text-teal-accent">{msg.recommendedPlan.title}</div>
                    <div className="text-[10px] font-mono text-fg-muted">
                      -${msg.recommendedPlan.modeledCooling}°C • ${(msg.recommendedPlan.totalCost / 1000000).toFixed(2)}M
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      if (msg.recommendedPlan) onApplyPlan(msg.recommendedPlan);
                    }}
                    className="flex items-center gap-1 bg-teal-accent hover:bg-teal-hover text-canvas font-semibold px-2.5 py-1.5 rounded-[6px] text-[11px] transition-all shadow-tealGlow"
                  >
                    <span>Apply Plan</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>

            <span className="text-[10px] font-mono text-fg-muted px-1">
              {msg.timestamp}
            </span>
          </div>
        ))}

        {isLoading && (
          <div className="p-3.5 rounded-[12px] bg-surface-2 border border-border-subtle space-y-2 max-w-[90%]">
            <div className="flex items-center gap-2 text-xs font-mono text-teal-accent">
              <span className="w-2 h-2 rounded-full bg-teal-accent animate-ping" />
              <span>Agent is querying FortyGuard & evaluating Pareto frontiers...</span>
            </div>
            <div className="w-full bg-surface-3 h-1.5 rounded-full overflow-hidden">
              <div className="bg-teal-accent h-full w-2/3 animate-pulse" />
            </div>
          </div>
        )}
      </div>

      {/* Suggested Prompts & Input Box */}
      <div className="p-3 border-t border-border-subtle bg-surface-2 space-y-2.5">
        {/* Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {commandSuggestions.map((suggestion, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(suggestion)}
              className="text-[11px] whitespace-nowrap bg-surface-3 hover:bg-surface-4 text-fg-secondary hover:text-teal-accent px-2.5 py-1 rounded-full border border-border-subtle transition-colors shrink-0"
            >
              {suggestion}
            </button>
          ))}
        </div>

        {/* Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage(inputPrompt);
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={inputPrompt}
            onChange={(e) => setInputPrompt(e.target.value)}
            placeholder="Ask HeatScape (e.g. 'Optimize with $2M budget')..."
            className="flex-1 bg-surface-1 border border-border-subtle focus:border-teal-accent rounded-[8px] px-3 py-2 text-xs text-fg-primary placeholder-fg-muted outline-none transition-colors"
          />
          <button
            type="submit"
            disabled={!inputPrompt.trim() || isLoading}
            className="w-9 h-9 bg-teal-accent hover:bg-teal-hover disabled:opacity-50 text-canvas rounded-[8px] flex items-center justify-center transition-all shadow-tealGlow shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
