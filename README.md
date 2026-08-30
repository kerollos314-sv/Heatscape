# HeatScape AI — AI-Powered Urban Heat Action Engine
### FortyGuard Hackathon 2026 • Track 1: Resilient Cities & Infrastructure

> **"FortyGuard tells cities where heat is. HeatScape tells them what to change."**

HeatScape AI is an AI-powered urban climate decision system that bridges hyperlocal thermal satellite intelligence with geospatial urban morphology, machine learning heat-driver attribution (SHAP), surrogate intervention modeling, multi-objective Pareto optimization, and natural language AI agent orchestration.

---

## 🧭 The Core 6-Step Decision Loop

HeatScape operationalizes the complete municipal climate resilience workflow:

```mermaid
graph LR
    A["01. MEASURE<br/>(FortyGuard Telemetry)"] --> B["02. EXPLAIN<br/>(SHAP Cause Engine)"]
    B --> C["03. SIMULATE<br/>(Surrogate ML Sandbox)"]
    C --> D["04. OPTIMIZE<br/>(Pareto Frontier)"]
    D --> E["05. ACT<br/>(Spatial Tree Blueprint)"]
    E --> F["06. VERIFY<br/>(Closed-Loop Calibration)"]
```

1. **01. MEASURE (Heat Intelligence)**: Ingests FortyGuard 30m multispectral thermal telemetry, surface peak temperatures, and 24-hour diurnal curves across US metropolitan heat hotspots (*Phoenix Downtown, Miami Brickell, Las Vegas Downtown, LA Skid Row/DTLA, Austin Eastside*).
2. **02. EXPLAIN (Heat Cause Engine)**: Computes SHAP (SHapley Additive exPlanations) feature attribution to explain *why* an area is hot (*Vegetation deficit %, Impervious surface %, Street canyon aspect ratio H/W, Sky View Factor SVF, Anthropogenic heat*).
3. **03. SIMULATE (Design Future)**: Real-time intervention levers (*Tree Canopy +%, Cool Pavement +%, Shaded Corridors, Tensile Shade Sails, Cool Roofs*) with an **Interactive Draggable Before/After Split Screen**.
4. **04. OPTIMIZE (Pareto Frontier)**: Multi-objective NSGA-II genetic algorithm evaluating thousands of candidate scenarios under municipal budget constraints ($500K – $5M+) to produce non-dominated solutions (*Low Cost, Best Balance, Max Cooling, Equity Priority*).
5. **05. ACT (Recommended Spatial Blueprint)**: Spatial deployment blueprint with candidate tree planting sites (clustered & ranked by priority score, microclimate potential, species selection, and nearby population) and connected cooling corridor links.
6. **06. VERIFY (Closed-Loop Calibration)**: Continuous satellite overpass monitoring comparing predicted vs observed FortyGuard telemetry (*e.g., -2.10°C predicted vs -1.85°C observed, 0.25°C error delta within 95% CI*).

---

## ⚡ Active API Integrations

### 1. FortyGuard Thermal Intelligence API
- **Endpoints Integrated**:
  - `POST /v1/heatmap`: GeoJSON polygon bounding box, 30m micro-raster grid, layer requests.
  - `POST /v1/env_params`: Real-time ambient solar irradiance (1,020 W/m²), ambient 24h mean temp, relative humidity, surface albedo (0.14 SRI), boundary wind vectors.
  - `GET /v1/status/{activity_id}`: Asynchronous activity status checking and telemetry validation.
- **Dedicated FortyGuard Live Console (`FortyGuardModal.tsx`)**: Click the **`FortyGuard API`** pill in the top-right of the map to view real-time request payloads, status polling, and environmental variables.

### 2. Google Gemini AI Flash Lite Model
- **Model**: `gemini-2.0-flash-lite` (with fallback to `gemini-1.5-flash`)
- **Role**: Powers the **"Ask HeatScape"** AI Agent command center. Parses natural language prompts (e.g., *"Reduce heat exposure with a $2M budget prioritizing vulnerable seniors"*), executes 5-stage automated reasoning traces (`[PLAN]`, `[DATA]`, `[ANALYSIS]`, `[OPTIMIZATION]`, `[RECOMMENDATION]`), and applies optimal plans directly to the spatial map.

---

## 🎨 Professional Design System & UI/UX

Built according to the **HeatScape Dark Scientific Command-Center Specification**:
- **Canvas / Background**: `#081018`
- **Surfaces**: `#0D1721`, `#12212D`, `#172A38`
- **Primary Accent (Climate Teal)**: `#31D7C4`
- **Secondary Accent (Electric Blue)**: `#4AA8FF`
- **7-Stop Scientific Sequential Heat Scale**:
  `30°C` Cool Blue-Teal (`#284C63`) → `#347B82` → `#46B7A4` → `#E0C35C` → `#F39A4B` → `#EB5C45` → `45°C` Extreme Crimson (`#C92F4B`)
- **Typography**: Inter (UI) & JetBrains Mono (Data, Coordinates, Confidence & Telemetry)

---

## 🌟 Interactive Features & Capabilities

| Module | Features & Capabilities |
| :--- | :--- |
| **High-Definition Heat Map** | 144 spatial micro-zones (12×12 grid), smooth continuous Gaussian raster interpolation, **`Smooth`**, **`30m Grid`**, and **`Contours`** display modes, in-map **Opacity Slider** (30%–100%), and **Temperature Labels** toggle. |
| **Interactive Drag & Zoom** | Smooth mouse drag to pan across the district, mouse wheel smooth zoom, and double-click to center. |
| **Interactive Probe Tooltip** | Hover over any hotspot to inspect exact temperature (°C / °F), canopy %, impervious surface %, street canyon H/W ratio, SVF, population density, and CDC Social Vulnerability Index (SVI). |
| **Before / After Split Slider** | Draggable split screen divider dynamically recalculating and rendering the real-time thermal transformation between baseline and future scenario. |
| **Multi-Objective Pareto Chart** | 2D trade-off scatter plot (Cost vs Modeled Cooling) with interactive clickable non-dominated solution cards. |
| **Smart Tree Placement Roster** | Candidate planting pins with desert-adapted species (*Desert Ironwood, Live Oak, Palo Verde, Thornless Mesquite*), priority scoring (1–10), and nearby population reach. |
| **Cooling Corridor Vector Mode** | Shaded green spines connecting civic parks, pedestrian plazas, and transit hubs. |
| **Climate Equity View** | Environmental justice assessment overlay directing cooling investments to high-risk demographic zones. |
| **Verify & Monitoring Loop** | Telemetry logs tracking predicted vs observed satellite overpass readings and model calibration drift. |
| **Executive Action Report** | One-click printable PDF report with executive summary, SHAP findings, budget allocation, and data provenance. |

---

## 📁 Repository Structure

```text
fgpr/
├── .env.example                      # Example environment variables template
├── package.json                      # Next.js dependencies (React 18, Recharts, Lucide)
├── tsconfig.json                     # TypeScript configuration
├── tailwind.config.js                # Design system tokens (colors, fonts, shadows)
├── postcss.config.js                 # PostCSS setup
├── next.config.js                    # Next.js configuration
├── README.md                         # Project documentation
│
├── src/
│   ├── types/
│   │   └── index.ts                  # TypeScript interfaces (District, GridPoint, Solution, etc.)
│   ├── lib/
│   │   ├── data/
│   │   │   └── districts.ts          # US hotspot datasets (Phoenix, Miami, LV, LA, Austin)
│   │   ├── ml/
│   │   │   ├── heatCauseEngine.ts    # SHAP feature attribution & canyon diagnostics
│   │   │   ├── surrogateModel.ts     # Surrogate ML regression & confidence intervals
│   │   │   └── paretoOptimizer.ts    # Multi-objective Pareto optimization engine
│   │   └── services/
│   │       ├── fortyguard.ts         # FortyGuard API client & activity polling
│   │       ├── geminiService.ts      # Gemini 2.0 Flash Lite AI client
│   │       └── agentEngine.ts        # AI Agent 5-stage reasoning orchestrator
│   ├── styles/
│   │   └── globals.css               # Design tokens, scrollbars, print stylesheet
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Header.tsx            # Top header with FortyGuard status & district switch
│   │   │   └── Sidebar.tsx           # 6-step loop navigation sidebar
│   │   ├── map/
│   │   │   └── HeatMapCanvas.tsx     # High-definition canvas thermal renderer & split slider
│   │   ├── modals/
│   │   │   └── FortyGuardModal.tsx   # Live FortyGuard API console & telemetry inspector
│   │   ├── views/
│   │   │   ├── LandingHero.tsx       # Landing page hero visualizer
│   │   │   ├── OverviewView.tsx      # Overview situational dashboard
│   │   │   ├── MeasureView.tsx       # FortyGuard thermal layer & diurnal playback
│   │   │   ├── ExplainView.tsx       # "Why is it hot?" Heat Cause Engine
│   │   │   ├── SimulateView.tsx      # "Design Future" intervention sandbox
│   │   │   ├── OptimizeView.tsx      # Multi-objective Pareto frontier view
│   │   │   ├── ActView.tsx           # Action plan & smart tree placement blueprint
│   │   │   ├── EquityView.tsx        # Climate equity & vulnerability overlay
│   │   │   ├── VerifyView.tsx        # Closed-loop monitoring & recalibration
│   │   │   └── ReportModal.tsx       # Executive Climate Action Report (PDF export)
│   │   ├── agent/
│   │   │   └── AgentCommandCenter.tsx # "Ask HeatScape" AI Agent drawer
│   │   └── ui/
│   │       └── ProvenanceTag.tsx     # Standardized scientific provenance badges
│   └── pages/
│       ├── _app.tsx                  # Global Next.js app wrapper
│       ├── _document.tsx             # HTML head, fonts (Inter & JetBrains Mono)
│       └── index.tsx                 # Main application state & loop coordinator
│
└── backend/                          # Optional Python FastAPI microservice
    ├── requirements.txt              # FastAPI, uvicorn, numpy, pandas, scikit-learn
    └── app/
        ├── main.py                   # FastAPI application & CORS setup
        ├── models/schemas.py         # Pydantic request/response schemas
        └── ml/surrogate_model.py     # Python ML surrogate impact model
```

---

## 🚀 Quick Start Guide

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher
- *(Optional)* **Python**: 3.10+ for backend microservice

### 1. Installation
```bash
# Clone the repository
git clone https://github.com/kerollos314-sv/Heatscape.git
cd Heatscape

# Install frontend dependencies
npm install --legacy-peer-deps
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local` and add your API keys:
```bash
cp .env.example .env.local
```
```env
FORTYGUARD_API_KEY=your_fortyguard_api_key_here
NEXT_PUBLIC_FORTYGUARD_API_KEY=your_fortyguard_api_key_here

GEMINI_API_KEY=your_gemini_api_key_here
NEXT_PUBLIC_GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-2.0-flash-lite
```

### 3. Run Frontend Development Server
```bash
npm run dev
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser.

### 4. *(Optional)* Run Python FastAPI Backend
```bash
pip install -r backend/requirements.txt
python -m uvicorn backend.app.main:app --port 8000 --reload
```

---

## 🧪 Scientific Integrity & Methodological Standards

HeatScape AI adheres to strict scientific communication standards:
1. **Explicit Data Labeling**: Directly observed FortyGuard satellite readings are demarcated with `FORTYGUARD` / `OBSERVED`, while counterfactual design projections carry `MODELLED` and `95% Confidence Intervals` (±0.3°C).
2. **Attribution vs Physical Causality**: SHAP feature importance is communicated as empirical microclimate drivers, not unconditional causality.
3. **Calibrated Physical Benchmarks**: Tree evapotranspiration, asphalt albedo elevation (SRI > 0.40), street canyon H/W aspect ratios, and Sky View Factors are calibrated against published microclimate literature (ENVI-met / WRF-UCM).

---

## 🏆 FortyGuard Hackathon Evaluation Criteria Alignment

- **Impact & Relevance (40%)**: Directly solves urban heat exposure and climate mortality by turning thermal raster data into actionable capital allocation blueprints.
- **Technical Execution (35%)**: Clean Next.js + TypeScript architecture, high-definition canvas thermal rendering engine, live FortyGuard API & Gemini Flash Lite integration, multi-objective Pareto optimization, and closed-loop satellite verification.
- **Innovation (15%)**: Signature interactive Before/After split comparison slider, AI agent orchestration with step-by-step reasoning traces, and equity-adjusted optimization.
- **Communication (10%)**: Dark command-center aesthetic, clear provenance badges, and one-click printable executive action reports.

---

## 📄 License
MIT License • Built with pride for the **FortyGuard Hackathon 2026**.
