function calculate() {
    const urlParams = new URLSearchParams(window.location.search);
    const crop = urlParams.get("origin");
    const profile = cropEconomicsProfiles[crop];

    let landSize = parseFloat(document.getElementById("land-size").value);
    const measurementType = document.getElementById("measurement-type").value;

    if (Number.isNaN(landSize) || !measurementType) {
        alert("Please enter land size and measurement type.");
        return false;
    }

    if (!profile) {
        alert("Crop data not found.");
        return false;
    }

    if (measurementType === "bigha") {
        landSize = landSize * 0.619;
    } else if (measurementType === "hectare") {
        landSize = landSize * 2.47105;
    }

    const grossRevenue = landSize * profile.yieldPerAcre * profile.pricePerUnit;
    
    // Realistic enterprise budget calculation
    const variableCost = landSize * profile.costPerAcre;
    const fixedCosts = variableCost * 0.25; // Overhead, machinery depreciation, land lease
    const marketingCosts = grossRevenue * 0.05; // Transport and market fees
    const riskFactor = grossRevenue * 0.05; // Post-harvest loss and weather risk
    
    const totalCost = variableCost + fixedCosts + marketingCosts + riskFactor;
    const totalProfit = grossRevenue - totalCost;

    document.getElementById("total-cost").value = totalCost.toFixed(2);
    document.getElementById("total-profit").value = totalProfit.toFixed(2);

    return false;
}

const cropEconomicsProfiles = {
    Wheat: { yieldPerAcre: 18, pricePerUnit: 2425, costPerAcre: 22000 },
    "Winter Wheat": { yieldPerAcre: 17, pricePerUnit: 2425, costPerAcre: 21500 },
    Soybeans: { yieldPerAcre: 8, pricePerUnit: 5328, costPerAcre: 15000 },
    Corn: { yieldPerAcre: 24, pricePerUnit: 2400, costPerAcre: 26000 },
    Rice: { yieldPerAcre: 22, pricePerUnit: 2369, costPerAcre: 30000 },
    Mustard: { yieldPerAcre: 7, pricePerUnit: 5950, costPerAcre: 18000 },
    Sunflower: { yieldPerAcre: 4, pricePerUnit: 7721, costPerAcre: 14000 },
    Tomato: { yieldPerAcre: 100, pricePerUnit: 1500, costPerAcre: 30000 },
    Carrot: { yieldPerAcre: 200, pricePerUnit: 1200, costPerAcre: 50000 },
    Rose: { yieldPerAcre: 80, pricePerUnit: 2500, costPerAcre: 90000 }
};
