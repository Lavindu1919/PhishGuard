export function calculateRisk(indicators) {
    const total = indicators.reduce((sum, i) => sum + i.points, 0);
    const riskScore = Math.min(100, total);

    let riskLevel = "LOW";
    if (riskScore >= 70) riskLevel = "CRITICAL";
    else if (riskScore >= 40) riskLevel = "HIGH";
    else if (riskScore >= 20) riskLevel = "MEDIUM";

    return { riskScore, riskLevel };
}