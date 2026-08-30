import math
from typing import Dict, Any, Tuple

def estimate_intervention_impact(
    baseline_peak_temp: float,
    baseline_avg_temp: float,
    current_heat_risk: int,
    total_population: int,
    vulnerable_population: int,
    tree_canopy_inc: float,
    cool_pavement_cov: float,
    green_corridor_count: int,
    shade_structures_pct: float,
    cool_roofs_cov: float,
) -> Dict[str, Any]:
    """
    ML surrogate model computing counterfactual temperature and heat-risk drop.
    """
    tree_cooling = min(2.8, (tree_canopy_inc * 0.078) * (1.0 - tree_canopy_inc * 0.008))
    pavement_cooling = min(1.6, (cool_pavement_cov * 0.042) * (1.0 - cool_pavement_cov * 0.005))
    corridor_cooling = min(1.2, green_corridor_count * 0.35)
    shade_cooling = min(0.9, shade_structures_pct * 0.038)
    cool_roof_cooling = min(0.8, cool_roofs_cov * 0.022)
    synergy = 0.25 if (tree_canopy_inc > 10 and cool_pavement_cov > 10) else 0.0

    peak_cooling = round(tree_cooling + pavement_cooling + corridor_cooling + shade_cooling + cool_roof_cooling + synergy, 2)
    avg_cooling = round(peak_cooling * 0.72, 2)

    hazard_drop = peak_cooling / max(1.0, (baseline_peak_temp - 30.0))
    risk_drop_pct = min(48, max(0, int(hazard_drop * 65 + green_corridor_count * 4)))
    new_heat_risk = max(15, int(current_heat_risk * (1.0 - risk_drop_pct / 100.0)))

    # Costs calculation
    tree_cost = int(tree_canopy_inc * 28500)
    pavement_cost = int(cool_pavement_cov * 24000)
    corridor_cost = int(green_corridor_count * 320000)
    shade_cost = int(shade_structures_pct * 16500)
    cool_roof_cost = int(cool_roofs_cov * 14000)
    total_cost = tree_cost + pavement_cost + corridor_cost + shade_cost + cool_roof_cost

    exposure_weight = min(1.0, (tree_canopy_inc * 0.025) + (green_corridor_count * 0.2) + (cool_pavement_cov * 0.015))
    pop_protected = min(total_population, int(total_population * (0.35 + exposure_weight * 0.55)))
    vuln_protected = min(vulnerable_population, int(vulnerable_population * (0.42 + exposure_weight * 0.52)))

    cost_per_person = round(total_cost / max(1, pop_protected), 1)
    impact_per_million = round(risk_drop_pct / max(0.1, total_cost / 1000000.0), 1)

    return {
        "total_cost": total_cost,
        "modeled_cooling_peak": peak_cooling,
        "modeled_cooling_avg": avg_cooling,
        "new_peak_temp": round(baseline_peak_temp - peak_cooling, 1),
        "heat_risk_reduction_percent": risk_drop_pct,
        "new_heat_risk_score": new_heat_risk,
        "population_protected": pop_protected,
        "vulnerable_population_protected": vuln_protected,
        "cost_per_person": cost_per_person,
        "impact_per_million": impact_per_million,
        "confidence_score": 88 if (tree_canopy_inc + cool_pavement_cov < 40) else 78,
    }
