export type ProvenanceType = 
  | "FORTYGUARD"
  | "OBSERVED"
  | "MODELLED"
  | "LITERATURE"
  | "ASSUMPTION"
  | "FORECAST"
  | "HIGH_CONFIDENCE"
  | "LOW_CONFIDENCE";

export type RiskLevel = "LOW" | "MEDIUM" | "HIGH" | "EXTREME";

export interface GeoCoordinate {
  lat: number;
  lng: number;
}

export interface HeatGridPoint {
  id: string;
  lat: number;
  lng: number;
  temperature: number; // Celsius
  baselineTemp: number; // Celsius
  heatRiskScore: number; // 0-100
  vegetationCoverage: number; // 0-1 (e.g. 0.12 = 12%)
  imperviousSurface: number; // 0-1
  buildingDensity: number; // 0-1
  buildingHeightAvg: number; // meters
  canyonRatioHW: number; // Height to width ratio (e.g. 1.8)
  skyViewFactor: number; // 0-1 (SVF)
  population: number;
  vulnerabilityIndex: number; // 0-100
  priorityZone: "Zone A" | "Zone B" | "Zone C" | "Zone D";
}

export interface District {
  id: string;
  name: string;
  city: string;
  state: string;
  center: GeoCoordinate;
  zoom: number;
  bounds: [GeoCoordinate, GeoCoordinate];
  polygonCoordinates: [number, number][];
  totalAreaKm2: number;
  population: number;
  vulnerablePopulation: number;
  baselinePeakTemp: number; // °C
  baselineAvgTemp: number; // °C
  currentHeatRisk: number; // 0-100
  riskLevel: RiskLevel;
  currentCanopyCover: number; // %
  currentImperviousCover: number; // %
  gridPoints: HeatGridPoint[];
  diurnalCycle: { hour: number; temp: number; heatIndex: number }[];
}

export interface HeatDriver {
  id: string;
  name: string;
  category: "morphology" | "surface" | "vegetation" | "solar" | "anthropogenic";
  percentage: number; // SHAP contribution percentage (e.g., 34%)
  value: string; // e.g. "11% Canopy"
  benchmark: string; // e.g. "City Avg 28%"
  shapValue: number; // SHAP value in °C contribution
  description: string;
  dataSource: string;
  confidence: number; // 0-100%
  provenance: ProvenanceType;
}

export interface InterventionConfig {
  treeCanopyIncrease: number; // % (e.g. 20)
  coolPavementCoverage: number; // % (e.g. 15)
  greenCorridorCount: number; // number of corridors (e.g. 3)
  shadeStructuresPercent: number; // % (e.g. 10)
  coolRoofsCoverage: number; // % (e.g. 25)
}

export interface InterventionCostBreakdown {
  treesCost: number;
  pavementCost: number;
  corridorsCost: number;
  shadeCost: number;
  coolRoofsCost: number;
  totalCost: number;
}

export interface SimulationResult {
  config: InterventionConfig;
  costs: InterventionCostBreakdown;
  modeledCoolingPeak: number; // °C reduction
  modeledCoolingAvg: number; // °C reduction
  newPeakTemp: number;
  newAvgTemp: number;
  heatRiskReductionPercent: number; // %
  newHeatRiskScore: number;
  populationProtected: number;
  vulnerablePopulationProtected: number;
  costPerPerson: number; // $ / person
  impactEfficiencyPerMillion: number; // % reduction / $1M
  equityScore: number; // 0-1.0
  confidenceScore: number; // 0-100%
  confidenceInterval: [number, number]; // [low, high] °C reduction
  dataQuality: "EXCELLENT" | "GOOD" | "MODERATE" | "LIMITED";
  modifiedGrid: HeatGridPoint[];
}

export interface ParetoSolution {
  id: string;
  title: string;
  badge: "LOW COST" | "BEST BALANCE" | "MAX COOLING" | "EQUITY PRIORITY";
  isRecommended?: boolean;
  totalCost: number;
  budgetCap: number;
  modeledCooling: number; // °C
  heatRiskReduction: number; // %
  populationProtected: number;
  vulnerablePopulationProtected: number;
  vulnerableSharePercent: number;
  equityScore: number;
  confidence: number;
  config: InterventionConfig;
  impactPerMillion: number;
  costPerPerson: number;
  summary: string;
  rationalePoints: string[];
}

export interface SmartTreeCandidate {
  id: string;
  lat: number;
  lng: number;
  priorityScore: number; // 1-10
  coolingPotential: "EXTREME" | "HIGH" | "MEDIUM";
  estimatedCost: number;
  nearbyPopulation: number;
  vulnerabilityIndex: number;
  surfaceType: "Sidewalk Corridor" | "Transit Island" | "School Perimeter" | "Parking Buffer" | "Pedestrian Plaza";
  existingCanopyPercent: number;
  recommendedSpecies: string;
  selected: boolean;
}

export interface CoolingCorridor {
  id: string;
  name: string;
  startPoint: [number, number];
  endPoint: [number, number];
  pathCoordinates: [number, number][];
  lengthMeters: number;
  connectedGreenSpaces: string[];
  peopleReached: number;
  estimatedCost: number;
  modeledCooling: number;
}

export interface VerificationRecord {
  id: string;
  timestamp: string;
  interventionStage: "BASELINE" | "PLANNED" | "CONSTRUCTION" | "OBSERVED_POST";
  predictedCooling: number; // °C
  observedCooling: number; // °C
  modelErrorDelta: number; // °C
  fortyguardActivityId: string;
  confidenceCalibration: number; // %
  driftTrend: "CONVERGING" | "STABLE" | "DIVERGING";
  notes: string;
}

export interface AgentStepTrace {
  id: string;
  stage: "PLAN" | "DATA" | "ANALYSIS" | "OPTIMIZATION" | "RECOMMENDATION";
  title: string;
  description: string;
  status: "pending" | "running" | "completed";
  durationMs?: number;
  dataSummary?: Record<string, any>;
}

export interface AgentMessage {
  id: string;
  sender: "user" | "agent";
  text: string;
  timestamp: string;
  traces?: AgentStepTrace[];
  recommendedPlan?: ParetoSolution;
  dataEvidence?: {
    peakTemp: number;
    topDriver: string;
    vulnerablePeople: number;
    recommendedInvestment: number;
    modeledReduction: string;
  };
}

export interface ActionReportData {
  reportId: string;
  generatedAt: string;
  district: District;
  selectedPlan: ParetoSolution;
  drivers: HeatDriver[];
  smartTrees: SmartTreeCandidate[];
  corridors: CoolingCorridor[];
  verificationHistory: VerificationRecord[];
}
