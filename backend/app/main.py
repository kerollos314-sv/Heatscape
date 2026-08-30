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
        progress_percent=100,
        message="Thermal intelligence calibrated with local urban morphology.",
    )

@app.post("/v1/simulate")
def simulate_interventions(req: InterventionRequest):
    # Simulated baseline metrics
    baseline_peak = 43.6 if req.district_id == "phoenix-downtown" else 37.8
    baseline_avg = 38.8 if req.district_id == "phoenix-downtown" else 34.2
    current_risk = 89 if req.district_id == "phoenix-downtown" else 84
    pop = 48600 if req.district_id == "phoenix-downtown" else 54200
    vuln_pop = 22400 if req.district_id == "phoenix-downtown" else 28900

    result = estimate_intervention_impact(
        baseline_peak_temp=baseline_peak,
        baseline_avg_temp=baseline_avg,
        current_heat_risk=current_risk,
        total_population=pop,
        vulnerable_population=vuln_pop,
        tree_canopy_inc=req.tree_canopy_increase,
        cool_pavement_cov=req.cool_pavement_coverage,
        green_corridor_count=req.green_corridor_count,
        shade_structures_pct=req.shade_structures_percent,
        cool_roofs_cov=req.cool_roofs_coverage,
    )
    return result

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)
