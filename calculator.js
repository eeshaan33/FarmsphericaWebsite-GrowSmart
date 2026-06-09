const cropsData = [
    { name:"Lettuce",       minSun:4,  plantsPerTray:16, yieldG:200, hydroMl:150, soilMl:800,  pricePerKg:60  },
    { name:"Spinach",       minSun:4,  plantsPerTray:16, yieldG:180, hydroMl:140, soilMl:750,  pricePerKg:40  },
    { name:"Mint",          minSun:3,  plantsPerTray:20, yieldG:150, hydroMl:100, soilMl:600,  pricePerKg:80  },
    { name:"Coriander",     minSun:3,  plantsPerTray:20, yieldG:120, hydroMl:100, soilMl:600,  pricePerKg:60  },
    { name:"Basil",         minSun:5,  plantsPerTray:16, yieldG:160, hydroMl:120, soilMl:650,  pricePerKg:120 },
    { name:"Cherry Tomato", minSun:8,  plantsPerTray:6,  yieldG:800, hydroMl:300, soilMl:1200, pricePerKg:80  },
    { name:"Chilli",        minSun:7,  plantsPerTray:8,  yieldG:400, hydroMl:250, soilMl:1100, pricePerKg:60  },
    { name:"Kale",          minSun:5,  plantsPerTray:12, yieldG:250, hydroMl:160, soilMl:850,  pricePerKg:100 }
];

// DOM Elements
const pills = document.querySelectorAll('.pill');
const lengthInput = document.getElementById('lengthInput');
const widthInput = document.getElementById('widthInput');
const sunlightSlider = document.getElementById('sunlightSlider');
const budgetSlider = document.getElementById('budgetSlider');
const sunlightLabel = document.getElementById('sunlightLabel');
const budgetLabel = document.getElementById('budgetLabel');

const growGrid = document.getElementById('growGrid');
const gridSummary = document.getElementById('gridSummary');
const cropsContainer = document.getElementById('cropsContainer');
const hydroBar = document.getElementById('hydroBar');
const soilBar = document.getElementById('soilBar');
const waterSummary = document.getElementById('waterSummary');

const groceryTicker = document.getElementById('groceryTicker');
const scoreCircle = document.getElementById('scoreCircle');
const scoreText = document.getElementById('scoreText');
const scoreLabel = document.getElementById('scoreLabel');

// Utility to update slider track styling
function updateSliderStyle(slider) {
    const val = (slider.value - slider.min) / (slider.max - slider.min) * 100;
    slider.style.setProperty('--val', `${val}%`);
}

// Event Listeners
pills.forEach(pill => {
    pill.addEventListener('click', () => {
        pills.forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        recalculate();
    });
});

[lengthInput, widthInput].forEach(input => {
    input.addEventListener('input', recalculate);
});

sunlightSlider.addEventListener('input', (e) => {
    sunlightLabel.textContent = `Sunlight Hours: ${e.target.value} hrs/day`;
    updateSliderStyle(e.target);
    recalculate();
});

budgetSlider.addEventListener('input', (e) => {
    budgetLabel.textContent = `Budget: ₹${e.target.value}`;
    updateSliderStyle(e.target);
    recalculate();
});

// Ticker Animation helper
let currentTickerValue = 0;
function animateValue(obj, start, end, duration) {
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        const current = Math.floor(progress * (end - start) + start);
        obj.innerHTML = current.toLocaleString();
        if (progress < 1) {
            window.requestAnimationFrame(step);
        } else {
            currentTickerValue = end; // cache the actual exact end
        }
    };
    window.requestAnimationFrame(step);
}

// Core Calculation Function
function recalculate() {
    const length = parseFloat(lengthInput.value) || 0;
    const width = parseFloat(widthInput.value) || 0;
    const sunlight = parseInt(sunlightSlider.value);
    const budget = parseInt(budgetSlider.value);

    // 1. Calculate Space & Capacity
    const usable_area = length * width * 0.0929 * 0.75; // sqft to sqm, 75% usable
    const num_trays = Math.floor(usable_area / 0.5); // assuming 0.5 sqm per tray
    
    // 2. Recommend Crops
    const availableCrops = cropsData.filter(c => c.minSun <= sunlight);
    
    // Suggest different plants based on available space
    let sortedCrops;
    if (num_trays <= 4) {
        // Tiny spaces (Windowsills, small balconies): Prioritize high-density small plants like herbs
        sortedCrops = availableCrops.sort((a, b) => b.plantsPerTray - a.plantsPerTray);
    } else if (num_trays <= 15) {
        // Medium spaces: Prioritize high-value premium crops
        sortedCrops = availableCrops.sort((a, b) => b.pricePerKg - a.pricePerKg);
    } else {
        // Large spaces (Terraces, large rooms): Prioritize bulk total yield per tray
        sortedCrops = availableCrops.sort((a, b) => (b.plantsPerTray * b.yieldG) - (a.plantsPerTray * a.yieldG));
    }

    const topCrops = sortedCrops.slice(0, 4);

    let averagePlantsPerTray = topCrops.length > 0 ? topCrops[0].plantsPerTray : 12;
    const total_plants = num_trays * averagePlantsPerTray;

    // --- Update Grid ---
    growGrid.innerHTML = '';
    const tilesToShow = Math.min(num_trays, 40);
    for (let i = 0; i < tilesToShow; i++) {
        const tile = document.createElement('div');
        tile.className = 'grow-tile';
        // stagger animation slightly
        tile.style.animationDelay = `${i * 0.02}s`;
        growGrid.appendChild(tile);
    }
    gridSummary.textContent = `You can fit ${num_trays} grow trays · ${total_plants} total plants`;

    // --- Update Crop Cards & Ticker ---
    cropsContainer.innerHTML = '';
    let totalGrocerySavings = 0;

    if (topCrops.length > 0 && num_trays > 0) {
        topCrops.forEach(crop => {
            const yieldKg = (num_trays * crop.plantsPerTray * crop.yieldG) / 1000;
            totalGrocerySavings += yieldKg * crop.pricePerKg;

            const card = document.createElement('div');
            card.className = 'crop-card';
            card.innerHTML = `
                <span class="crop-name">${crop.name}</span>
                <span class="crop-yield">~${yieldKg.toFixed(1)}kg/mo</span>
            `;
            cropsContainer.appendChild(card);
        });
    } else {
        cropsContainer.innerHTML = `<p style="color:var(--text-muted);font-size:14px;grid-column:1/-1;">Needs more space or sunlight to grow crops effectively.</p>`;
    }

    // Animate grocery savings ticker
    totalGrocerySavings = Math.round(totalGrocerySavings);
    animateValue(groceryTicker, currentTickerValue, totalGrocerySavings, 800);

    // --- Update Water Savings ---
    if (topCrops.length > 0 && total_plants > 0) {
        const topCrop = topCrops[0];
        const hydro_total = total_plants * topCrop.hydroMl * 30; // 30 days
        const soil_total = total_plants * topCrop.soilMl * 30;
        
        const saved = soil_total - hydro_total;
        const pct = Math.round((saved / soil_total) * 100) || 0;

        // update bars based on soil being 100%
        const hydroPct = (hydro_total / soil_total) * 100;
        hydroBar.style.width = `${hydroPct}%`;
        soilBar.style.width = `100%`;

        waterSummary.textContent = `You save ${(saved/1000).toLocaleString(undefined, {maximumFractionDigits:0})} litres/month (${pct}% less water)`;
    } else {
        hydroBar.style.width = `0%`;
        soilBar.style.width = `0%`;
        waterSummary.textContent = `You save 0 litres/month (0% less water)`;
    }

    // --- Update Efficiency Score ---
    const sunlight_score = (sunlight / 12) * 40;
    const space_score = Math.min(num_trays / 20, 1) * 40;
    const budget_score = Math.min(budget / 50000, 1) * 20;
    const score = Math.round(sunlight_score + space_score + budget_score);

    scoreText.textContent = score;

    // Circumference = 2 * pi * r = 2 * 3.14159 * 60 = 377
    const circumference = 377;
    const offset = circumference - (score / 100) * circumference;
    scoreCircle.style.strokeDashoffset = offset;

    const scoreStatus = document.getElementById('scoreLabel');
    if (score >= 80) {
        scoreStatus.textContent = "Excellent Setup 🌱";
        scoreStatus.style.color = "var(--primary-accent)";
    } else if (score >= 60) {
        scoreStatus.textContent = "Good Potential 🌿";
        scoreStatus.style.color = "#FFC107";
    } else {
        scoreStatus.textContent = "Needs Adjustment 🍂";
        scoreStatus.style.color = "#F44336";
    }

    // Update Wizard CTA link with params
    const wizardCta = document.querySelector('.cta-banner a');
    if (wizardCta) {
        const spaceTypeActive = document.querySelector('#spaceTypePills .pill.active');
        const space = spaceTypeActive ? spaceTypeActive.dataset.value.toLowerCase() : 'balcony';
        const urlParams = new URLSearchParams({
            space: space,
            length: length,
            width: width,
            budget: budget
        });
        wizardCta.href = `wizard.html?${urlParams.toString()}`;
    }
}

// Initialization
updateSliderStyle(sunlightSlider);
updateSliderStyle(budgetSlider);
recalculate(); // initial run
