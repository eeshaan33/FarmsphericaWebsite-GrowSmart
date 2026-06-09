// State
const state = {
    step: 1,
    spaceType: 'Balcony',
    length: 10,
    width: 8,
    budget: 5000,
    cropGoal: [], // array for multiple selection
    experience: null, // 0, 1, 2
    timeMins: 15
};

const systems = {
    kratky: {
        name: "Kratky Method",
        why: "Zero pumps, zero electricity, zero daily maintenance — perfect for first-timers.",
        costMin: 800, costMax: 2000,
        setupHrs: "2 hours",
        checklist: ["Mason jars or containers","Net cups","Nutrient solution","Seeds of choice","Aluminium foil (light block)"]
    },
    dwc: {
        name: "Deep Water Culture (DWC)",
        why: "Simple aerated system with great yields — easy to understand and scale up.",
        costMin: 2000, costMax: 5000,
        setupHrs: "3–4 hours",
        checklist: ["Storage tote (opaque)","Air pump + air stone","Net cups","Hydroponic nutrients","pH meter","Seeds"]
    },
    nft: {
        name: "Nutrient Film Technique (NFT)",
        why: "Continuous nutrient flow keeps roots perfectly fed — ideal for leafy greens at scale.",
        costMin: 4500, costMax: 10000,
        setupHrs: "4–6 hours",
        checklist: ["PVC channels / gully pipes","Water pump","Reservoir tank","Timer","Nutrients","pH & EC meter","Seeds"]
    },
    ebbflow: {
        name: "Ebb & Flow",
        why: "Versatile flood-drain cycles handle fruiting crops that need wet-dry phases.",
        costMin: 7000, costMax: 15000,
        setupHrs: "6–8 hours",
        checklist: ["Flood tray","Reservoir","Submersible pump","Cycle timer","Grow media (hydroton)","Nutrients","pH & EC meters"]
    },
    aeroponics: {
        name: "Aeroponics",
        why: "Fastest root growth, highest yields — for serious growers who know their numbers.",
        costMin: 14000, costMax: 30000,
        setupHrs: "8–12 hours",
        checklist: ["Misting chamber","High-pressure pump","Mist nozzles","Interval timer","Nutrients","pH & EC meters","Grow lights (if indoor)"]
    }
};

function recommendSystem(experience, budget, cropGoals, timeMins) {
    if (experience === 0 && budget < 2500) return "kratky";
    if (experience === 0 && budget >= 2500) return "dwc";
    
    // Check multiple goals
    const hasFruiting = cropGoals.includes("fruiting");
    const hasMixed = cropGoals.includes("mixed");
    const hasLeafy = cropGoals.includes("leafy");
    const hasHerbs = cropGoals.includes("herbs");

    if (experience === 1) {
        if (hasMixed || (hasFruiting && (hasLeafy || hasHerbs))) return "dwc";
        if (hasFruiting) return "ebbflow";
        if (hasLeafy || hasHerbs) return "nft";
        return "dwc";
    }
    
    if (experience === 2 && timeMins >= 30) return "aeroponics";
    if (experience === 2 && timeMins < 30) return "ebbflow";
    return "dwc";
}

// DOM Elements
const wizardSlider = document.getElementById('wizardSlider');
const btnNext = document.getElementById('btnNext');
const btnBack = document.getElementById('btnBack');
const progressFill = document.getElementById('progressFill');
const stepIndicators = document.querySelectorAll('.step-indicator');

// Inputs
const wSpacePills = document.querySelectorAll('#wSpacePills .pill');
const wLength = document.getElementById('wLength');
const wWidth = document.getElementById('wWidth');
const wBudget = document.getElementById('wBudget');
const wBudgetLabel = document.getElementById('wBudgetLabel');

const cropCards = document.querySelectorAll('#cropGrid .visual-card');
const expCards = document.querySelectorAll('#expCards .visual-card');

const wTime = document.getElementById('wTime');
const timeDisplay = document.getElementById('timeDisplay');
const timeDesc = document.getElementById('timeDesc');

// Utility for slider CSS
function updateSliderStyle(slider) {
    const val = (slider.value - slider.min) / (slider.max - slider.min) * 100;
    slider.style.setProperty('--val', `${val}%`);
}

// Attach Event Listeners
wSpacePills.forEach(pill => {
    pill.addEventListener('click', () => {
        wSpacePills.forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        state.spaceType = pill.dataset.value;
        validateStep();
    });
});
[wLength, wWidth].forEach(el => el.addEventListener('input', () => {
    state.length = parseFloat(wLength.value) || 0;
    state.width = parseFloat(wWidth.value) || 0;
    validateStep();
}));
wBudget.addEventListener('input', (e) => {
    state.budget = parseInt(e.target.value);
    wBudgetLabel.textContent = `Budget: ₹${state.budget}`;
    updateSliderStyle(e.target);
    validateStep();
});

cropCards.forEach(card => {
    card.addEventListener('click', () => {
        card.classList.toggle('selected');
        const selectedCards = Array.from(cropCards).filter(c => c.classList.contains('selected'));
        state.cropGoal = selectedCards.map(c => c.dataset.value);
        validateStep();
    });
});

expCards.forEach(card => {
    card.addEventListener('click', () => {
        expCards.forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        state.experience = parseInt(card.dataset.value);
        validateStep();
    });
});

wTime.addEventListener('input', (e) => {
    state.timeMins = parseInt(e.target.value);
    timeDisplay.textContent = `${state.timeMins} mins/day`;
    updateSliderStyle(e.target);
    
    if (state.timeMins <= 15) {
        timeDesc.textContent = "Low Maintenance ☕ — Quick daily checks only";
    } else if (state.timeMins <= 30) {
        timeDesc.textContent = "Moderate 🌿 — Some monitoring and adjustment";
    } else {
        timeDesc.textContent = "Hands-On 🔬 — Active grower, loves the process";
    }
    validateStep();
});

// Navigation Logic
function validateStep() {
    let isValid = false;
    if (state.step === 1) {
        isValid = state.length > 0 && state.width > 0;
    } else if (state.step === 2) {
        isValid = state.cropGoal.length > 0;
    } else if (state.step === 3) {
        isValid = state.experience !== null;
    } else if (state.step === 4) {
        isValid = true; // Slider always has a value
    }
    btnNext.disabled = !isValid;
}

function updateUI() {
    // Slide container
    const translateX = -(state.step - 1) * 25; // 25% per step since container is 400%
    wizardSlider.style.transform = `translateX(${translateX}%)`;

    // Progress Bar
    const pct = ((state.step - 1) / 3) * 100;
    progressFill.style.width = `${pct}%`;

    stepIndicators.forEach(indicator => {
        const stepNum = parseInt(indicator.dataset.step);
        indicator.classList.remove('active', 'completed');
        if (stepNum < state.step) {
            indicator.classList.add('completed');
            indicator.querySelector('.circle').innerHTML = '✓';
        } else if (stepNum === state.step) {
            indicator.classList.add('active');
            indicator.querySelector('.circle').innerHTML = stepNum;
        } else {
            indicator.querySelector('.circle').innerHTML = stepNum;
        }
    });

    // Buttons
    btnBack.style.visibility = state.step === 1 ? 'hidden' : 'visible';
    btnNext.innerHTML = state.step === 4 ? 'Get My Plan' : 'Next &rarr;';
    
    validateStep();
}

btnNext.addEventListener('click', () => {
    if (state.step < 4) {
        state.step++;
        updateUI();
    } else {
        generatePlan();
    }
});

btnBack.addEventListener('click', () => {
    if (state.step > 1) {
        state.step--;
        updateUI();
    }
});

// Output Generation
function generatePlan() {
    const sysKey = recommendSystem(state.experience, state.budget, state.cropGoal, state.timeMins);
    const rec = systems[sysKey];

    // Hide wizard, show output
    document.getElementById('wizardCard').classList.add('hidden');
    const outCard = document.getElementById('outputCard');
    outCard.classList.remove('hidden');

    // Populate data
    document.getElementById('outSysName').textContent = rec.name;
    document.getElementById('outSysWhy').textContent = rec.why;
    document.getElementById('outSysCost').textContent = `₹${rec.costMin.toLocaleString()} – ₹${rec.costMax.toLocaleString()}`;
    document.getElementById('outSysTime').textContent = rec.setupHrs;

    // Checklist
    const outChecklist = document.getElementById('outChecklist');
    outChecklist.innerHTML = '';
    
    rec.checklist.forEach((item, index) => {
        const div = document.createElement('div');
        div.className = 'check-item';
        div.style.animationDelay = `${index * 0.05}s`; // stagger

        const box = document.createElement('div');
        box.className = 'check-box checked'; // start checked for animation effect
        
        const text = document.createElement('span');
        text.textContent = item;

        // Auto untick shortly after reveal
        setTimeout(() => {
            box.classList.remove('checked');
        }, 500 + (index * 50)); // 500ms slideIn time + stagger

        // Toggle on click
        box.addEventListener('click', () => box.classList.toggle('checked'));

        div.appendChild(box);
        div.appendChild(text);
        outChecklist.appendChild(div);
    });
}

// Init
const params = new URLSearchParams(window.location.search);
if (params.get('length')) {
    wLength.value = params.get('length');
    state.length = parseFloat(params.get('length'));
}
if (params.get('width')) {
    wWidth.value = params.get('width');
    state.width = parseFloat(params.get('width'));
}
if (params.get('budget')) {
    wBudget.value = params.get('budget');
    state.budget = parseInt(params.get('budget'));
    wBudgetLabel.textContent = `Budget: ₹${state.budget}`;
}
if (params.get('space')) {
    const spaceVal = params.get('space');
    wSpacePills.forEach(p => {
        if (p.dataset.value.toLowerCase() === spaceVal.toLowerCase()) {
            wSpacePills.forEach(pill => pill.classList.remove('active'));
            p.classList.add('active');
            state.spaceType = p.dataset.value;
        }
    });
}

updateSliderStyle(wBudget);
updateSliderStyle(wTime);
updateUI();
