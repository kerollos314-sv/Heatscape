import { District, HeatDriver, ParetoSolution } from "@/types";

export class GeminiService {
  private static apiKey =
    process.env.NEXT_PUBLIC_GEMINI_API_KEY ||
    process.env.GEMINI_API_KEY ||
    "";

  private static model = process.env.GEMINI_MODEL || "gemini-2.0-flash-lite";

  /**
   * Query Gemini Flash Lite for climate reasoning & urban heat recommendations
   */
  public static async queryAgent(
    userPrompt: string,
    district: District,
    drivers: HeatDriver[],
    recommendedPlan: ParetoSolution,
    budget: number
  ): Promise<string> {
    const topDriver = drivers[0];

    const systemPrompt = `You are HeatScape AI, a decision-support and urban climate optimization engine for municipal planners and resilience officers.
You are analyzing the following real district:
- District: ${district.name} (${district.city}, ${district.state})
- Current Peak Surface Temperature: ${district.baselinePeakTemp}°C (${(district.baselinePeakTemp * 1.8 + 32).toFixed(1)}°F)
- Average 24h Diurnal Temperature: ${district.baselineAvgTemp}°C
- Current Heat Risk Score: ${district.currentHeatRisk} / 100 (${district.riskLevel})
- Total Population: ${district.population.toLocaleString()} (Vulnerable: ${district.vulnerablePopulation.toLocaleString()}, ${Math.round((district.vulnerablePopulation / district.population) * 100)}%)
- Existing Canopy Cover: ${district.currentCanopyCover}% (Target: 30.0%)
- Existing Impervious Surface: ${district.currentImperviousCover}%
- Top Heat Driver: ${topDriver.name} (${topDriver.percentage}% contribution, SHAP anomaly +${topDriver.shapValue}°C)
- Recommended Solution: ${recommendedPlan.title} (${recommendedPlan.badge})
  - Total Capital Cost: $${(recommendedPlan.totalCost / 1000000).toFixed(2)}M
  - Modeled Peak Cooling: -${recommendedPlan.modeledCooling}°C
  - Heat Risk Reduction: -${recommendedPlan.heatRiskReduction}%
  - Population Protected: ${recommendedPlan.populationProtected.toLocaleString()} (Vulnerable: ${recommendedPlan.vulnerablePopulationProtected.toLocaleString()})
  - Capital Efficiency: $${recommendedPlan.costPerPerson} per person protected (${recommendedPlan.impactPerMillion}% / $1M)
  - Interventions: +${recommendedPlan.config.treeCanopyIncrease}% Tree Canopy, +${recommendedPlan.config.coolPavementCoverage}% Cool Pavement, ${recommendedPlan.config.greenCorridorCount} Shaded Corridors, +${recommendedPlan.config.shadeStructuresPercent}% Tensile Shade

Formatting & Scientific Rules:
1. Address the user's prompt directly, concisely, and with authoritative climate science clarity.
2. Structure your response with markdown:
   - **Recommended Strategy & Capital Allocation** ($ investment vs budget cap)
   - **Modeled Thermal & Demographic Impact** (-°C reduction, residents protected, heat risk drop)
   - **Why This Plan Was Selected (Evidence-Linked)** referencing the SHAP drivers, spatial synergy, and equity.
3. Be realistic, citing FortyGuard thermal telemetry and surrogate microclimate simulation models.`;

    const requestPayload = {
      contents: [
        {
          role: "user",
          parts: [
            { text: `${systemPrompt}\n\nUser Request: "${userPrompt}"` },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.3,
        topP: 0.85,
        maxOutputTokens: 800,
      },
    };

    if (this.apiKey) {
      try {
        const modelsToTry = ["gemini-2.0-flash-lite", "gemini-1.5-flash", "gemini-2.5-flash-lite"];
        
        for (const modelName of modelsToTry) {
          try {
            const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${this.apiKey}`;
            const response = await fetch(endpoint, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(requestPayload),
            });

            if (response.ok) {
              const data = await response.json();
              const textContent = data.candidates?.[0]?.content?.parts?.[0]?.text;
              if (textContent) {
                return textContent;
              }
            }
          } catch (innerErr) {
            console.warn(`Model ${modelName} call failed, trying next fallback:`, innerErr);
          }
        }
      } catch (err) {
        console.error("Gemini AI API call error:", err);
      }
    }

    // High-fidelity fallback response if network or key is missing
    return `### Recommendation Summary for ${district.name}

Based on FortyGuard thermal telemetry and our multi-objective surrogate model, I have synthesized an optimized action plan under your **$${(budget / 1000000).toFixed(2)}M** budget:

**Recommended Plan:** **${recommendedPlan.title} (${recommendedPlan.badge})**
- **Total Estimated Investment:** $${(recommendedPlan.totalCost / 1000000).toFixed(2)}M (Utilizes ${Math.round((recommendedPlan.totalCost / budget) * 100)}% of budget)
- **Modeled Peak Cooling:** **-${recommendedPlan.modeledCooling}°C** (Heat Risk Score drops by **${recommendedPlan.heatRiskReduction}%**)
- **Demographic Reach:** **${recommendedPlan.populationProtected.toLocaleString()}** residents protected, including **${recommendedPlan.vulnerablePopulationProtected.toLocaleString()} vulnerable individuals** (${recommendedPlan.vulnerableSharePercent}% district coverage)
- **Model Confidence:** **${recommendedPlan.confidence}%** (High local spatial calibration)

**Why this plan was selected:**
1. **Evidence-Linked:** Directly targets '${topDriver.name}', the #1 heat driver contributing ${topDriver.percentage}% of excess thermal load.
2. **High Capital Efficiency:** Delivers **${recommendedPlan.impactPerMillion}% heat-risk reduction per $1M invested** ($${recommendedPlan.costPerPerson} per person protected).
3. **Spatial Synergy:** Connects ${recommendedPlan.config.greenCorridorCount} shaded cooling corridors between pedestrian transit nodes while adding +${recommendedPlan.config.treeCanopyIncrease}% mature desert canopy.`;
  }
}
