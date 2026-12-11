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

      if (goal !== "custom") {
        calcState.goal = goal;
        els.goalBtns.forEach((b) => b.classList.toggle("active", b.dataset.goal === goal));
        recalculate();
      }
      document.getElementById("calculator").scrollIntoView({ behavior: "smooth" });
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

  // Quick Links Policy Modal
  const policyModal = document.getElementById("policyModal");
  const policyModalTitle = document.getElementById("policyModalTitle");
  const policyModalBody = document.getElementById("policyModalBody");
  const closePolicyModalBtn = document.getElementById("closePolicyModalBtn");

  const POLICIES = {
    terms: {
      title: "Terms & Conditions",
      paragraphs: [
        "By accessing The FuelBox website and nutrition planning tools, you agree to use calorie, BMI, and macro estimates for general wellness guidance only.",
        "Meal plans and subscription orders are prepared fresh according to your selected fitness goal and schedule. Please consult a qualified healthcare professional for medical nutrition therapy.",
      ],
    },
    refund: {
      title: "Refund Policy",
      paragraphs: [
        "Orders cancelled at least 12 hours before the scheduled kitchen prep window are eligible for a full refund or wallet credit.",
        "For damaged, missing, or incorrect deliveries, contact support@thefuelbox.in or +91 7810029931 within 24 hours of delivery for resolution.",
      ],
    },
    privacy: {
      title: "Privacy Policy",
      paragraphs: [
        "Your height, weight, BMI, and nutrition preferences entered in the calculator remain in your browser session unless explicitly submitted for an order.",
        "Contact details shared with The FuelBox support are used strictly for order coordination and customer assistance.",
      ],
    },
    delivery: {
      title: "Delivery Policy",
      paragraphs: [
        "Fresh fitness-first meals are dispatched daily from our Coimbatore kitchen across active service zones.",
        "Delivery slots are confirmed prior to dispatch. Ensure accurate address and phone details for timely doorstep handoff.",
      ],
    },
  };

  function openPolicyModal(key) {
    const policy = POLICIES[key];
    if (!policy || !policyModal) return;
    policyModalTitle.textContent = policy.title;
    policyModalBody.innerHTML = policy.paragraphs.map((p) => `<p>${p}</p>`).join("");
    policyModal.classList.remove("hidden");
  }

  function closePolicyModal() {
    if (policyModal) policyModal.classList.add("hidden");
  }

  document.querySelectorAll("[data-policy]").forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      openPolicyModal(link.dataset.policy);
    });
  });

  if (closePolicyModalBtn) {
    closePolicyModalBtn.addEventListener("click", closePolicyModal);
  }
  if (policyModal) {
    policyModal.addEventListener("click", (e) => {
      if (e.target === policyModal) closePolicyModal();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && policyModal && !policyModal.classList.contains("hidden")) {
      closePolicyModal();
    }
  });

  // Initial Render
  buildRulerTicks();
  syncMetricInputs();
  recalculate();
})();
