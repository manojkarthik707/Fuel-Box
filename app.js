(function () {
  "use strict";

  // ---------------- Navigation ----------------
  const navToggle = document.getElementById("navToggle");
  const navLinks = document.getElementById("navLinks");

  if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      const open = navLinks.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(open));
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
        navLinks.querySelectorAll("a").forEach((a) => a.classList.remove("active"));
        link.classList.add("active");
      });
    });
  }

  // ---------------- BMI & Calorie Calculator ----------------
  const calcState = {
    unit: "metric",
    heightCm: 175,
    weightKg: 68.5,
    age: 24,
    sex: "male",
    activity: 1.55,
    goal: "maintain",
  };

  const els = {
    unitBtns: document.querySelectorAll(".unit-btn"),
    presetBtns: document.querySelectorAll(".preset-chip"),
    metricFields: document.getElementById("metricFields"),
    imperialFields: document.getElementById("imperialFields"),

    heightCm: document.getElementById("heightCm"),
    heightFt: document.getElementById("heightFt"),
    heightIn: document.getElementById("heightIn"),
    heightMinusBtn: document.getElementById("heightMinusBtn"),
    heightPlusBtn: document.getElementById("heightPlusBtn"),
    heightRulerTrack: document.getElementById("heightRulerTrack"),
    heightRulerTicks: document.getElementById("heightRulerTicks"),
    heightMarkerBeam: document.getElementById("heightMarkerBeam"),
    heightBeamTag: document.getElementById("heightBeamTag"),
    heightReadoutBadge: document.getElementById("heightReadoutBadge"),
    mannequinHeightGroup: document.getElementById("mannequinHeightGroup"),

    weightRulerTrack: document.getElementById("weightRulerTrack"),
    rulerTicks: document.getElementById("rulerTicks"),
    weightMarkerBeam: document.getElementById("weightMarkerBeam"),
    beamTag: document.getElementById("beamTag"),
    weightReadoutBadge: document.getElementById("weightReadoutBadge"),
    weightDirectInput: document.getElementById("weightDirectInput"),
    weightUnitSuffix: document.getElementById("weightUnitSuffix"),
    weightMinusBtn: document.getElementById("weightMinusBtn"),
    weightPlusBtn: document.getElementById("weightPlusBtn"),
    scaleLcdText: document.getElementById("scaleLcdText"),
    mannequinTorsoGroup: document.getElementById("mannequinTorsoGroup"),
    mannequinLeftArm: document.getElementById("mannequinLeftArm"),
    mannequinRightArm: document.getElementById("mannequinRightArm"),
    mannequinCaption: document.getElementById("mannequinCaption"),

    ageInput: document.getElementById("ageInput"),
    sexSelect: document.getElementById("sexSelect"),
    activitySelect: document.getElementById("activitySelect"),
    goalBtns: document.querySelectorAll(".goal-btn"),

    outBmi: document.getElementById("outBmi"),
    outCategory: document.getElementById("outCategory"),
    outHealthyRange: document.getElementById("outHealthyRange"),
    outBmr: document.getElementById("outBmr"),
    gaugeMarker: document.getElementById("gaugeMarker"),

    outCalories: document.getElementById("outCalories"),
    outCalNote: document.getElementById("outCalNote"),
    outProtein: document.getElementById("outProtein"),
    outCarbs: document.getElementById("outCarbs"),
    outFats: document.getElementById("outFats"),
    outWater: document.getElementById("outWater"),
  };

  function clamp(val, min, max) {
    return Math.min(Math.max(val, min), max);
  }

  function formatInches(totalIn) {
    const rounded = Math.round(totalIn);
    const ft = Math.floor(rounded / 12);
    const inc = rounded % 12;
    return `${ft}'${inc}"`;
  }

  function getHeightConfig() {
    if (calcState.unit === "imperial") {
      return {
        min: 52, // 4'4"
        max: 86, // 7'2"
        step: 1,
        majors: [84, 78, 72, 66, 60, 54],
        minorsStep: 2,
        formatMark: (v) => formatInches(v),
      };
    }
    return {
      min: 130,
      max: 220,
      step: 1,
      majors: [220, 205, 190, 175, 160, 145, 130],
      minorsStep: 5,
      formatMark: (v) => `${v} cm`,
    };
  }

  function getWeightConfig() {
    if (calcState.unit === "imperial") {
      return {
        min: 80,
        max: 350,
        step: 1,
        suffix: "lbs",
        majors: [350, 300, 250, 200, 150, 100],
        minorsStep: 10,
        formatMark: (v) => `${v} lbs`,
      };
    }
    return {
      min: 35,
      max: 160,
      step: 0.5,
      suffix: "kg",
      majors: [160, 140, 120, 100, 80, 60, 40],
      minorsStep: 5,
      formatMark: (v) => `${v} kg`,
    };
  }

  function buildTicksInto(ticksEl, trackEl, cfg) {
    const span = cfg.max - cfg.min;
    const marks = [];

    for (let v = cfg.min; v <= cfg.max; v += cfg.minorsStep) {
      const isMajor = cfg.majors.includes(v);
      const topPct = ((cfg.max - v) / span) * 90 + 5;
      marks.push(
        `<div class="ruler-tick ${isMajor ? "major" : ""}" data-mark="${v}" style="top: ${topPct.toFixed(2)}%;">
          ${isMajor ? `<span>${cfg.formatMark(v)}</span>` : ""}
        </div>`
      );
    }

    ticksEl.innerHTML = marks.join("");
    trackEl.setAttribute("aria-valuemin", String(cfg.min));
    trackEl.setAttribute("aria-valuemax", String(cfg.max));
  }

  function buildRulerTicks() {
    const hCfg = getHeightConfig();
    const wCfg = getWeightConfig();

    buildTicksInto(els.heightRulerTicks, els.heightRulerTrack, hCfg);
    buildTicksInto(els.rulerTicks, els.weightRulerTrack, wCfg);

    els.weightDirectInput.min = String(wCfg.min - 10);
    els.weightDirectInput.max = String(wCfg.max + 60);
    els.weightDirectInput.step = String(wCfg.step);
    els.weightUnitSuffix.textContent = wCfg.suffix;
  }

  function syncStationUI() {
    const hCfg = getHeightConfig();
    const wCfg = getWeightConfig();

    const heightDisplayVal =
      calcState.unit === "imperial"
        ? Math.round(calcState.heightCm / 2.54)
        : Math.round(calcState.heightCm);

    const heightFormatted =
      calcState.unit === "imperial" ? formatInches(heightDisplayVal) : `${heightDisplayVal} cm`;

    const weightDisplayVal =
      calcState.unit === "imperial"
        ? Math.round(calcState.weightKg * 2.20462)
        : Math.round(calcState.weightKg * 10) / 10;

    const weightFormatted =
      calcState.unit === "imperial" ? `${weightDisplayVal} lbs` : `${weightDisplayVal.toFixed(1)} kg`;

    // Badges & Ruler Beams
    els.heightReadoutBadge.textContent = heightFormatted;
    els.heightBeamTag.textContent = heightFormatted;
    els.heightRulerTrack.setAttribute("aria-valuenow", String(heightDisplayVal));

    const clampedH = clamp(heightDisplayVal, hCfg.min, hCfg.max);
    const hTopPct = ((hCfg.max - clampedH) / (hCfg.max - hCfg.min)) * 90 + 5;
    els.heightMarkerBeam.style.top = `${hTopPct.toFixed(2)}%`;

    els.weightReadoutBadge.textContent = weightFormatted;
    els.beamTag.textContent = weightFormatted;
    els.weightDirectInput.value = weightDisplayVal;
    els.weightRulerTrack.setAttribute("aria-valuenow", String(weightDisplayVal));

    const clampedW = clamp(weightDisplayVal, wCfg.min, wCfg.max);
    const wTopPct = ((wCfg.max - clampedW) / (wCfg.max - wCfg.min)) * 90 + 5;
    els.weightMarkerBeam.style.top = `${wTopPct.toFixed(2)}%`;

    // Scale Platform Combined LCD
    const lcdHeight = calcState.unit === "imperial" ? formatInches(heightDisplayVal) : `${heightDisplayVal} CM`;
    const lcdWeight = calcState.unit === "imperial" ? `${weightDisplayVal} LBS` : `${weightDisplayVal.toFixed(1)} KG`;
    els.scaleLcdText.textContent = `${lcdHeight} • ${lcdWeight}`;

    // Scale Mannequin Height smoothly (0.68x at 130cm -> 1.04x at 220cm)
    const heightScale = clamp(0.68 + ((calcState.heightCm - 130) / 90) * 0.36, 0.65, 1.06);
    els.mannequinHeightGroup.setAttribute("transform", `translate(90, 220) scale(1, ${heightScale.toFixed(3)})`);
  }

  function updateMannequinSilhouette(bmi) {
    const torsoScale = clamp(0.84 + (bmi - 16) * 0.024, 0.84, 1.36);
    const armShift = (torsoScale - 1) * 24;

    els.mannequinTorsoGroup.setAttribute("transform", `scale(${torsoScale.toFixed(3)}, 1)`);
    els.mannequinLeftArm.setAttribute("transform", `translate(${(-armShift).toFixed(1)}, 0)`);
    els.mannequinRightArm.setAttribute("transform", `translate(${armShift.toFixed(1)}, 0)`);

    if (bmi < 18.5) els.mannequinCaption.textContent = "Lean Frame";
    else if (bmi < 25) els.mannequinCaption.textContent = "Balanced Frame";
    else if (bmi < 30) els.mannequinCaption.textContent = "Broad Frame";
    else els.mannequinCaption.textContent = "Full Frame";
  }

  function syncMetricInputs() {
    els.heightCm.value = Math.round(calcState.heightCm);
    syncStationUI();
  }

  function syncImperialInputs() {
    const totalIn = Math.round(calcState.heightCm / 2.54);
    const ft = Math.floor(totalIn / 12);
    const inches = totalIn % 12;

    els.heightFt.value = clamp(ft, 4, 7);
    els.heightIn.value = clamp(inches, 0, 11);
    syncStationUI();
  }

  function getGaugePercent(bmi) {
    let pct;
    if (bmi < 18.5) {
      pct = ((bmi - 13) / (18.5 - 13)) * 18;
    } else if (bmi < 25) {
      pct = 18 + ((bmi - 18.5) / (25 - 18.5)) * 36;
    } else if (bmi < 30) {
      pct = 54 + ((bmi - 25) / (30 - 25)) * 26;
    } else {
      pct = 80 + ((bmi - 30) / (42 - 30)) * 20;
    }
    return clamp(pct, 2, 98);
  }

  function classifyBmi(bmi) {
    if (bmi < 18.5) return { label: "Underweight", cls: "status-under" };
    if (bmi < 25) return { label: "Healthy Weight", cls: "status-healthy" };
    if (bmi < 30) return { label: "Overweight", cls: "status-over" };
    return { label: "Obese Range", cls: "status-obese" };
  }

  function recalculate() {
    const heightM = calcState.heightCm / 100;
    const bmi = calcState.weightKg / (heightM * heightM);
    const category = classifyBmi(bmi);

    const minKg = 18.5 * heightM * heightM;
    const maxKg = 24.9 * heightM * heightM;

    if (calcState.unit === "imperial") {
      els.outHealthyRange.textContent = `${Math.round(minKg * 2.20462)} lbs – ${Math.round(maxKg * 2.20462)} lbs`;
    } else {
      els.outHealthyRange.textContent = `${minKg.toFixed(1)} kg – ${maxKg.toFixed(1)} kg`;
    }

    const sexOffset = calcState.sex === "male" ? 5 : -161;
    const bmr = Math.round(10 * calcState.weightKg + 6.25 * calcState.heightCm - 5 * calcState.age + sexOffset);
    const tdee = Math.round(bmr * calcState.activity);

    let targetCalories = tdee;
    let calNote = "Aligned with maintenance energy (TDEE)";
    let macroSplit = { p: 0.24, c: 0.46, f: 0.30 };

    if (calcState.goal === "lose") {
      const floor = calcState.sex === "male" ? 1400 : 1200;
      targetCalories = Math.max(floor, tdee - 400);
      calNote =
        bmi < 18.5
          ? "Guardrail: BMI is under 18.5—consider Maintenance or Weight Gain."
          : `Includes a ~${tdee - targetCalories} kcal deficit from ${tdee.toLocaleString()} kcal TDEE`;
      macroSplit = { p: 0.32, c: 0.38, f: 0.30 };
    } else if (calcState.goal === "gain") {
      targetCalories = tdee + 320;
      calNote =
        bmi >= 30
          ? "Guardrail: Consider Fat Loss or Maintenance for your current BMI zone."
          : `Includes a +320 kcal lean surplus above ${tdee.toLocaleString()} kcal TDEE`;
      macroSplit = { p: 0.25, c: 0.50, f: 0.25 };
    }

    const proteinG = Math.round((targetCalories * macroSplit.p) / 4);
    const carbsG = Math.round((targetCalories * macroSplit.c) / 4);
    const fatsG = Math.round((targetCalories * macroSplit.f) / 9);
    const waterL = Math.max(1.8, Math.round(calcState.weightKg * 0.035 * 10) / 10);

    els.outBmi.textContent = bmi.toFixed(1);
    els.outCategory.textContent = category.label;
    els.outCategory.className = `bmi-status-pill ${category.cls}`;
    els.outBmr.textContent = `${bmr.toLocaleString()} kcal`;
    els.gaugeMarker.style.left = `${getGaugePercent(bmi)}%`;

    els.outCalories.textContent = targetCalories.toLocaleString();
    els.outCalNote.textContent = calNote;
    els.outProtein.textContent = `${proteinG} g`;
    els.outCarbs.textContent = `${carbsG} g`;
    els.outFats.textContent = `${fatsG} g`;
    els.outWater.textContent = `${waterL.toFixed(1)} L`;

    updateMannequinSilhouette(bmi);
  }

  // Unit Switching
  els.unitBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const next = btn.dataset.unit;
      if (next === calcState.unit) return;
      calcState.unit = next;
      els.unitBtns.forEach((b) => b.classList.toggle("active", b === btn));

      buildRulerTicks();
      if (next === "imperial") {
        syncImperialInputs();
        els.metricFields.classList.add("hidden");
        els.imperialFields.classList.remove("hidden");
      } else {
        syncMetricInputs();
        els.imperialFields.classList.add("hidden");
        els.metricFields.classList.remove("hidden");
      }
      recalculate();
    });
  });

  // Shared Vertical Ruler Drag/Click/Keyboard Binding
  function bindVerticalRuler(trackEl, getCfg, getDisplayVal, setDisplayVal) {
    let dragging = false;

    function updateFromPointer(clientY) {
      const cfg = getCfg();
      const rect = trackEl.getBoundingClientRect();
      const relY = clamp((clientY - rect.top) / rect.height, 0.05, 0.95);
      const norm = (relY - 0.05) / 0.90;
      const rawVal = cfg.max - norm * (cfg.max - cfg.min);
      const snapped = Math.round(rawVal / cfg.step) * cfg.step;
      setDisplayVal(clamp(snapped, cfg.min, cfg.max));
    }

    trackEl.addEventListener("pointerdown", (e) => {
      const tickEl = e.target.closest("[data-mark]");
      if (tickEl) {
        setDisplayVal(Number(tickEl.dataset.mark));
      } else {
        updateFromPointer(e.clientY);
      }
      dragging = true;
      trackEl.setPointerCapture(e.pointerId);
    });

    trackEl.addEventListener("pointermove", (e) => {
      if (dragging) updateFromPointer(e.clientY);
    });

    trackEl.addEventListener("pointerup", (e) => {
      if (!dragging) return;
      dragging = false;
      if (trackEl.hasPointerCapture(e.pointerId)) {
        trackEl.releasePointerCapture(e.pointerId);
      }
    });

    trackEl.addEventListener("pointercancel", () => {
      dragging = false;
    });

    trackEl.addEventListener("keydown", (e) => {
      const cfg = getCfg();
      const current = getDisplayVal();
      if (e.key === "ArrowUp" || e.key === "ArrowRight") {
        e.preventDefault();
        setDisplayVal(current + cfg.step);
      } else if (e.key === "ArrowDown" || e.key === "ArrowLeft") {
        e.preventDefault();
        setDisplayVal(current - cfg.step);
      }
    });
  }

  // Height Setter & Bindings
  function setHeightFromDisplay(displayVal) {
    if (calcState.unit === "imperial") {
      const inches = clamp(Math.round(displayVal), 48, 90);
      calcState.heightCm = inches * 2.54;
      syncImperialInputs();
    } else {
      calcState.heightCm = clamp(Math.round(displayVal), 100, 240);
      syncMetricInputs();
    }
    recalculate();
  }

  bindVerticalRuler(
    els.heightRulerTrack,
    getHeightConfig,
    () => (calcState.unit === "imperial" ? Math.round(calcState.heightCm / 2.54) : Math.round(calcState.heightCm)),
    setHeightFromDisplay
  );

  els.heightCm.addEventListener("input", (e) => {
    const v = Number(e.target.value);
    if (!Number.isFinite(v) || v < 100) return;
    calcState.heightCm = clamp(v, 100, 240);
    syncStationUI();
    recalculate();
  });

  els.heightMinusBtn.addEventListener("click", () => {
    setHeightFromDisplay(Math.round(calcState.heightCm) - 1);
  });

  els.heightPlusBtn.addEventListener("click", () => {
    setHeightFromDisplay(Math.round(calcState.heightCm) + 1);
  });

  function updateFromImpHeight() {
    const ft = clamp(Number(els.heightFt.value) || 5, 4, 7);
    const inches = clamp(Number(els.heightIn.value) || 0, 0, 11);
    calcState.heightCm = (ft * 12 + inches) * 2.54;
    syncStationUI();
    recalculate();
  }

  els.heightFt.addEventListener("input", updateFromImpHeight);
  els.heightIn.addEventListener("input", updateFromImpHeight);

  // Weight Setter & Bindings
  function setWeightFromDisplay(displayVal) {
    if (calcState.unit === "imperial") {
      const lbs = clamp(Math.round(displayVal), 70, 450);
      calcState.weightKg = lbs / 2.20462;
    } else {
      calcState.weightKg = clamp(Math.round(displayVal * 2) / 2, 30, 220);
    }
    syncStationUI();
    recalculate();
  }

  bindVerticalRuler(
    els.weightRulerTrack,
    getWeightConfig,
    () =>
      calcState.unit === "imperial"
        ? Math.round(calcState.weightKg * 2.20462)
        : Math.round(calcState.weightKg * 10) / 10,
    setWeightFromDisplay
  );

  els.weightDirectInput.addEventListener("input", (e) => {
    const v = Number(e.target.value);
    if (!Number.isFinite(v)) return;
    const minValid = calcState.unit === "imperial" ? 70 : 30;
    if (v < minValid) return;
    setWeightFromDisplay(v);
  });

  els.weightMinusBtn.addEventListener("click", () => {
    const cfg = getWeightConfig();
    const current = Number(els.weightDirectInput.value) || (calcState.unit === "imperial" ? 151 : 68.5);
    setWeightFromDisplay(current - cfg.step);
  });

  els.weightPlusBtn.addEventListener("click", () => {
    const cfg = getWeightConfig();
    const current = Number(els.weightDirectInput.value) || (calcState.unit === "imperial" ? 151 : 68.5);
    setWeightFromDisplay(current + cfg.step);
  });

  // Secondary Controls
  els.ageInput.addEventListener("input", (e) => {
    const v = Number(e.target.value);
    if (!Number.isFinite(v) || v < 14) return;
    calcState.age = clamp(v, 14, 90);
    recalculate();
  });

  els.sexSelect.addEventListener("change", (e) => {
    calcState.sex = e.target.value;
    recalculate();
  });

  els.activitySelect.addEventListener("change", (e) => {
    calcState.activity = Number(e.target.value);
    recalculate();
  });

  els.goalBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      calcState.goal = btn.dataset.goal;
      els.goalBtns.forEach((b) => b.classList.toggle("active", b === btn));
      recalculate();
    });
  });

  const presets = {
    cut: { heightCm: 172, weightKg: 82, age: 27, sex: "male", activity: 1.375, goal: "lose" },
    balanced: { heightCm: 175, weightKg: 68.5, age: 24, sex: "male", activity: 1.55, goal: "maintain" },
    gain: { heightCm: 170, weightKg: 53, age: 21, sex: "female", activity: 1.55, goal: "gain" },
  };

  els.presetBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = presets[btn.dataset.preset];
      if (!p) return;
      calcState.heightCm = p.heightCm;
      calcState.weightKg = p.weightKg;
      calcState.age = p.age;
      calcState.sex = p.sex;
      calcState.activity = p.activity;
      calcState.goal = p.goal;

      els.ageInput.value = p.age;
      els.sexSelect.value = p.sex;
      els.activitySelect.value = String(p.activity);
      els.goalBtns.forEach((b) => b.classList.toggle("active", b.dataset.goal === p.goal));

      if (calcState.unit === "imperial") syncImperialInputs();
      else syncMetricInputs();
      recalculate();
    });
  });

  // Hero "Choose Your Goal" Quick Action Tiles
  document.querySelectorAll(".goal-tile").forEach((tile) => {
    tile.addEventListener("click", () => {
      const goal = tile.dataset.heroGoal;

      if (goal && goal !== "custom") {
        calcState.goal = goal;
        els.goalBtns.forEach((b) => b.classList.toggle("active", b.dataset.goal === goal));
        recalculate();
      }
      showPageView("calculator");
    });
  });

  // ---------------- Project Info Tabs (Template 04 Style) ----------------
  const archContent = document.getElementById("archContent");
  const archTabs = document.querySelectorAll(".arch-tab");

  const archData = {
    overview: {
      eyebrow: "ABOUT THE PROJECT",
      title: "How FuelBox Turns Body Metrics Into Smarter Everyday Eating",
      desc: "FuelBox is designed as a practical personal nutrition assistant. Instead of forcing everyone onto the same generic diet chart, it takes two foundational measurements—your height and weight—calculates your BMI, and translates that into daily calorie budgets and real food choices.",
      points: [
        { head: "01. Accurate Baseline", text: "Height determines your healthy weight corridor while weight establishes current energy demand." },
        { head: "02. Safe Dieting Ranges", text: "Prevents extreme crash-dieting by anchoring deficits and surpluses to BMR & TDEE floors." },
        { head: "03. Practical Food Pairing", text: "Pairs every BMI zone with clear meal bowls, protein counts, and portion guidance." },
      ],
    },
    formula: {
      eyebrow: "BMI & WEIGHT LOGIC",
      title: "Standardized Anthropometric Equations Behind FuelBox",
      desc: "Every calculation runs deterministically from your height and weight. Metric and Imperial units convert automatically into kilograms and meters before computing BMI and ideal weight boundaries.",
      points: [
        { head: "Body Mass Index (BMI)", text: "BMI = weight (kg) ÷ height (m)² — classified across Underweight (<18.5), Healthy (18.5–24.9), Overweight (25–29.9), and Obese (30+)." },
        { head: "Healthy Weight Range", text: "Derived directly from your height: lower bound = 18.5 × H² and upper bound = 24.9 × H²." },
        { head: "Mifflin-St Jeor BMR", text: "(10 × kg) + (6.25 × cm) − (5 × age) + (+5 male / −161 female), scaled by weekly activity." },
      ],
    },
    dieting: {
      eyebrow: "DIETING & FOOD GUIDE",
      title: "Adapting Meals for Cutting, Maintaining, or Gaining Weight",
      desc: "Dieting isn't just eating less—it's adjusting macronutrients and food volume so your body gets adequate protein and micronutrients while moving toward a healthy BMI.",
      points: [
        { head: "Fat Loss / Cutting (-400 kcal)", text: "Boosts protein ratio (~32%) and leafy fiber to preserve muscle and keep hunger low." },
        { head: "Balanced Maintenance (TDEE)", text: "Splits energy across lean protein (24%), slow carbs (46%), and healthy fats (30%)." },
        { head: "Healthy Surplus (+320 kcal)", text: "Adds whole-food energy density (oats, salmon, paneer, avocado) without empty sugar." },
      ],
    },
    modules: {
      eyebrow: "PROJECT MODULES",
      title: "Core Software Components of the FuelBox Platform",
      desc: "Structured cleanly so each responsibility—biometric input, calorie math, food filtering, and meal-tray simulation—works together seamlessly.",
      points: [
        { head: "Biometric Unit Engine", text: "Bidirectional cm/kg and ft·in/lbs conversion with real-time range sliders." },
        { head: "BMI-Filtered Food Explorer", text: "Search and filter curated meals by BMI suitability, diet type, and calorie ceiling." },
        { head: "Daily Fuel Tray Planner", text: "Lets users combine breakfast, lunch, and dinner cards to verify daily kcal & protein totals." },
      ],
    },
  };

  archTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const item = archData[tab.dataset.arch];
      if (!item) return;

      archTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("active", active);
        t.setAttribute("aria-selected", String(active));
      });

      archContent.innerHTML = `
        <div class="arch-split">
          <div>
            <span class="coral-eyebrow">${item.eyebrow}</span>
            <h3>${item.title}</h3>
            <p>${item.desc}</p>
          </div>
          <div class="arch-highlights">
            ${item.points
              .map(
                (pt) => `
              <div class="arch-point">
                <strong>${pt.head}</strong>
                <span>${pt.text}</span>
              </div>`
              )
              .join("")}
          </div>
        </div>`;
    });
  });

  // ---------------- Footer Topic & Policy Details Modal ----------------
  const topicModalBackdrop = document.getElementById("topicModalBackdrop");
  const topicModalClose = document.getElementById("topicModalClose");
  const topicModalCategory = document.getElementById("topicModalCategory");
  const topicModalTitle = document.getElementById("topicModalTitle");
  const topicModalLead = document.getElementById("topicModalLead");
  const topicModalDetails = document.getElementById("topicModalDetails");
  const topicModalPills = document.getElementById("topicModalPills");

  const footerTopics = {
    menu: {
      category: "COMPANY",
      label: "Menu",
      title: "Chef-Crafted High-Protein Menu",
      lead: "The Fuel Box prepares fresh, macro-counted power bowls and balanced meal boxes cooked to match your daily protein and calorie goals.",
      items: [
        {
          head: "Protein-First Bowls",
          text: "Signature bowls including Tandoori Chicken, Peri-Peri Chicken, Greek Herb Bowls, and high-protein plant-based Tofu options.",
        },
        {
          head: "Lean, Balanced & Bulk Tiers",
          text: "Portions are calibrated for fat loss, steady maintenance, or clean muscle gain without sacrificing taste.",
        },
        {
          head: "Transparent Macro Counts",
          text: "Every meal box is structured around exact daily protein targets rather than guesswork meal counting.",
        },
        {
          head: "Fresh Local Preparation",
          text: "Cooked daily in our Coimbatore kitchen using clean ingredients, balanced carbs, and measured healthy fats.",
        },
      ],
    },
    plans: {
      category: "COMPANY",
      label: "Plans",
      title: "Personalized Meal Subscription Plans",
      lead: "We don't count meals—we count protein. Subscribe to weekly or monthly plans tailored to your body metrics and fitness schedule.",
      items: [
        {
          head: "60-Second Target Matching",
          text: "Calculate your daily protein and calorie requirement using the FuelBox BMI & nutrition engine before choosing a box tier.",
        },
        {
          head: "Weekly & Monthly Subscriptions",
          text: "Flexible recurring plans designed for busy professionals, athletes, and gym-goers who need consistent daily nutrition.",
        },
        {
          head: "Skip-Day Flexibility",
          text: "Need a pause while traveling? Submit skip-day requests at least 20 hours before your scheduled delivery slot.",
        },
        {
          head: "Direct WhatsApp Ordering",
          text: "Confirm, customize, or manage your active meal plan effortlessly with support on +91 7810029931.",
        },
      ],
    },
    articles: {
      category: "COMPANY",
      label: "Articles",
      title: "Fitness Nutrition & Macro Articles",
      lead: "Practical guides on clean eating, daily protein targets, BMI interpretation, and sustainable fat loss or muscle building habits.",
      items: [
        {
          head: "Protein Counting vs. Meal Counting",
          text: "Learn why hitting your daily gram target for protein drives satiety, recovery, and lean body composition better than skipping meals.",
        },
        {
          head: "Reading Your BMI & BMR",
          text: "Understand how height, weight, and activity level set safe calorie floors so you avoid crash dieting.",
        },
        {
          head: "Cutting vs. Lean Surplus",
          text: "How a moderate -400 kcal deficit preserves muscle while a clean +320 kcal surplus supports strength gains.",
        },
        {
          head: "Hydration & Meal Timing",
          text: "Simple routines for pairing 2–3L daily water intake with protein-dense lunches and recovery dinners.",
        },
      ],
    },
    about: {
      category: "COMPANY",
      label: "About",
      title: "About The Fuel Box",
      lead: "Eat Smart. Train Hard. Live Well. The Fuel Box is Coimbatore's fitness-first food delivery platform built to make daily macro nutrition effortless.",
      items: [
        {
          head: "Fitness-First Mission",
          text: "Founded to bridge the gap between generic food delivery and strict athletic nutrition with chef-cooked, goal-aligned meals.",
        },
        {
          head: "Precision Over Guesswork",
          text: "Every subscription centers on measurable protein, calorie, and macronutrient goals tailored to each subscriber.",
        },
        {
          head: "Rooted in Coimbatore",
          text: "Operating from Peelamedu, Coimbatore (641004) with reliable local delivery and plans expanding across Tamil Nadu.",
        },
        {
          head: "Built for Consistency",
          text: "Clean packaging, transparent policies, and responsive human support keep your fitness routine on track every day.",
        },
      ],
    },
    contact: {
      category: "COMPANY",
      label: "Contact",
      title: "Contact & Kitchen Hub",
      lead: "Have questions about your meal plan, serviceable zones, or custom protein requirements? Reach The Fuel Box support team directly.",
      items: [
        {
          head: "Email Support",
          text: "Write to support@thefuelbox.in for subscription help, billing queries, feedback, or partnership inquiries.",
        },
        {
          head: "Phone & WhatsApp",
          text: "Call or message +91 7810029931 for quick order assistance, skip-day notices, and plan guidance.",
        },
        {
          head: "Coimbatore Address",
          text: "The Fuel Box, 14 A2, Masakalipalayam Road, Metha Layout, Peelamedu, Coimbatore – 641004, Tamil Nadu.",
        },
        {
          head: "Address Change Window",
          text: "For active subscriptions, inform support 2–4 hours before your scheduled delivery slot to update your drop location.",
        },
      ],
    },
    faq: {
      category: "COMPANY",
      label: "FAQ",
      title: "Frequently Asked Questions",
      lead: "Quick answers on ordering, delivery zones, skipping meals, customization, and subscription management with The Fuel Box.",
      items: [
        {
          head: "Where does Fuel Box deliver?",
          text: "Deliveries currently cover designated serviceable zones across Coimbatore, with kitchen coverage expanding across Tamil Nadu.",
        },
        {
          head: "Are delivery fees extra?",
          text: "No—delivery charges are already included in the upfront subscription and meal box pricing.",
        },
        {
          head: "How do I skip a meal day?",
          text: "Notify our team at least 20 hours ahead of your scheduled delivery window so your meal isn't prepared or deducted.",
        },
        {
          head: "What if a box arrives damaged?",
          text: "If packaging appears opened or tampered with upon arrival, refuse acceptance, capture photo proof, and contact support immediately.",
        },
      ],
    },
    terms: {
      category: "QUICK LINKS",
      label: "Terms & Conditions",
      title: "Terms & Conditions",
      lead: "Guidelines governing account eligibility, accurate order details, subscription usage, and service policies on The Fuel Box platform.",
      items: [
        {
          head: "Eligibility & Account Use",
          text: "Subscribers must be at least 18 years old or use the platform under explicit parental or legal guardian supervision.",
        },
        {
          head: "Accurate Subscriber Details",
          text: "Customers are responsible for maintaining accurate contact numbers, delivery addresses, and timing preferences for smooth fulfillment.",
        },
        {
          head: "Dietary & Allergen Notice",
          text: "Inform support of any food allergies or specific dietary constraints before confirming a recurring meal plan.",
        },
        {
          head: "Service Modifications",
          text: "Plan changes, pauses, and cancellations follow the cutoff windows outlined in our Delivery and Refund policies.",
        },
      ],
    },
    refund: {
      category: "QUICK LINKS",
      label: "Refund Policy",
      title: "Cancellation & Refund Policy",
      lead: "Transparent rules for subscription cancellations, meal preparation deductions, quality resolutions, and refund timelines.",
      items: [
        {
          head: "Within 48 Hours of Purchase",
          text: "Delivered meal boxes plus one extra box for ingredients in preparation are deducted; the remaining balance is refunded in 5–7 working days.",
        },
        {
          head: "After 48 Hours of Purchase",
          text: "Refunds account for delivered/upcoming scheduled meals based on delivery timing plus a 30% cancellation charge on the remaining balance.",
        },
        {
          head: "Taste or Quality Resolution",
          text: "If you report a taste or preparation issue, we first provide a replacement meal to verify and resolve the concern before further action.",
        },
        {
          head: "Tampered Package Claims",
          text: "Refuse any damaged or opened box at handover, take clear photo proof, and report immediately to support@thefuelbox.in or +91 7810029931.",
        },
      ],
    },
    privacy: {
      category: "QUICK LINKS",
      label: "Privacy Policy",
      title: "Privacy Policy",
      lead: "How The Fuel Box collects, protects, and uses your personal details strictly to manage subscriptions and fulfill meal deliveries.",
      items: [
        {
          head: "Information Collected",
          text: "During signup and checkout, we collect your name, phone number, delivery address, and payment details to manage your orders.",
        },
        {
          head: "Strictly No Data Selling",
          text: "Your personal contact and nutrition details are never sold, rented, or traded to unrelated third-party marketers.",
        },
        {
          head: "Delivery Partner Sharing",
          text: "Only your delivery address and mobile number are shared with authorized delivery partners strictly to complete meal box drop-offs.",
        },
        {
          head: "Account & Data Requests",
          text: "Contact support@thefuelbox.in anytime to update your delivery records or request assistance with your stored account details.",
        },
      ],
    },
    delivery: {
      category: "QUICK LINKS",
      label: "Delivery Policy",
      title: "Delivery Policy",
      lead: "Service coverage, slot timing, address change cutoffs, and safe handover procedures for every Fuel Box meal.",
      items: [
        {
          head: "Serviceable Zones",
          text: "Deliveries operate within active zones in Coimbatore (expanding across Tamil Nadu). Confirm your pin code availability before subscribing.",
        },
        {
          head: "Zero Hidden Delivery Fees",
          text: "All local delivery charges are already baked into your meal box price—no separate delivery surcharge at checkout.",
        },
        {
          head: "Address & Slot Changes",
          text: "Updates to your delivery address or recipient details must be shared at least 2 to 4 hours prior to your scheduled slot.",
        },
        {
          head: "Safe Handover Check",
          text: "Inspect the seal at delivery; if tampered or damaged, decline acceptance with a photo and alert support right away.",
        },
      ],
    },
    instagram: {
      category: "QUESTIONS",
      label: "Instagram",
      title: "Follow The Fuel Box on Instagram",
      lead: "Stay updated on fresh menu drops, macro-friendly meal prep tips, Coimbatore delivery updates, and community fitness milestones.",
      items: [
        {
          head: "Daily Meal Highlights",
          text: "See behind-the-scenes kitchen prep, high-protein power bowls, and new seasonal Fuel Box menu additions.",
        },
        {
          head: "Official Link Access",
          text: "Visit thefuelbox.in and click Instagram in the site footer for the live official handle and latest reels.",
        },
      ],
    },
    linkedin: {
      category: "QUESTIONS",
      label: "LinkedIn",
      title: "Connect on LinkedIn",
      lead: "Follow The Fuel Box's startup journey, corporate wellness meal partnerships, and team updates from Coimbatore.",
      items: [
        {
          head: "Corporate & Gym Partnerships",
          text: "Partner with The Fuel Box for workplace fitness programs, athlete fuel desks, and team meal subscriptions.",
        },
        {
          head: "Official Link Access",
          text: "Visit thefuelbox.in and select LinkedIn in the footer for direct company updates and career announcements.",
        },
      ],
    },
  };

  const pillKeys = ["menu", "plans", "articles", "about", "contact", "faq", "terms", "refund", "privacy", "delivery"];

  function renderTopicPills(activeKey) {
    if (!topicModalPills) return;
    topicModalPills.innerHTML = "";
    pillKeys.forEach((key) => {
      const topic = footerTopics[key];
      if (!topic) return;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `topic-pill-btn${key === activeKey ? " active" : ""}`;
      btn.textContent = topic.label;
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", String(key === activeKey));
      btn.addEventListener("click", () => openFooterTopic(key));
      topicModalPills.appendChild(btn);
    });
  }

  function openFooterTopic(key) {
    const topic = footerTopics[key];
    if (!topic || !topicModalBackdrop) return;

    topicModalCategory.textContent = topic.category;
    topicModalTitle.textContent = topic.title;
    topicModalLead.textContent = topic.lead;

    topicModalDetails.innerHTML = "";
    topic.items.forEach((item) => {
      const card = document.createElement("div");
      card.className = "topic-detail-card";
      const strong = document.createElement("strong");
      strong.textContent = item.head;
      const p = document.createElement("p");
      p.textContent = item.text;
      card.appendChild(strong);
      card.appendChild(p);
      topicModalDetails.appendChild(card);
    });

    renderTopicPills(key);
    topicModalBackdrop.hidden = false;
    document.body.style.overflow = "hidden";
    if (topicModalClose) topicModalClose.focus();
  }

  function closeFooterTopic() {
    if (!topicModalBackdrop || topicModalBackdrop.hidden) return;
    topicModalBackdrop.hidden = true;
    document.body.style.overflow = "";
    if (window.location.hash.startsWith("#topic-")) {
      history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  }

  document.querySelectorAll("[data-footer-topic]").forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const key = link.dataset.footerTopic;
      if (key && footerTopics[key]) {
        history.replaceState(null, "", `#topic-${key}`);
        openFooterTopic(key);
      }
    });
  });

  if (topicModalClose) {
    topicModalClose.addEventListener("click", closeFooterTopic);
  }

  if (topicModalBackdrop) {
    topicModalBackdrop.addEventListener("click", (e) => {
      if (e.target === topicModalBackdrop) closeFooterTopic();
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && topicModalBackdrop && !topicModalBackdrop.hidden) {
      closeFooterTopic();
    }
  });

  function checkTopicHash() {
    if (window.location.hash.startsWith("#topic-")) {
      const key = window.location.hash.replace("#topic-", "");
      if (footerTopics[key]) openFooterTopic(key);
    }
  }

  window.addEventListener("hashchange", checkTopicHash);
  checkTopicHash();

  // ---------------- Top 5s Intro Video Controls ----------------
  const introVideo = document.getElementById("introMealVideo");
  const videoToggleBtn = document.getElementById("videoToggleBtn");
  const videoToggleIcon = document.getElementById("videoToggleIcon");
  const videoToggleLabel = document.getElementById("videoToggleLabel");
  const videoReplayBtn = document.getElementById("videoReplayBtn");
  let userPausedVideo = false;

  function syncVideoPill() {
    if (!introVideo || !videoToggleBtn) return;
    const paused = introVideo.paused;
    if (videoToggleIcon) videoToggleIcon.textContent = paused ? "▶" : "❚❚";
    if (videoToggleLabel) videoToggleLabel.textContent = paused ? "Paused" : "5s Loop";
    videoToggleBtn.setAttribute("aria-label", paused ? "Play intro video" : "Pause intro video");
  }

  if (introVideo && videoToggleBtn) {
    videoToggleBtn.addEventListener("click", () => {
      if (introVideo.paused) {
        userPausedVideo = false;
        introVideo.play().catch(() => {});
      } else {
        userPausedVideo = true;
        introVideo.pause();
      }
      syncVideoPill();
    });

    introVideo.addEventListener("play", syncVideoPill);
    introVideo.addEventListener("pause", syncVideoPill);
  }

  if (introVideo && videoReplayBtn) {
    videoReplayBtn.addEventListener("click", () => {
      userPausedVideo = false;
      introVideo.currentTime = 0;
      introVideo.play().catch(() => {});
      syncVideoPill();
    });
  }

  // ---------------- Multi-Page View Router ----------------
  const pageViews = document.querySelectorAll(".page-view");
  const validViews = new Set(["home", "calculator", "plans", "about"]);

  function showPageView(viewName, opts = {}) {
    const targetView = validViews.has(viewName) ? viewName : "home";
    const { updateHash = true, scrollTop = true } = opts;

    pageViews.forEach((view) => {
      const match = view.dataset.page === targetView;
      view.hidden = !match;
      view.classList.toggle("active", match);
    });

    if (navLinks) {
      navLinks.querySelectorAll("a[data-view]").forEach((link) => {
        link.classList.toggle("active", link.dataset.view === targetView);
      });
      navLinks.classList.remove("open");
      if (navToggle) navToggle.setAttribute("aria-expanded", "false");
    }

    if (introVideo) {
      if (targetView === "home") {
        if (!userPausedVideo) introVideo.play().catch(() => {});
      } else {
        introVideo.pause();
      }
      syncVideoPill();
    }

    if (updateHash && window.location.hash !== `#${targetView}`) {
      history.replaceState(null, "", `#${targetView}`);
    }

    if (scrollTop) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  document.addEventListener("click", (e) => {
    const trigger = e.target.closest("[data-view]");
    if (!trigger) return;
    if (document.body.classList.contains("is-editing-inline") && trigger.closest("[data-editable]")) {
      return;
    }
    const targetView = trigger.dataset.view;
    if (!validViews.has(targetView)) return;

    e.preventDefault();
    const jumpTab = trigger.dataset.jumpTab;
    showPageView(targetView);

    if (targetView === "about" && jumpTab) {
      const tabBtn = document.querySelector(`.arch-tab[data-arch="${jumpTab}"]`);
      if (tabBtn) tabBtn.click();
    }
  });

  // Plans Page: Weekly / Monthly Cadence Toggle & Calibrate Actions
  document.querySelectorAll(".cadence-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const cadence = btn.dataset.cadence;
      document.querySelectorAll(".cadence-btn").forEach((b) => b.classList.toggle("active", b === btn));
      document.querySelectorAll(".plan-cadence-note").forEach((note) => {
        const text = note.dataset[cadence];
        if (text) note.textContent = text;
      });
    });
  });

  document.querySelectorAll(".plan-calibrate-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const goal = btn.dataset.planGoal;
      if (goal) {
        calcState.goal = goal;
        els.goalBtns.forEach((b) => b.classList.toggle("active", b.dataset.goal === goal));
        recalculate();
      }
      showPageView("calculator");
    });
  });

  function resolveViewFromHash() {
    const raw = window.location.hash.replace(/^#/, "");
    if (!raw || raw === "top") {
      showPageView("home", { updateHash: false, scrollTop: false });
      return;
    }
    if (raw === "architecture") {
      showPageView("about", { updateHash: false, scrollTop: false });
      return;
    }
    if (validViews.has(raw)) {
      showPageView(raw, { updateHash: false, scrollTop: false });
    }
  }

  window.addEventListener("hashchange", resolveViewFromHash);

  // Initial Render
  buildRulerTicks();
  syncMetricInputs();
  recalculate();
  resolveViewFromHash();
})();
