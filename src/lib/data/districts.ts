import { District, HeatGridPoint, SmartTreeCandidate, CoolingCorridor, VerificationRecord } from "@/types";

// Helper to generate dense, ultra-crisp spatial thermal grids (12x12 = 144 micro-zones)
export function generateGrid(
  centerLat: number,
  centerLng: number,
  basePeak: number,
  rows = 12,
  cols = 12,
  spacing = 0.0022
): HeatGridPoint[] {
  const points: HeatGridPoint[] = [];
  let idCount = 1;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const latOffset = (r - rows / 2) * spacing;
      const lngOffset = (c - cols / 2) * spacing;
      const lat = Number((centerLat + latOffset).toFixed(6));
      const lng = Number((centerLng + lngOffset).toFixed(6));

      // Spatial micro-variation based on simulated urban canyon, asphalt density, and park sinks
      const distFromCenter = Math.sqrt(latOffset * latOffset + lngOffset * lngOffset) / (rows * spacing);
      const isTransitCorridor = Math.abs(c - cols / 2) <= 1;
      const isParkZone = (r === 2 || r === 3) && (c === 8 || c === 9);

      let localAsphaltDensity = isTransitCorridor ? 0.88 : Math.min(0.92, Math.max(0.45, 0.68 + Math.sin(r * 1.2) * 0.2));
      let localVegetation = isParkZone ? 0.48 : isTransitCorridor ? 0.05 : Math.min(0.32, Math.max(0.04, 0.14 - Math.cos(c * 1.2) * 0.08));
      let localBuildingDensity = isParkZone ? 0.1 : Math.min(0.95, Math.max(0.35, 0.72 + (1 - distFromCenter) * 0.22));

      // Local temperature calculation
      const tempVariance = (localAsphaltDensity * 4.2) - (localVegetation * 7.2) + (localBuildingDensity * 2.2) + (isTransitCorridor ? 1.4 : 0);
      const temperature = Number((basePeak + tempVariance - 1.8).toFixed(1));
      const baselineTemp = temperature;

      // Heat risk calculation: Hazard x Exposure x Vulnerability
      const population = isParkZone ? 120 : Math.floor(480 + (1 - distFromCenter) * 1400 + Math.random() * 180);
      const vulnerabilityIndex = Math.floor(48 + Math.abs(Math.sin(r * 1.5)) * 44 + (isTransitCorridor ? 10 : 0));
      const heatRiskScore = Math.min(100, Math.max(22, Math.floor(((temperature - 30) / 15) * 52 + (vulnerabilityIndex * 0.28) + (population / 2200) * 20)));

      let priorityZone: "Zone A" | "Zone B" | "Zone C" | "Zone D" = "Zone C";
      if (heatRiskScore >= 82) priorityZone = "Zone A";
      else if (heatRiskScore >= 70) priorityZone = "Zone B";
      else if (heatRiskScore >= 50) priorityZone = "Zone C";
      else priorityZone = "Zone D";

      points.push({
        id: `grid-${idCount++}`,
        lat,
        lng,
        temperature,
        baselineTemp,
        heatRiskScore,
        vegetationCoverage: Number(localVegetation.toFixed(2)),
        imperviousSurface: Number(localAsphaltDensity.toFixed(2)),
        buildingDensity: Number(localBuildingDensity.toFixed(2)),
        buildingHeightAvg: isParkZone ? 0 : Math.floor(20 + localBuildingDensity * 48),
        canyonRatioHW: isParkZone ? 0.2 : Number((0.9 + localBuildingDensity * 1.7).toFixed(1)),
        skyViewFactor: isParkZone ? 0.95 : Number((1.0 - localBuildingDensity * 0.65).toFixed(2)),
        population,
        vulnerabilityIndex,
        priorityZone,
      });
    }
  }
  return points;
}

/**
 * Dynamically generate custom district data for any user-selected coordinates or search result
 */
export function createCustomDistrict(
  name: string,
  city: string,
  state: string,
  lat: number,
  lng: number,
  customPolygon?: [number, number][]
): District {
  const basePeak = Number((38.0 + Math.random() * 5.5).toFixed(1));
  const baseAvg = Number((basePeak - 4.5).toFixed(1));
  const currentRisk = Math.min(95, Math.floor(75 + Math.random() * 20));

  const polygonCoordinates: [number, number][] = customPolygon && customPolygon.length >= 3
    ? customPolygon
    : [
        [lat - 0.012, lng - 0.014],
        [lat + 0.012, lng - 0.014],
        [lat + 0.012, lng + 0.014],
        [lat - 0.012, lng + 0.014],
      ];

  const gridPoints = generateGrid(lat, lng, basePeak);

  const candidates: SmartTreeCandidate[] = [
    {
      id: `tree-custom-1`,
      lat: Number((lat + 0.002).toFixed(6)),
      lng: Number((lng - 0.003).toFixed(6)),
      priorityScore: 9.6,
      coolingPotential: "EXTREME",
      estimatedCost: 1450,
      nearbyPopulation: 3200,
      vulnerabilityIndex: 86,
      surfaceType: "Sidewalk Corridor",
      existingCanopyPercent: 5.2,
      recommendedSpecies: "Desert Ironwood & Live Oak",
      selected: true,
    },
    {
      id: `tree-custom-2`,
      lat: Number((lat - 0.002).toFixed(6)),
      lng: Number((lng + 0.002).toFixed(6)),
      priorityScore: 9.2,
      coolingPotential: "HIGH",
      estimatedCost: 1350,
      nearbyPopulation: 2800,
      vulnerabilityIndex: 82,
      surfaceType: "Transit Island",
      existingCanopyPercent: 6.8,
      recommendedSpecies: "Palo Verde & Mesquite",
      selected: true,
    },
    {
      id: `tree-custom-3`,
      lat: Number((lat + 0.004).toFixed(6)),
      lng: Number((lng + 0.003).toFixed(6)),
      priorityScore: 8.8,
      coolingPotential: "HIGH",
      estimatedCost: 1200,
      nearbyPopulation: 2400,
      vulnerabilityIndex: 78,
      surfaceType: "Pedestrian Plaza",
      existingCanopyPercent: 8.5,
      recommendedSpecies: "Desert Willow",
      selected: true,
    },
  ];

  const corridors: CoolingCorridor[] = [
    {
      id: `corr-custom-1`,
      name: `${city} Central Green Arterial`,
      startPoint: [lat - 0.008, lng],
      endPoint: [lat + 0.008, lng],
      pathCoordinates: [
        [lat - 0.008, lng],
        [lat - 0.002, lng],
        [lat + 0.004, lng],
        [lat + 0.008, lng],
      ],
      lengthMeters: 1750,
      connectedGreenSpaces: ["Civic Plaza", "Public Park"],
      peopleReached: 16400,
      estimatedCost: 580000,
      modeledCooling: 2.1,
    },
  ];

  const id = `district-${Date.now()}`;

  // Store in candidate/corridor registries
  SMART_TREE_CANDIDATES[id] = candidates;
  COOLING_CORRIDORS[id] = corridors;

  return {
    id,
    name: name || `${city} Custom Analysis Zone`,
    city: city || "Selected City",
    state: state || "US",
    center: { lat, lng },
    zoom: 15,
    bounds: [
      { lat: lat - 0.015, lng: lng - 0.018 },
      { lat: lat + 0.015, lng: lng + 0.018 },
    ],
    polygonCoordinates,
    totalAreaKm2: 4.2,
    population: 42000,
    vulnerablePopulation: 19500,
    baselinePeakTemp: basePeak,
    baselineAvgTemp: baseAvg,
    currentHeatRisk: currentRisk,
    riskLevel: currentRisk >= 85 ? "EXTREME" : "HIGH",
    currentCanopyCover: Number((7.0 + Math.random() * 8.0).toFixed(1)),
    currentImperviousCover: Number((70.0 + Math.random() * 15.0).toFixed(1)),
    gridPoints,
    diurnalCycle: [
      { hour: 0, temp: baseAvg - 4.5, heatIndex: baseAvg - 3.8 },
      { hour: 4, temp: baseAvg - 7.0, heatIndex: baseAvg - 6.5 },
      { hour: 8, temp: baseAvg - 1.5, heatIndex: baseAvg - 0.5 },
      { hour: 12, temp: basePeak - 1.5, heatIndex: basePeak + 0.2 },
      { hour: 14, temp: basePeak, heatIndex: basePeak + 2.0 },
      { hour: 16, temp: basePeak - 0.5, heatIndex: basePeak + 1.2 },
      { hour: 18, temp: baseAvg + 1.8, heatIndex: baseAvg + 3.0 },
      { hour: 21, temp: baseAvg - 1.0, heatIndex: baseAvg },
    ],
  };
}

export const DISTRICTS: District[] = [
  {
    id: "phoenix-downtown",
    name: "Phoenix Downtown & Central Corridor",
    city: "Phoenix",
    state: "AZ",
    center: { lat: 33.4484, lng: -112.074 },
    zoom: 15,
    bounds: [
      { lat: 33.435, lng: -112.09 },
      { lat: 33.462, lng: -112.058 },
    ],
    polygonCoordinates: [
      [33.438, -112.088],
      [33.46, -112.088],
      [33.46, -112.06],
      [33.438, -112.06],
    ],
    totalAreaKm2: 4.8,
    population: 48600,
    vulnerablePopulation: 22400,
    baselinePeakTemp: 43.6,
    baselineAvgTemp: 38.8,
    currentHeatRisk: 89,
    riskLevel: "EXTREME",
    currentCanopyCover: 8.4,
    currentImperviousCover: 76.2,
    gridPoints: generateGrid(33.4484, -112.074, 43.6),
    diurnalCycle: [
      { hour: 0, temp: 33.2, heatIndex: 34.0 },
      { hour: 4, temp: 30.5, heatIndex: 31.0 },
      { hour: 8, temp: 36.1, heatIndex: 37.2 },
      { hour: 12, temp: 41.8, heatIndex: 43.1 },
      { hour: 14, temp: 43.6, heatIndex: 45.4 },
      { hour: 16, temp: 43.2, heatIndex: 44.8 },
      { hour: 18, temp: 40.5, heatIndex: 41.6 },
      { hour: 21, temp: 36.8, heatIndex: 37.5 },
    ],
  },
  {
    id: "miami-brickell",
    name: "Miami Brickell & Little Havana",
    city: "Miami",
    state: "FL",
    center: { lat: 25.7617, lng: -80.1918 },
    zoom: 15,
    bounds: [
      { lat: 25.75, lng: -80.205 },
      { lat: 25.775, lng: -80.18 },
    ],
    polygonCoordinates: [
      [25.752, -80.202],
      [25.773, -80.202],
      [25.773, -80.182],
      [25.752, -80.182],
    ],
    totalAreaKm2: 3.9,
    population: 54200,
    vulnerablePopulation: 28900,
    baselinePeakTemp: 37.8,
    baselineAvgTemp: 34.2,
    currentHeatRisk: 84,
    riskLevel: "HIGH",
    currentCanopyCover: 12.1,
    currentImperviousCover: 81.5,
    gridPoints: generateGrid(25.7617, -80.1918, 37.8),
    diurnalCycle: [
      { hour: 0, temp: 28.5, heatIndex: 32.8 },
      { hour: 4, temp: 27.2, heatIndex: 30.5 },
      { hour: 8, temp: 31.4, heatIndex: 36.2 },
      { hour: 12, temp: 36.5, heatIndex: 43.8 },
      { hour: 14, temp: 37.8, heatIndex: 46.2 },
      { hour: 16, temp: 37.1, heatIndex: 44.7 },
      { hour: 18, temp: 34.2, heatIndex: 40.1 },
      { hour: 21, temp: 30.8, heatIndex: 35.6 },
    ],
  },
  {
    id: "las-vegas-downtown",
    name: "Las Vegas Downtown & Arts District",
    city: "Las Vegas",
    state: "NV",
    center: { lat: 36.1699, lng: -115.1398 },
    zoom: 15,
    bounds: [
      { lat: 36.155, lng: -115.155 },
      { lat: 36.185, lng: -115.125 },
    ],
    polygonCoordinates: [
      [36.158, -115.152],
      [36.182, -115.152],
      [36.182, -115.128],
      [36.158, -115.128],
    ],
    totalAreaKm2: 4.2,
    population: 36800,
    vulnerablePopulation: 17300,
    baselinePeakTemp: 42.9,
    baselineAvgTemp: 38.1,
    currentHeatRisk: 86,
    riskLevel: "EXTREME",
    currentCanopyCover: 6.2,
    currentImperviousCover: 79.4,
    gridPoints: generateGrid(36.1699, -115.1398, 42.9),
    diurnalCycle: [
      { hour: 0, temp: 32.1, heatIndex: 32.5 },
      { hour: 4, temp: 29.8, heatIndex: 29.8 },
      { hour: 8, temp: 35.4, heatIndex: 35.8 },
      { hour: 12, temp: 41.2, heatIndex: 42.0 },
      { hour: 14, temp: 42.9, heatIndex: 44.1 },
      { hour: 16, temp: 42.4, heatIndex: 43.5 },
      { hour: 18, temp: 39.7, heatIndex: 40.2 },
      { hour: 21, temp: 35.6, heatIndex: 36.0 },
    ],
  },
  {
    id: "la-skidrow-dtla",
    name: "Los Angeles Skid Row & DTLA Fashion District",
    city: "Los Angeles",
    state: "CA",
    center: { lat: 34.0438, lng: -118.2452 },
    zoom: 15,
    bounds: [
      { lat: 34.032, lng: -118.26 },
      { lat: 34.055, lng: -118.23 },
    ],
    polygonCoordinates: [
      [34.035, -118.258],
      [34.052, -118.258],
      [34.052, -118.232],
      [34.035, -118.232],
    ],
    totalAreaKm2: 3.5,
    population: 62000,
    vulnerablePopulation: 39500,
    baselinePeakTemp: 38.6,
    baselineAvgTemp: 34.8,
    currentHeatRisk: 93,
    riskLevel: "EXTREME",
    currentCanopyCover: 4.8,
    currentImperviousCover: 86.0,
    gridPoints: generateGrid(34.0438, -118.2452, 38.6),
    diurnalCycle: [
      { hour: 0, temp: 24.2, heatIndex: 24.8 },
      { hour: 4, temp: 21.8, heatIndex: 22.0 },
      { hour: 8, temp: 28.5, heatIndex: 29.2 },
      { hour: 12, temp: 36.4, heatIndex: 38.1 },
      { hour: 14, temp: 38.6, heatIndex: 41.2 },
      { hour: 16, temp: 37.9, heatIndex: 40.0 },
      { hour: 18, temp: 32.8, heatIndex: 34.2 },
      { hour: 21, temp: 27.5, heatIndex: 28.1 },
    ],
  },
  {
    id: "austin-eastside",
    name: "Austin East 6th & Saltillo Corridor",
    city: "Austin",
    state: "TX",
    center: { lat: 30.2642, lng: -97.7282 },
    zoom: 15,
    bounds: [
      { lat: 30.25, lng: -97.745 },
      { lat: 30.278, lng: -97.712 },
    ],
    polygonCoordinates: [
      [30.252, -97.742],
      [30.275, -97.742],
      [30.275, -97.715],
      [30.252, -97.715],
    ],
    totalAreaKm2: 4.1,
    population: 41200,
    vulnerablePopulation: 19800,
    baselinePeakTemp: 40.2,
    baselineAvgTemp: 36.0,
    currentHeatRisk: 81,
    riskLevel: "HIGH",
    currentCanopyCover: 14.5,
    currentImperviousCover: 72.8,
    gridPoints: generateGrid(30.2642, -97.7282, 40.2),
    diurnalCycle: [
      { hour: 0, temp: 28.1, heatIndex: 30.2 },
      { hour: 4, temp: 25.4, heatIndex: 26.8 },
      { hour: 8, temp: 31.9, heatIndex: 35.1 },
      { hour: 12, temp: 38.2, heatIndex: 42.6 },
      { hour: 14, temp: 40.2, heatIndex: 45.1 },
      { hour: 16, temp: 39.8, heatIndex: 44.3 },
      { hour: 18, temp: 36.5, heatIndex: 39.8 },
      { hour: 21, temp: 31.2, heatIndex: 33.5 },
    ],
  },
];

export const SMART_TREE_CANDIDATES: Record<string, SmartTreeCandidate[]> = {
  "phoenix-downtown": [
    {
      id: "tree-phx-1",
      lat: 33.4495,
      lng: -112.0762,
      priorityScore: 9.8,
      coolingPotential: "EXTREME",
      estimatedCost: 1450,
      nearbyPopulation: 3420,
      vulnerabilityIndex: 88,
      surfaceType: "Sidewalk Corridor",
      existingCanopyPercent: 4.2,
      recommendedSpecies: "Desert Ironwood (Olneya tesota)",
      selected: true,
    },
    {
      id: "tree-phx-2",
      lat: 33.4472,
      lng: -112.0728,
      priorityScore: 9.5,
      coolingPotential: "EXTREME",
      estimatedCost: 1600,
      nearbyPopulation: 2980,
      vulnerabilityIndex: 91,
      surfaceType: "Transit Island",
      existingCanopyPercent: 3.1,
      recommendedSpecies: "Thornless Mesquite (Prosopis)",
      selected: true,
    },
    {
      id: "tree-phx-3",
      lat: 33.4512,
      lng: -112.0715,
      priorityScore: 9.1,
      coolingPotential: "HIGH",
      estimatedCost: 1200,
      nearbyPopulation: 2410,
      vulnerabilityIndex: 78,
      surfaceType: "School Perimeter",
      existingCanopyPercent: 7.5,
      recommendedSpecies: "Palo Verde (Parkinsonia)",
      selected: true,
    },
    {
      id: "tree-phx-4",
      lat: 33.4458,
      lng: -112.0775,
      priorityScore: 8.7,
      coolingPotential: "HIGH",
      estimatedCost: 1350,
      nearbyPopulation: 1890,
      vulnerabilityIndex: 82,
      surfaceType: "Pedestrian Plaza",
      existingCanopyPercent: 6.0,
      recommendedSpecies: "Desert Willow (Chilopsis linearis)",
      selected: true,
    },
    {
      id: "tree-phx-5",
      lat: 33.4528,
      lng: -112.0754,
      priorityScore: 8.3,
      coolingPotential: "HIGH",
      estimatedCost: 1100,
      nearbyPopulation: 1650,
      vulnerabilityIndex: 74,
      surfaceType: "Parking Buffer",
      existingCanopyPercent: 8.2,
      recommendedSpecies: "Sweet Acacia (Vachellia farnesiana)",
      selected: false,
    },
    {
      id: "tree-phx-6",
      lat: 33.4441,
      lng: -112.0702,
      priorityScore: 7.9,
      coolingPotential: "MEDIUM",
      estimatedCost: 1250,
      nearbyPopulation: 1420,
      vulnerabilityIndex: 69,
      surfaceType: "Sidewalk Corridor",
      existingCanopyPercent: 11.4,
      recommendedSpecies: "Desert Ironwood",
      selected: false,
    },
  ],
  "miami-brickell": [
    {
      id: "tree-mia-1",
      lat: 25.7635,
      lng: -80.1935,
      priorityScore: 9.6,
      coolingPotential: "EXTREME",
      estimatedCost: 1550,
      nearbyPopulation: 4100,
      vulnerabilityIndex: 84,
      surfaceType: "Transit Island",
      existingCanopyPercent: 5.5,
      recommendedSpecies: "Live Oak (Quercus virginiana)",
      selected: true,
    },
    {
      id: "tree-mia-2",
      lat: 25.7598,
      lng: -80.1895,
      priorityScore: 9.2,
      coolingPotential: "HIGH",
      estimatedCost: 1400,
      nearbyPopulation: 3650,
      vulnerabilityIndex: 86,
      surfaceType: "Pedestrian Plaza",
      existingCanopyPercent: 7.2,
      recommendedSpecies: "Gumbo Limbo (Bursera simaruba)",
      selected: true,
    },
    {
      id: "tree-mia-3",
      lat: 25.7651,
      lng: -80.1902,
      priorityScore: 8.9,
      coolingPotential: "HIGH",
      estimatedCost: 1300,
      nearbyPopulation: 2900,
      vulnerabilityIndex: 79,
      surfaceType: "Sidewalk Corridor",
      existingCanopyPercent: 9.0,
      recommendedSpecies: "Mahogany (Swietenia mahagoni)",
      selected: true,
    },
  ],
  "las-vegas-downtown": [
    {
      id: "tree-lv-1",
      lat: 36.1712,
      lng: -115.1415,
      priorityScore: 9.7,
      coolingPotential: "EXTREME",
      estimatedCost: 1650,
      nearbyPopulation: 3100,
      vulnerabilityIndex: 90,
      surfaceType: "Pedestrian Plaza",
      existingCanopyPercent: 3.2,
      recommendedSpecies: "Southern Live Oak (Desert adapted)",
      selected: true,
    },
    {
      id: "tree-lv-2",
      lat: 36.1685,
      lng: -115.1382,
      priorityScore: 9.3,
      coolingPotential: "HIGH",
      estimatedCost: 1400,
      nearbyPopulation: 2750,
      vulnerabilityIndex: 85,
      surfaceType: "Sidewalk Corridor",
      existingCanopyPercent: 4.8,
      recommendedSpecies: "Desert Willow",
      selected: true,
    },
  ],
  "la-skidrow-dtla": [
    {
      id: "tree-la-1",
      lat: 34.0452,
      lng: -118.2468,
      priorityScore: 9.9,
      coolingPotential: "EXTREME",
      estimatedCost: 1800,
      nearbyPopulation: 5800,
      vulnerabilityIndex: 98,
      surfaceType: "Sidewalk Corridor",
      existingCanopyPercent: 1.8,
      recommendedSpecies: "Coast Live Oak & Sycamore",
      selected: true,
    },
    {
      id: "tree-la-2",
      lat: 34.0421,
      lng: -118.2435,
      priorityScore: 9.7,
      coolingPotential: "EXTREME",
      estimatedCost: 1750,
      nearbyPopulation: 5100,
      vulnerabilityIndex: 96,
      surfaceType: "Transit Island",
      existingCanopyPercent: 2.2,
      recommendedSpecies: "London Plane Tree",
      selected: true,
    },
  ],
  "austin-eastside": [
    {
      id: "tree-atx-1",
      lat: 30.2655,
      lng: -97.7295,
      priorityScore: 9.4,
      coolingPotential: "HIGH",
      estimatedCost: 1350,
      nearbyPopulation: 2800,
      vulnerabilityIndex: 82,
      surfaceType: "Sidewalk Corridor",
      existingCanopyPercent: 8.5,
      recommendedSpecies: "Cedar Elm & Texas Red Oak",
      selected: true,
    },
  ],
};

export const COOLING_CORRIDORS: Record<string, CoolingCorridor[]> = {
  "phoenix-downtown": [
    {
      id: "corridor-phx-1",
      name: "Central Ave Shaded Transit Spine",
      startPoint: [33.441, -112.074],
      endPoint: [33.458, -112.074],
      pathCoordinates: [
        [33.441, -112.074],
        [33.446, -112.074],
        [33.452, -112.074],
        [33.458, -112.074],
      ],
      lengthMeters: 1950,
      connectedGreenSpaces: ["Civic Space Park", "Margaret T. Hance Park"],
      peopleReached: 18400,
      estimatedCost: 680000,
      modeledCooling: 2.3,
    },
    {
      id: "corridor-phx-2",
      name: "Van Buren East-West Green Connector",
      startPoint: [33.451, -112.085],
      endPoint: [33.451, -112.062],
      pathCoordinates: [
        [33.451, -112.085],
        [33.451, -112.074],
        [33.451, -112.062],
      ],
      lengthMeters: 2150,
      connectedGreenSpaces: ["Heritage Square", "Civic Space Park"],
      peopleReached: 15200,
      estimatedCost: 740000,
      modeledCooling: 2.1,
    },
  ],
  "miami-brickell": [
    {
      id: "corridor-mia-1",
      name: "Brickell Bay Dr Coastal Shaded Promenade",
      startPoint: [25.755, -80.189],
      endPoint: [25.771, -80.189],
      pathCoordinates: [
        [25.755, -80.189],
        [25.762, -80.189],
        [25.771, -80.189],
      ],
      lengthMeters: 1800,
      connectedGreenSpaces: ["Brickell Park", "Simpson Park"],
      peopleReached: 22100,
      estimatedCost: 620000,
      modeledCooling: 1.9,
    },
  ],
  "las-vegas-downtown": [
    {
      id: "corridor-lv-1",
      name: "Fremont Arts Cooling Arterial",
      startPoint: [36.162, -115.148],
      endPoint: [36.175, -115.132],
      pathCoordinates: [
        [36.162, -115.148],
        [36.168, -115.14],
        [36.175, -115.132],
      ],
      lengthMeters: 1750,
      connectedGreenSpaces: ["Arts District Plaza", "Downtown Container Park"],
      peopleReached: 14600,
      estimatedCost: 590000,
      modeledCooling: 2.0,
    },
  ],
  "la-skidrow-dtla": [
    {
      id: "corridor-la-1",
      name: "San Pedro & 6th Vulnerability Oasis Spine",
      startPoint: [34.038, -118.246],
      endPoint: [34.049, -118.244],
      pathCoordinates: [
        [34.038, -118.246],
        [34.044, -118.245],
        [34.049, -118.244],
      ],
      lengthMeters: 1300,
      connectedGreenSpaces: ["Gladys Park", "San Julian Park"],
      peopleReached: 28900,
      estimatedCost: 540000,
      modeledCooling: 2.4,
    },
  ],
  "austin-eastside": [
    {
      id: "corridor-atx-1",
      name: "Plaza Saltillo to Lady Bird Lake Green Link",
      startPoint: [30.258, -97.726],
      endPoint: [30.271, -97.729],
      pathCoordinates: [
        [30.258, -97.726],
        [30.264, -97.728],
        [30.271, -97.729],
      ],
      lengthMeters: 1550,
      connectedGreenSpaces: ["Plaza Saltillo", "Edward Rendon Sr. Park"],
      peopleReached: 16800,
      estimatedCost: 510000,
      modeledCooling: 1.8,
    },
  ],
};

export const VERIFICATION_LOGS: Record<string, VerificationRecord[]> = {
  "phoenix-downtown": [
    {
      id: "v-phx-101",
      timestamp: "2026-06-15 14:00",
      interventionStage: "BASELINE",
      predictedCooling: 0,
      observedCooling: 0,
      modelErrorDelta: 0,
      fortyguardActivityId: "fg_act_89f02a11",
      confidenceCalibration: 94,
      driftTrend: "STABLE",
      notes: "Pre-intervention baseline telemetry logged from FortyGuard thermal grid.",
    },
    {
      id: "v-phx-102",
      timestamp: "2026-07-20 14:00",
      interventionStage: "PLANNED",
      predictedCooling: 2.1,
      observedCooling: 0,
      modelErrorDelta: 2.1,
      fortyguardActivityId: "fg_act_910b3c44",
      confidenceCalibration: 86,
      driftTrend: "STABLE",
      notes: "Phase 1 tree planting underway on 24 candidate sites along Central Ave.",
    },
    {
      id: "v-phx-103",
      timestamp: "2026-08-28 14:00",
      interventionStage: "OBSERVED_POST",
      predictedCooling: 2.1,
      observedCooling: 1.85,
      modelErrorDelta: 0.25,
      fortyguardActivityId: "fg_act_948f7e90",
      confidenceCalibration: 91,
      driftTrend: "CONVERGING",
      notes: "Post-implementation FortyGuard satellite overpass confirmed 1.85°C cooling. Model error delta is only 0.25°C within 95% CI.",
    },
  ],
};
