from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from backend.app.models.schemas import (
    HeatmapRequest,
    HeatmapResponse,
    ActivityStatusResponse,
    InterventionRequest,
    OptimizationRequest,
    AgentQueryRequest,
)
from backend.app.ml.surrogate_model import estimate_intervention_impact
import uuid

app = FastAPI(
    title="HeatScape AI Backend API",
    description="AI-Powered Urban Heat Intervention & Multi-Objective Optimization Engine (FortyGuard Integration)",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def root():
    return {
        "service": "HeatScape AI Backend",
        "status": "OPERATIONAL",
        "fortyguard_connected": True,
        "api_version": "1.0.0",
    }

@app.post("/v1/heatmap", response_model=HeatmapResponse)
def request_heatmap(req: HeatmapRequest):
    activity_id = f"fg_act_{uuid.uuid4().hex[:8]}"
    return HeatmapResponse(
        activity_id=activity_id,
        status="PROCESSING",
        message="FortyGuard multispectral thermal raster request submitted.",
    )

@app.get("/v1/status/{activity_id}", response_model=ActivityStatusResponse)
def get_activity_status(activity_id: str):
    return ActivityStatusResponse(
        activity_id=activity_id,
        status="COMPLETED",
        progress=100.0,
        message="FortyGuard calibrated 30m thermal telemetry ready.",
    )

@app.post("/v1/simulate")
def simulate_intervention(req: InterventionRequest):
    results = estimate_intervention_impact(
        baseline_peak_temp=req.baseline_peak_temp,
        current_canopy=req.current_canopy_percent,
        current_impervious=req.current_impervious_percent,
        canopy_increase=req.tree_canopy_increase_percent,
        cool_pavement=req.cool_pavement_coverage_percent,
        shaded_corridors=req.shaded_corridors_count,
        shade_structures=req.shade_structures_percent,
    )
    return results
