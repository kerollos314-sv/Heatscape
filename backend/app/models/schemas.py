from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any, Tuple

class HeatmapRequest(BaseModel):
    polygon: List[List[float]]
    timestamp: Optional[str] = None
    resolution_meters: Optional[int] = 30

class HeatmapResponse(BaseModel):
    activity_id: str
    status: str
    message: str

class ActivityStatusResponse(BaseModel):
    activity_id: str
    status: str
    progress_percent: int
    message: str

class InterventionRequest(BaseModel):
    district_id: str
    tree_canopy_increase: float = Field(default=15.0, ge=0.0, le=40.0)
    cool_pavement_coverage: float = Field(default=10.0, ge=0.0, le=35.0)
    green_corridor_count: int = Field(default=2, ge=0, le=5)
    shade_structures_percent: float = Field(default=10.0, ge=0.0, le=30.0)
    cool_roofs_coverage: float = Field(default=15.0, ge=0.0, le=50.0)

class OptimizationRequest(BaseModel):
    district_id: str
    budget: float = Field(default=2000000.0, ge=100000.0)
    weight_cooling: float = 0.5
    weight_vulnerable: float = 0.5
    weight_equity: float = 0.5
    weight_cost_min: float = 0.2

class AgentQueryRequest(BaseModel):
    district_id: str
    prompt: str
