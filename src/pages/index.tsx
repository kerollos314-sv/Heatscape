import React, { useState, useMemo } from "react";
import Head from "next/head";
import { District, ParetoSolution } from "@/types";
import { DISTRICTS } from "@/lib/data/districts";
import { calculateHeatDrivers } from "@/lib/ml/heatCauseEngine";
import { runParetoOptimization } from "@/lib/ml/paretoOptimizer";

import { Header } from "@/components/layout/Header";
import { Sidebar, NavView } from "@/components/layout/Sidebar";
import { LandingHero } from "@/components/views/LandingHero";
import { OverviewView } from "@/components/views/OverviewView";
import { MeasureView } from "@/components/views/MeasureView";
import { ExplainView } from "@/components/views/ExplainView";
import { SimulateView } from "@/components/views/SimulateView";
import { OptimizeView } from "@/components/views/OptimizeView";
import { ActView } from "@/components/views/ActView";
import { EquityView } from "@/components/views/EquityView";
import { VerifyView } from "@/components/views/VerifyView";
import { ReportModal } from "@/components/views/ReportModal";
import { AgentCommandCenter } from "@/components/agent/AgentCommandCenter";

export default function Home() {
  const [currentDistrict, setCurrentDistrict] = useState<District>(DISTRICTS[0]);
  const [currentView, setCurrentView] = useState<NavView>("overview");
  const [isLandingHero, setIsLandingHero] = useState<boolean>(false);
  const [isReportOpen, setIsReportOpen] = useState<boolean>(false);
  const [isAgentOpen, setIsAgentOpen] = useState<boolean>(false);

  // Compute heat drivers for current district
  const drivers = useMemo(() => {
    return calculateHeatDrivers(currentDistrict);
  }, [currentDistrict]);

  // Initial Pareto solution for current district
  const initialPareto = useMemo(() => {
    return runParetoOptimization(currentDistrict, {
      budget: 2000000,
      weightCooling: 0.5,
      weightVulnerable: 0.5,
      weightEquity: 0.5,
      weightCostMin: 0.2,
      requireCorridor: true,
      minCanopyIncrease: 10,
    });
  }, [currentDistrict]);

  const [selectedSolution, setSelectedSolution] = useState<ParetoSolution>(initialPareto.recommendedSolution);

  // Keep selected solution in sync when district changes
  React.useEffect(() => {
    setSelectedSolution(initialPareto.recommendedSolution);
  }, [initialPareto]);

  const handleStartAnalysis = (district: District) => {
    setCurrentDistrict(district);
    setIsLandingHero(false);
    setCurrentView("overview");
  };

  const handleDistrictChange = (district: District) => {
    setCurrentDistrict(district);
  };

  const handleApplyAgentPlan = (plan: ParetoSolution) => {
    setSelectedSolution(plan);
    setCurrentView("act");
  };

  return (
    <>
      <Head>
        <title>HeatScape AI — Urban Heat Action Engine</title>
        <meta
          name="description"
          content="From Heat Intelligence to Heat Action. AI-Powered Urban Heat Intervention & Optimization Platform."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <div className="min-h-screen bg-canvas text-fg-primary flex flex-col font-sans selection:bg-teal-accent selection:text-canvas">
        {/* Top Command Center Header */}
        <Header
          currentDistrict={currentDistrict}
          onSelectDistrict={(d) => {
            setCurrentDistrict(d);
            setIsLandingHero(false);
          }}
          onOpenReport={() => setIsReportOpen(true)}
          onToggleAgent={() => setIsAgentOpen(!isAgentOpen)}
          isAgentOpen={isAgentOpen}
        />

        {/* Main Body */}
        {isLandingHero ? (
          <LandingHero
            onStartAnalysis={handleStartAnalysis}
            onExploreDemo={() => {
              setCurrentDistrict(DISTRICTS[0]);
              setIsLandingHero(false);
              setCurrentView("overview");
            }}
          />
        ) : (
          <div className="flex-1 flex overflow-hidden">
            {/* 6-Step Loop Sidebar */}
            <Sidebar
              currentView={currentView}
              onNavigate={(view) => {
                if (view === "report") {
                  setIsReportOpen(true);
                } else {
                  setCurrentView(view);
                }
              }}
            />

            {/* Dynamic View Content Canvas */}
            <main className="flex-1 p-4 lg:p-6 overflow-y-auto max-w-7xl mx-auto w-full">
              {currentView === "overview" && (
                <OverviewView
                  district={currentDistrict}
                  drivers={drivers}
                  onNavigateToExplain={() => setCurrentView("explain")}
                  onNavigateToSimulate={() => setCurrentView("simulate")}
                  onDistrictChange={handleDistrictChange}
                />
              )}

              {currentView === "measure" && (
                <MeasureView
                  district={currentDistrict}
                  onDistrictChange={handleDistrictChange}
                />
              )}

              {currentView === "explain" && (
                <ExplainView
                  district={currentDistrict}
                  drivers={drivers}
                  onNavigateToSimulate={() => setCurrentView("simulate")}
                />
              )}

              {currentView === "simulate" && (
                <SimulateView
                  district={currentDistrict}
                  onNavigateToOptimize={() => setCurrentView("optimize")}
                  onDistrictChange={handleDistrictChange}
                />
              )}

              {currentView === "optimize" && (
                <OptimizeView
                  district={currentDistrict}
                  selectedSolution={selectedSolution}
                  onSelectSolution={(sol) => setSelectedSolution(sol)}
                  onNavigateToAct={() => setCurrentView("act")}
                />
              )}

              {currentView === "act" && (
                <ActView
                  district={currentDistrict}
                  selectedSolution={selectedSolution}
                  onOpenReport={() => setIsReportOpen(true)}
                  onDistrictChange={handleDistrictChange}
                />
              )}

              {currentView === "equity" && (
                <EquityView
                  district={currentDistrict}
                  selectedSolution={selectedSolution}
                />
              )}

              {currentView === "verify" && (
                <VerifyView district={currentDistrict} />
              )}
            </main>
          </div>
        )}

        {/* Action Report Modal */}
        <ReportModal
          isOpen={isReportOpen}
          onClose={() => setIsReportOpen(false)}
          district={currentDistrict}
          selectedSolution={selectedSolution}
          drivers={drivers}
        />

        {/* Global AI Agent Command Center Drawer */}
        <AgentCommandCenter
          isOpen={isAgentOpen}
          onClose={() => setIsAgentOpen(false)}
          currentDistrict={currentDistrict}
          onApplyPlan={handleApplyAgentPlan}
        />
      </div>
    </>
  );
}
