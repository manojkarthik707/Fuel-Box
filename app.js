(function () {
  "use strict";

  // ---------------- Opening Trolley & Cloche Splash Animation ----------------
  const fuelboxSplash = document.getElementById("fuelboxSplash");
  const splashStatusText = document.getElementById("splashStatusText");
  const splashTimers = [];

  function finishSplash(instant) {
    while (splashTimers.length) {
      clearTimeout(splashTimers.pop());
    }
    if (!fuelboxSplash || fuelboxSplash.hidden) return;

    const vid = document.getElementById("introMealVideo");
    const homeView = document.getElementById("view-home");
    if (vid && homeView && !homeView.hidden) {
      vid.currentTime = 0;
      vid.play().catch(() => {});
    }

    if (instant) {
      document.body.classList.remove("splash-locked", "splash-revealing");
      fuelboxSplash.hidden = true;
      return;
    }

    // Trigger Home page emerging from inside the opened food cloche
    document.body.classList.remove("splash-locked");
    document.body.classList.add("splash-revealing");
    fuelboxSplash.classList.add("stage-exit");

    setTimeout(() => {
      document.body.classList.remove("splash-revealing");
      fuelboxSplash.hidden = true;
    }, 980);
  }

  if (fuelboxSplash) {
    const prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      document.body.classList.remove("splash-locked", "splash-revealing");
      fuelboxSplash.hidden = true;
    } else {
      const vid = document.getElementById("introMealVideo");
      if (vid) vid.pause();

      // Stage 2 (850ms): Trolley parked -> hot vapours evaporate for 2 seconds
      splashTimers.push(
        setTimeout(() => {
          fuelboxSplash.classList.remove("stage-roll");
          fuelboxSplash.classList.add("stage-steam");
          if (splashStatusText) splashStatusText.textContent = "STEAMING HOT...";
        }, 850)
      );

      // Stage 3 (2850ms): Cloche opens after 2.0s of hot vapours
      splashTimers.push(
        setTimeout(() => {
          fuelboxSplash.classList.add("stage-open");
          if (splashStatusText) splashStatusText.textContent = "READY TO FUEL!";
        }, 2850)
      );

      // Stage 4 (3450ms): Home page blooms smoothly out of the opened cloche
      splashTimers.push(
        setTimeout(() => {
          finishSplash(false);
        }, 3450)
      );
    }
  } else {
    document.body.classList.remove("splash-locked", "splash-revealing");
  }

  // ---------------- Navigation ----------------
  const navToggle = document.getElementById("navToggle");
  const navLinks = document.getElementById("navLinks");
  const siteHeader = document.getElementById("top");

  function closeNavMenu() {
    if (!navLinks || !navToggle) return;
    navLinks.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
  }

  if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      const open = navLinks.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(open));
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        closeNavMenu();
        navLinks.querySelectorAll("a").forEach((a) => a.classList.remove("active"));
        link.classList.add("active");
      });
    });

    document.addEventListener("click", (e) => {
      if (navLinks.classList.contains("open") && siteHeader && !siteHeader.contains(e.target)) {
        closeNavMenu();
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && navLinks.classList.contains("open")) {
        closeNavMenu();
      }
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
    mannequinStation: document.getElementById("mannequinStation"),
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
    dietTargetImg: document.getElementById("dietTargetImg"),
    dietTargetDesc: document.getElementById("dietTargetDesc"),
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

    let zone = "healthy";
    let caption = "Balanced Frame";
    if (bmi < 18.5) {
      zone = "under";
      caption = "Lean Frame";
    } else if (bmi < 25) {
      zone = "healthy";
      caption = "Balanced Frame";
    } else if (bmi < 30) {
      zone = "over";
      caption = "Broad Frame";
    } else {
      zone = "obese";
      caption = "Full Frame";
    }

    const dietTargetMap = {
      under: {
        img: "assets/meal-protein.svg",
        alt: "Calorie-dense high-protein meal target for weight gain",
        desc: "Calorie-dense portions rich in protein, healthy fats, and complex carbs to support steady mass gain.",
      },
      healthy: {
        img: "assets/meal-balanced.svg",
        alt: "Balanced macronutrient meal target for weight maintenance",
        desc: "Evenly balanced protein, slow-digesting carbs, and fiber to sustain daily energy and weight stability.",
      },
      over: {
        img: "assets/meal-wrap.svg",
        alt: "Portion-controlled high-protein meal target for fat reduction",
        desc: "Protein-forward, moderate-carb nutrition designed to keep fullness high during steady fat reduction.",
      },
      obese: {
        img: "assets/meal-deficit.svg",
        alt: "High-volume fiber and lean protein target for calorie deficit",
        desc: "High-volume fiber paired with concentrated lean protein to control appetite in a structured calorie deficit.",
      },
    };

    const targetVisual = dietTargetMap[zone] || dietTargetMap.healthy;
    if (els.dietTargetImg) {
      els.dietTargetImg.src = targetVisual.img;
      els.dietTargetImg.alt = targetVisual.alt;
    }
    if (els.dietTargetDesc) {
      els.dietTargetDesc.textContent = targetVisual.desc;
    }

    els.mannequinCaption.textContent = caption;
    if (els.mannequinStation) {
      els.mannequinStation.dataset.bmiZone = zone;
    }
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

  // ---------------- Scroll-Triggered Anime Food Trolley & BMI Prompt ----------------
  const animeSection = document.getElementById("animeTrolleySection");
  const animeStageCard = document.getElementById("animeStageCard");
  let animeState = "idle";
  let animeArriveTimer = null;

  function resetAnimeTrolley() {
    if (animeArriveTimer) {
      clearTimeout(animeArriveTimer);
      animeArriveTimer = null;
    }
    if (!animeStageCard || animeState === "idle") return;
    animeState = "idle";
    animeStageCard.classList.remove("is-walking", "is-arrived");
  }

  function triggerAnimeTrolley() {
    if (!animeStageCard || animeState !== "idle") return;
    animeState = "walking";
    animeStageCard.classList.remove("is-arrived");
    animeStageCard.classList.add("is-walking");

    animeArriveTimer = setTimeout(() => {
      if (!animeStageCard) return;
      animeStageCard.classList.remove("is-walking");
      animeStageCard.classList.add("is-arrived");
      animeState = "arrived";
    }, 1250);
  }

  function evaluateAnimeScroll() {
    if (!animeSection || !animeStageCard) return;
    const homeView = document.getElementById("view-home");
    if (!homeView || homeView.hidden) {
      resetAnimeTrolley();
      return;
    }
    if (document.body.classList.contains("splash-locked")) return;

    const rect = animeSection.getBoundingClientRect();
    const scrolledDown = window.scrollY > 80;

    if (!scrolledDown || rect.top > window.innerHeight * 0.92) {
      resetAnimeTrolley();
      return;
    }

    if (scrolledDown && rect.top < window.innerHeight * 0.85 && rect.bottom > 60) {
      triggerAnimeTrolley();
    }
  }

  window.addEventListener("scroll", evaluateAnimeScroll, { passive: true });
  window.addEventListener("resize", evaluateAnimeScroll);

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

  const introVideo = document.getElementById("introMealVideo");

  // ---------------- Multi-Page View Router ----------------
  const pageViews = document.querySelectorAll(".page-view");
  const validViews = new Set(["home", "menu", "calculator", "plans", "gym-partners", "about"]);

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
      const splashActive = fuelboxSplash && !fuelboxSplash.hidden && !fuelboxSplash.classList.contains("stage-exit");
      if (targetView === "home" && !splashActive) {
        introVideo.play().catch(() => {});
      } else {
        introVideo.pause();
      }
    }

    if (targetView === "menu") {
      updateFuelTrayUI();
    }

    if (targetView !== "home") {
      resetAnimeTrolley();
    } else {
      setTimeout(evaluateAnimeScroll, 80);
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

  // ---------------- Weekly Rotating Menu & Daily Fuel Tray (BroTin-Inspired) ----------------
  const menuBoxesGrid = document.getElementById("menuBoxesGrid");
  const menuAddonsGrid = document.getElementById("menuAddonsGrid");
  const trayEls = {
    count: document.getElementById("trayCount"),
    calories: document.getElementById("trayCalories"),
    protein: document.getElementById("trayProtein"),
    carbs: document.getElementById("trayCarbs"),
    fats: document.getElementById("trayFats"),
    note: document.getElementById("trayTargetNote"),
    clearBtn: document.getElementById("trayClearBtn"),
    waBtn: document.getElementById("trayWaBtn"),
  };

  const menuState = {
    day: "mon",
    diet: "all",
    slot: "all",
    trayIds: new Set(),
  };

  const menuRotation = {
    mon: [
      { id: "mon-nv-l", day: "Mon", diet: "nonveg", slot: "lunch", name: "Lemon Pepper Chicken Bento", img: "assets/meal-protein.svg", kcal: 695, p: 76, c: 54, f: 18, netG: 620, desc: "Zesty seared chicken breast weighed to the gram with herb quinoa and steamed greens.", parts: ["Chicken 240g", "Herb Quinoa 140g", "Broccoli 100g", "Fresh Salad 95g", "Citrus Dip 45g"] },
      { id: "mon-nv-d", day: "Mon", diet: "nonveg", slot: "dinner", name: "Tandoori Chicken Tikka Box", img: "assets/meal-deficit.svg", kcal: 675, p: 74, c: 48, f: 19, netG: 605, desc: "Smoky char-grilled tandoori chicken paired with low-GI brown basmati and mint slaw.", parts: ["Tandoori Chicken 235g", "Brown Basmati 130g", "Sautéed Beans 100g", "Mint Slaw 100g", "Yogurt Mint 40g"] },
      { id: "mon-vg-l", day: "Mon", diet: "veg", slot: "lunch", name: "Tandoori Paneer Tikka Bento", img: "assets/meal-balanced.svg", kcal: 710, p: 58, c: 58, f: 24, netG: 615, desc: "High-protein low-fat malai paneer cubes with spiced chickpeas, quinoa, and greens.", parts: ["Low-Fat Paneer 220g", "Chickpea Quinoa 150g", "Bell Peppers 100g", "Garden Salad 105g", "Mint Chutney 40g"] },
      { id: "mon-vg-d", day: "Mon", diet: "veg", slot: "dinner", name: "Fresh Mint Tofu & Edamame Box", img: "assets/meal-wrap.svg", kcal: 660, p: 62, c: 52, f: 20, netG: 600, desc: "Firm herb-crusted tofu and edamame beans balanced for clean plant-based recovery.", parts: ["Firm Tofu 230g", "Edamame 90g", "Millet Pilaf 130g", "Cucumber Slaw 110g", "Sesame Herb 40g"] },
      { id: "mon-eg-l", day: "Mon", diet: "egg", slot: "lunch", name: "Pepper Egg-White & Paneer Bowl", img: "assets/meal-balanced.svg", kcal: 650, p: 64, c: 50, f: 19, netG: 590, desc: "Six-egg-white scramble paired with grilled paneer strips and roasted sweet potato.", parts: ["Egg Whites 210g", "Grilled Paneer 100g", "Sweet Potato 130g", "Spinach Corn 110g", "Herb Sauce 40g"] },
      { id: "mon-eg-d", day: "Mon", diet: "egg", slot: "dinner", name: "Masala Omelette & Soya Cutlet Box", img: "assets/meal-protein.svg", kcal: 680, p: 66, c: 52, f: 20, netG: 605, desc: "High-volume egg-white omelette with spiced soya medallions and crisp greens.", parts: ["Egg Omelette 200g", "Soya Chunks 110g", "Herbed Couscous 135g", "Roasted Zucchini 115g", "Garlic Yogurt 45g"] },
    ],
    tue: [
      { id: "tue-nv-l", day: "Tue", diet: "nonveg", slot: "lunch", name: "Pepper Chicken Steak Bento", img: "assets/meal-protein.svg", kcal: 715, p: 78, c: 52, f: 20, netG: 630, desc: "Cracked black-pepper chicken breast steak with mashed sweet potato and crisp beans.", parts: ["Chicken Steak 250g", "Sweet Potato 140g", "French Beans 100g", "Cherry Salad 95g", "Pepper Jus 45g"] },
      { id: "tue-nv-d", day: "Tue", diet: "nonveg", slot: "dinner", name: "Peri-Peri Herb Chicken Box", img: "assets/meal-deficit.svg", kcal: 685, p: 75, c: 49, f: 18, netG: 610, desc: "Flame-seared peri-peri chicken fillets with high-fiber red rice and avocado salad.", parts: ["Peri Chicken 240g", "Red Rice 130g", "Roasted Broccoli 105g", "Avocado Greens 95g", "Herb Vinaigrette 40g"] },
      { id: "tue-vg-l", day: "Tue", diet: "veg", slot: "lunch", name: "Smashed Soya & Quinoa Power Box", img: "assets/meal-balanced.svg", kcal: 690, p: 68, c: 58, f: 17, netG: 620, desc: "Protein-dense minced soya chunks tossed in roasted spices with quinoa and sprouts.", parts: ["Soya Granules 220g", "Tri-Color Quinoa 145g", "Sprouts Mix 100g", "Carrot Slaw 110g", "Lemon Tahini 45g"] },
      { id: "tue-vg-d", day: "Tue", diet: "veg", slot: "dinner", name: "Grilled Garlic Paneer Steak Box", img: "assets/meal-wrap.svg", kcal: 720, p: 60, c: 55, f: 25, netG: 610, desc: "Thick-cut herb paneer medallions with millet mash and crunchy bell-pepper greens.", parts: ["Herb Paneer 225g", "Foxtail Millet 135g", "Grilled Peppers 105g", "Lettuce Bowl 105g", "Coriander Dip 40g"] },
      { id: "tue-eg-l", day: "Tue", diet: "egg", slot: "lunch", name: "Peri-Peri Boiled Egg & Quinoa Bento", img: "assets/meal-balanced.svg", kcal: 645, p: 63, c: 51, f: 18, netG: 585, desc: "Seven-egg protein box (5 whites + 2 whole) with roasted veggies and spiced chickpeas.", parts: ["Eggs (5W+2F) 240g", "Boiled Chickpeas 110g", "Brown Rice 115g", "Fresh Salad 85g", "Peri Yogurt 35g"] },
      { id: "tue-eg-d", day: "Tue", diet: "egg", slot: "dinner", name: "Spinach Egg Frittata & Tofu Box", img: "assets/meal-protein.svg", kcal: 670, p: 65, c: 48, f: 21, netG: 595, desc: "Baked spinach egg-white frittata paired with grilled tofu strips and steamed broccoli.", parts: ["Egg Frittata 210g", "Grilled Tofu 110g", "Steamed Broccoli 120g", "Beetroot Slaw 110g", "Mustard Herb 45g"] },
    ],
    wed: [
      { id: "wed-nv-l", day: "Wed", diet: "nonveg", slot: "lunch", name: "Greek Herb Chicken & Tzatziki Box", img: "assets/meal-balanced.svg", kcal: 705, p: 77, c: 53, f: 19, netG: 625, desc: "Oregano-lemon grilled chicken with cucumber tzatziki, couscous, and roasted veggies.", parts: ["Greek Chicken 245g", "Herb Couscous 140g", "Zucchini Mix 100g", "Olive Salad 95g", "Tzatziki 45g"] },
      { id: "wed-nv-d", day: "Wed", diet: "nonveg", slot: "dinner", name: "Smoked Paprika Chicken & Millet Box", img: "assets/meal-deficit.svg", kcal: 680, p: 75, c: 47, f: 18, netG: 605, desc: "Lean paprika chicken strips paired with warm millet pilaf and crunchy cabbage slaw.", parts: ["Paprika Chicken 240g", "Little Millet 130g", "Green Beans 105g", "Cabbage Slaw 95g", "Garlic Dressing 35g"] },
      { id: "wed-vg-l", day: "Wed", diet: "veg", slot: "lunch", name: "Chilli Garlic Tofu & Bean Bento", img: "assets/meal-wrap.svg", kcal: 675, p: 63, c: 56, f: 19, netG: 615, desc: "Wok-tossed chilli garlic tofu with kidney beans, quinoa, and crisp Asian greens.", parts: ["Firm Tofu 235g", "Red Kidney Beans 115g", "Quinoa Blend 130g", "Bok Choy Greens 95g", "Tamari Ginger 40g"] },
      { id: "wed-vg-d", day: "Wed", diet: "veg", slot: "dinner", name: "Palak Paneer & Moong Protein Box", img: "assets/meal-balanced.svg", kcal: 705, p: 59, c: 54, f: 24, netG: 610, desc: "Creamy zero-cream spinach paneer paired with sprouted green moong and millet.", parts: ["Low-Fat Paneer 220g", "Moong Sprouts 110g", "Millet Rice 135g", "Cucumber Tomato 105g", "Spiced Curd 40g"] },
      { id: "wed-eg-l", day: "Wed", diet: "egg", slot: "lunch", name: "Herbed Egg-White & Chickpea Box", img: "assets/meal-protein.svg", kcal: 655, p: 64, c: 52, f: 18, netG: 595, desc: "High-protein egg-white medallions with roasted masala chickpeas and herb quinoa.", parts: ["Egg Medallions 220g", "Masala Chickpeas 120g", "Quinoa 120g", "Mixed Greens 95g", "Mint Yogurt 40g"] },
      { id: "wed-eg-d", day: "Wed", diet: "egg", slot: "dinner", name: "Shakshuka Egg & Soya Power Bowl", img: "assets/meal-deficit.svg", kcal: 670, p: 66, c: 49, f: 20, netG: 600, desc: "Roasted tomato-pepper egg shakshuka boosted with seared soya chunks and greens.", parts: ["Poached Eggs 210g", "Seared Soya 110g", "Whole Grain Toast 110g", "Arugula Salad 120g", "Herb Drizzle 50g"] },
    ],
    thu: [
      { id: "thu-nv-l", day: "Thu", diet: "nonveg", slot: "lunch", name: "Chettinad Grilled Chicken Bento", img: "assets/meal-protein.svg", kcal: 710, p: 76, c: 55, f: 19, netG: 625, desc: "Coimbatore-style roasted pepper Chettinad chicken with red rice and vegetable poriyal.", parts: ["Chettinad Chicken 245g", "Red Matta Rice 140g", "Beans Poriyal 105g", "Onion Cucumber 95g", "Curd Dip 40g"] },
      { id: "thu-nv-d", day: "Thu", diet: "nonveg", slot: "dinner", name: "Rosemary Garlic Chicken Steak Box", img: "assets/meal-deficit.svg", kcal: 685, p: 77, c: 46, f: 18, netG: 605, desc: "Tender rosemary chicken breast with roasted baby potatoes and steamed broccoli.", parts: ["Chicken Breast 250g", "Baby Potatoes 125g", "Broccoli Florets 105g", "Garden Greens 90g", "Mustard Herb 35g"] },
      { id: "thu-vg-l", day: "Thu", diet: "veg", slot: "lunch", name: "Kadai Paneer & Black Chana Box", img: "assets/meal-balanced.svg", kcal: 715, p: 61, c: 57, f: 23, netG: 620, desc: "Dry-roasted kadai paneer with protein-rich kala chana and brown basmati.", parts: ["Low-Fat Paneer 225g", "Kala Chana 115g", "Brown Basmati 135g", "Crunchy Salad 105g", "Mint Raita 40g"] },
      { id: "thu-vg-d", day: "Thu", diet: "veg", slot: "dinner", name: "Teriyaki Seared Tofu & Edamame Box", img: "assets/meal-wrap.svg", kcal: 665, p: 63, c: 54, f: 18, netG: 605, desc: "Zero-sugar glazed teriyaki tofu with edamame, sesame broccoli, and quinoa.", parts: ["Seared Tofu 235g", "Edamame Pods 95g", "Quinoa 135g", "Sesame Broccoli 100g", "Ginger Soy 40g"] },
      { id: "thu-eg-l", day: "Thu", diet: "egg", slot: "lunch", name: "Chettinad Egg-Roast & Paneer Bento", img: "assets/meal-balanced.svg", kcal: 675, p: 65, c: 51, f: 21, netG: 600, desc: "Spiced Chettinad egg-white roast paired with seared paneer and millet pilaf.", parts: ["Egg Roast 215g", "Seared Paneer 105g", "Millet Pilaf 135g", "Cabbage Carrot 105g", "Pepper Curd 40g"] },
      { id: "thu-eg-d", day: "Thu", diet: "egg", slot: "dinner", name: "Herb Scrambled Eggs & Lentil Box", img: "assets/meal-protein.svg", kcal: 650, p: 64, c: 50, f: 19, netG: 590, desc: "Fluffy herb-folded egg whites paired with warm spiced lentils and greens.", parts: ["Herb Eggs 225g", "Spiced Lentils 125g", "Sweet Potato 115g", "Fresh Salad 90g", "Yogurt Herb 35g"] },
    ],
    fri: [
      { id: "fri-nv-l", day: "Fri", diet: "nonveg", slot: "lunch", name: "Chipotle Grilled Chicken Power Box", img: "assets/meal-protein.svg", kcal: 720, p: 79, c: 54, f: 19, netG: 630, desc: "Smoky chipotle chicken breast with black beans, corn salsa, and herb rice.", parts: ["Chipotle Chicken 250g", "Black Beans 90g", "Herb Rice 130g", "Corn Tomato Salsa 115g", "Greek Crema 45g"] },
      { id: "fri-nv-d", day: "Fri", diet: "nonveg", slot: "dinner", name: "Teriyaki Sesame Chicken Bento", img: "assets/meal-deficit.svg", kcal: 690, p: 75, c: 51, f: 17, netG: 610, desc: "Clean honey-free teriyaki chicken strips with stir-fried greens and quinoa.", parts: ["Teriyaki Chicken 240g", "Quinoa 135g", "Stir-Fry Greens 110g", "Edamame Slaw 90g", "Sesame Dip 35g"] },
      { id: "fri-vg-l", day: "Fri", diet: "veg", slot: "lunch", name: "Chipotle Paneer & Black Bean Box", img: "assets/meal-balanced.svg", kcal: 715, p: 60, c: 58, f: 23, netG: 620, desc: "Char-grilled chipotle paneer with protein-rich black beans and lime quinoa.", parts: ["Chipotle Paneer 225g", "Black Beans 110g", "Lime Quinoa 140g", "Fajita Veggies 105g", "Salsa Verde 40g"] },
      { id: "fri-vg-d", day: "Fri", diet: "veg", slot: "dinner", name: "Soya Tikka & Lentil Macro Bento", img: "assets/meal-wrap.svg", kcal: 675, p: 69, c: 55, f: 16, netG: 615, desc: "High-protein tandoori soya chunks paired with masoor dal quinoa and crisp salad.", parts: ["Soya Tikka 225g", "Lentil Quinoa 145g", "Steamed Veggies 110g", "Cucumber Mint 95g", "Garlic Curd 40g"] },
      { id: "fri-eg-l", day: "Fri", diet: "egg", slot: "lunch", name: "Mexican Egg-White & Bean Bowl", img: "assets/meal-balanced.svg", kcal: 660, p: 64, c: 53, f: 18, netG: 595, desc: "Seasoned egg-white scramble with kidney beans, bell peppers, and corn salsa.", parts: ["Egg Scramble 220g", "Kidney Beans 115g", "Brown Rice 120g", "Pepper Corn Mix 100g", "Lime Yogurt 40g"] },
      { id: "fri-eg-d", day: "Fri", diet: "egg", slot: "dinner", name: "Pepper Egg & Herb Tofu Box", img: "assets/meal-protein.svg", kcal: 665, p: 66, c: 48, f: 20, netG: 595, desc: "Cracked pepper boiled eggs combined with seared herb tofu and roasted greens.", parts: ["Pepper Eggs 215g", "Herb Tofu 120g", "Roasted Broccoli 120g", "Millet Pilaf 105g", "Citrus Dip 35g"] },
    ],
    sat: [
      { id: "sat-nv-l", day: "Sat", diet: "nonveg", slot: "lunch", name: "Pesto Herb Chicken & Quinoa Box", img: "assets/meal-balanced.svg", kcal: 715, p: 76, c: 50, f: 22, netG: 625, desc: "Basil pesto-marinated grilled chicken breast with warm quinoa and roasted zucchini.", parts: ["Pesto Chicken 245g", "Warm Quinoa 135g", "Zucchini Peppers 110g", "Cherry Salad 95g", "Basil Yogurt 40g"] },
      { id: "sat-nv-d", day: "Sat", diet: "nonveg", slot: "dinner", name: "Grilled Garlic Herb Chicken & Greens", img: "assets/meal-deficit.svg", kcal: 675, p: 75, c: 45, f: 18, netG: 600, desc: "Weekend lean recovery bento with extra steamed veggies and clean complex carbs.", parts: ["Garlic Chicken 245g", "Sweet Potato 120g", "Broccoli Beans 110g", "Spinach Salad 90g", "Lemon Herb 35g"] },
      { id: "sat-vg-l", day: "Sat", diet: "veg", slot: "lunch", name: "Basil Pesto Paneer & Chickpea Box", img: "assets/meal-wrap.svg", kcal: 725, p: 60, c: 55, f: 25, netG: 620, desc: "Charred paneer tossed in fresh basil pesto with chickpeas and millet pilaf.", parts: ["Pesto Paneer 225g", "Boiled Chickpeas 115g", "Millet Pilaf 135g", "Fresh Greens 105g", "Herb Dressing 40g"] },
      { id: "sat-vg-d", day: "Sat", diet: "veg", slot: "dinner", name: "Smoky BBQ Tofu & Quinoa Bento", img: "assets/meal-balanced.svg", kcal: 670, p: 64, c: 54, f: 18, netG: 605, desc: "No-refined-sugar smoky spiced tofu paired with quinoa, edamame, and slaw.", parts: ["Smoky Tofu 235g", "Edamame Beans 90g", "Quinoa 135g", "Cabbage Slaw 105g", "Smoky Dip 40g"] },
      { id: "sat-eg-l", day: "Sat", diet: "egg", slot: "lunch", name: "Weekend Power Egg & Soya Bento", img: "assets/meal-protein.svg", kcal: 675, p: 67, c: 51, f: 19, netG: 600, desc: "High-protein Saturday special combining masala egg whites and spiced soya.", parts: ["Egg Whites 215g", "Spiced Soya 115g", "Red Rice 130g", "Garden Salad 100g", "Mint Yogurt 40g"] },
      { id: "sat-eg-d", day: "Sat", diet: "egg", slot: "dinner", name: "Avocado Egg-White & Paneer Bowl", img: "assets/meal-deficit.svg", kcal: 685, p: 65, c: 46, f: 23, netG: 595, desc: "Clean recovery dinner combining egg whites, grilled paneer, and fresh avocado.", parts: ["Egg Whites 210g", "Grilled Paneer 105g", "Fresh Avocado 70g", "Quinoa Greens 170g", "Lime Herb 40g"] },
    ],
  };

  const menuAddonsData = [
    { id: "addon-abc", name: "ABC Cold-Pressed Juice", desc: "Apple, beetroot & carrot • zero added sugar (250ml)", kcal: 105, p: 2, c: 24, f: 0 },
    { id: "addon-cuc", name: "Cucumber Mint Cooler", desc: "Hydrating cucumber, mint & Himalayan pink salt (250ml)", kcal: 42, p: 1, c: 9, f: 0 },
    { id: "addon-amla", name: "Amla Ginger Immunity Shot", desc: "Fresh Indian gooseberry & crushed ginger boost (100ml)", kcal: 30, p: 1, c: 7, f: 0 },
    { id: "addon-boost", name: "+100g Extra Protein Add-On", desc: "Extra weighed 100g grilled chicken breast or low-fat paneer", kcal: 165, p: 28, c: 2, f: 4 },
  ];

  function findMenuItemById(id) {
    for (const dayKey of Object.keys(menuRotation)) {
      const found = menuRotation[dayKey].find((item) => item.id === id);
      if (found) return found;
    }
    return menuAddonsData.find((item) => item.id === id) || null;
  }

  function updateFuelTrayUI() {
    if (!trayEls.count) return;
    let totalKcal = 0;
    let totalP = 0;
    let totalC = 0;
    let totalF = 0;
    const names = [];

    menuState.trayIds.forEach((id) => {
      const item = findMenuItemById(id);
      if (!item) return;
      totalKcal += item.kcal;
      totalP += item.p;
      totalC += item.c;
      totalF += item.f;
      names.push(`${item.day ? `[${item.day}] ` : ""}${item.name}`);
    });

    trayEls.count.textContent = String(menuState.trayIds.size);
    trayEls.calories.textContent = `${totalKcal.toLocaleString()} kcal`;
    trayEls.protein.textContent = `${totalP} g`;
    trayEls.carbs.textContent = `${totalC} g`;
    trayEls.fats.textContent = `${totalF} g`;

    const targetProtein = parseInt(els.outProtein ? els.outProtein.textContent : "136", 10) || 136;
    if (trayEls.note) {
      if (menuState.trayIds.size === 0) {
        trayEls.note.textContent = `Pick Lunch, Dinner, or Cold-Pressed Juices below to match your ${targetProtein}g daily protein target.`;
      } else {
        const pct = Math.round((totalP / targetProtein) * 100);
        trayEls.note.textContent = `${totalP}g / ${targetProtein}g of your BMI Calc daily protein target covered (${pct}%).`;
      }
    }

    if (trayEls.waBtn) {
      const msg =
        names.length > 0
          ? `Hi FuelBox! I'd like to order my Daily Fuel Tray: ${names.join(", ")} (Total: ${totalKcal} kcal, ${totalP}g Protein).`
          : "Hi FuelBox! I'd like to order from This Week's Protein Box Menu.";
      trayEls.waBtn.href = `https://wa.me/917810029931?text=${encodeURIComponent(msg)}`;
    }
  }

  function renderMenuBoxes() {
    if (!menuBoxesGrid) return;
    const dayItems = menuRotation[menuState.day] || menuRotation.mon;
    const filtered = dayItems.filter((item) => {
      const matchDiet = menuState.diet === "all" || item.diet === menuState.diet;
      const matchSlot = menuState.slot === "all" || item.slot === menuState.slot;
      return matchDiet && matchSlot;
    });

    menuBoxesGrid.innerHTML = "";
    const dietLabels = { nonveg: "Non-Veg", veg: "Pure Veg", egg: "Eggitarian" };

    filtered.forEach((box) => {
      const inTray = menuState.trayIds.has(box.id);
      const card = document.createElement("article");
      card.className = "white-panel menu-box-card";
      card.innerHTML = `
        <div class="menu-box-top">
          <span class="menu-diet-tag diet-${box.diet}">${dietLabels[box.diet] || box.diet}</span>
          <span class="menu-slot-tag">${box.day} &bull; ${box.slot === "lunch" ? "Lunch Box" : "Dinner Box"}</span>
        </div>
        <div class="menu-box-head">
          <img src="${box.img}" alt="${box.name}" class="menu-box-img" />
          <div>
            <h3>${box.name}</h3>
            <span class="menu-net-wt">Weighed: ${box.netG}g net &bull; 5-Compartment Bento</span>
          </div>
        </div>
        <p class="menu-box-desc">${box.desc}</p>
        <span class="compartment-label">5-Compartment Gram Breakdown</span>
        <div class="compartment-tags">
          ${box.parts.map((pt) => `<span>${pt}</span>`).join("")}
        </div>
        <div class="macro-strip-4">
          <div><small>Protein</small><strong>${box.p}g</strong></div>
          <div><small>Carbs</small><strong>${box.c}g</strong></div>
          <div><small>Fats</small><strong>${box.f}g</strong></div>
          <div><small>Calories</small><strong>${box.kcal}</strong></div>
        </div>
        <button type="button" class="btn btn-coral btn-sm menu-add-btn${inTray ? " added" : ""}" data-tray-toggle="${box.id}">
          ${inTray ? "✓ Added to Fuel Tray" : "+ Add to Fuel Tray"}
        </button>
      `;
      menuBoxesGrid.appendChild(card);
    });
  }

  function renderMenuAddons() {
    if (!menuAddonsGrid) return;
    menuAddonsGrid.innerHTML = "";
    menuAddonsData.forEach((addon) => {
      const inTray = menuState.trayIds.has(addon.id);
      const card = document.createElement("div");
      card.className = "addon-card";
      card.innerHTML = `
        <div>
          <strong>${addon.name}</strong>
          <small>${addon.desc}</small>
          <span class="addon-meta-pill">${addon.p}g Protein &bull; ${addon.kcal} kcal</span>
        </div>
        <button type="button" class="btn btn-dark-outline btn-sm menu-add-btn${inTray ? " added" : ""}" data-tray-toggle="${addon.id}">
          ${inTray ? "✓ Added" : "+ Add to Tray"}
        </button>
      `;
      menuAddonsGrid.appendChild(card);
    });
  }

  document.querySelectorAll(".menu-day-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      menuState.day = btn.dataset.menuDay;
      document.querySelectorAll(".menu-day-btn").forEach((b) => b.classList.toggle("active", b === btn));
      renderMenuBoxes();
    });
  });

  document.querySelectorAll(".menu-filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      menuState.diet = btn.dataset.menuDiet;
      document.querySelectorAll(".menu-filter-btn").forEach((b) => b.classList.toggle("active", b === btn));
      renderMenuBoxes();
    });
  });

  document.querySelectorAll(".menu-slot-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      menuState.slot = btn.dataset.menuSlot;
      document.querySelectorAll(".menu-slot-btn").forEach((b) => b.classList.toggle("active", b === btn));
      renderMenuBoxes();
    });
  });

  document.addEventListener("click", (e) => {
    const toggleBtn = e.target.closest("[data-tray-toggle]");
    if (!toggleBtn) return;
    const id = toggleBtn.dataset.trayToggle;
    if (menuState.trayIds.has(id)) {
      menuState.trayIds.delete(id);
    } else {
      menuState.trayIds.add(id);
    }
    renderMenuBoxes();
    renderMenuAddons();
    updateFuelTrayUI();
  });

  if (trayEls.clearBtn) {
    trayEls.clearBtn.addEventListener("click", () => {
      menuState.trayIds.clear();
      renderMenuBoxes();
      renderMenuAddons();
      updateFuelTrayUI();
    });
  }

  // Plans Page: Trial / Weekly / Monthly & 1-Box / 2-Box Frequency Toggles
  let selectedCadence = "weekly";
  let selectedFreq = "1meal";

  function syncPlanCardsUI() {
    const cadenceLabel =
      selectedCadence === "trial" ? "1-Day Trial" : selectedCadence === "monthly" ? "Monthly (26 Days, -11%)" : "Weekly (6 Days, Mon–Sat)";
    const cadenceShort =
      selectedCadence === "trial" ? "1-Day Trial" : selectedCadence === "monthly" ? "Monthly (26 Days • -11%)" : "Weekly (6 Days)";
    const freqLabel = selectedFreq === "2meals" ? "2 Boxes/Day (Lunch + Dinner, 2nd meal discount)" : "1 Box/Day";
    const freqShort = selectedFreq === "2meals" ? "2 Boxes / Day (Lunch + Dinner)" : "1 Box / Day";

    document.querySelectorAll(".plan-cadence-note").forEach((note) => {
      const base = note.dataset[selectedCadence] || "";
      note.textContent = selectedFreq === "2meals" ? `${base} • 2 Boxes/Day + Macro Coach` : base;
    });

    document.querySelectorAll(".plan-cycle-value").forEach((el) => {
      el.textContent = cadenceShort;
    });

    document.querySelectorAll(".plan-box-value").forEach((el) => {
      el.textContent = freqShort;
    });

    document.querySelectorAll(".plan-wa-order").forEach((link) => {
      const planName = link.dataset.planName || "FuelBox Plan";
      const msg = `Hi FuelBox! I'm interested in the ${planName} (${cadenceLabel}, ${freqLabel}).`;
      link.href = `https://wa.me/917810029931?text=${encodeURIComponent(msg)}`;
    });
  }

  document.querySelectorAll(".cadence-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedCadence = btn.dataset.cadence;
      document.querySelectorAll(".cadence-btn").forEach((b) => b.classList.toggle("active", b === btn));
      syncPlanCardsUI();
    });
  });

  document.querySelectorAll(".freq-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedFreq = btn.dataset.freq;
      document.querySelectorAll(".freq-btn").forEach((b) => b.classList.toggle("active", b === btn));
      syncPlanCardsUI();
    });
  });

  syncPlanCardsUI();

  // Plans Page: Single-Plan Slider / Carousel (Swipe, Drag, Arrow Buttons, Pills & Dots)
  const plansViewport = document.getElementById("plansViewport");
  const plansTrack = document.getElementById("plansTrack");
  const plansPrevBtn = document.getElementById("plansPrevBtn");
  const plansNextBtn = document.getElementById("plansNextBtn");
  const plansNextTextBtn = document.getElementById("plansNextTextBtn");
  const plansCounterBadge = document.getElementById("plansCounterBadge");
  const planSlides = plansTrack ? Array.from(plansTrack.querySelectorAll("[data-plan-slide]")) : [];
  const planStepPills = Array.from(document.querySelectorAll(".plan-step-pill"));
  const planDots = Array.from(document.querySelectorAll(".plans-dot"));
  const planNames = ["Lean Cut", "Balanced Fuel", "Muscle Bulk"];
  let activePlanIndex = 0;

  function goToPlanSlide(targetIndex) {
    if (!plansTrack || planSlides.length === 0) return;
    const total = planSlides.length;
    activePlanIndex = ((targetIndex % total) + total) % total;

    plansTrack.style.transform = `translateX(-${activePlanIndex * 100}%)`;

    planSlides.forEach((slide, idx) => {
      slide.setAttribute("aria-hidden", idx === activePlanIndex ? "false" : "true");
    });

    planStepPills.forEach((pill, idx) => {
      const isCurrent = idx === activePlanIndex;
      pill.classList.toggle("active", isCurrent);
      pill.setAttribute("aria-selected", isCurrent ? "true" : "false");
    });

    planDots.forEach((dot, idx) => {
      dot.classList.toggle("active", idx === activePlanIndex);
    });

    if (plansCounterBadge) {
      plansCounterBadge.textContent = `0${activePlanIndex + 1} / 0${total}`;
    }

    if (plansNextTextBtn) {
      const nextIdx = (activePlanIndex + 1) % total;
      plansNextTextBtn.textContent = `Next: ${planNames[nextIdx]} →`;
    }
  }

  if (plansPrevBtn) {
    plansPrevBtn.addEventListener("click", () => goToPlanSlide(activePlanIndex - 1));
  }
  if (plansNextBtn) {
    plansNextBtn.addEventListener("click", () => goToPlanSlide(activePlanIndex + 1));
  }
  if (plansNextTextBtn) {
    plansNextTextBtn.addEventListener("click", () => goToPlanSlide(activePlanIndex + 1));
  }

  planStepPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      const idx = Number.parseInt(pill.dataset.planIndex || "0", 10);
      goToPlanSlide(idx);
    });
  });

  planDots.forEach((dot) => {
    dot.addEventListener("click", () => {
      const idx = Number.parseInt(dot.dataset.planIndex || "0", 10);
      goToPlanSlide(idx);
    });
  });

  if (plansViewport && plansTrack) {
    plansViewport.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        goToPlanSlide(activePlanIndex + 1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goToPlanSlide(activePlanIndex - 1);
      }
    });

    let pointerStartX = 0;
    let pointerStartY = 0;
    let pointerDeltaX = 0;
    let isPointerDown = false;
    let isHorizontalDrag = false;
    let activePointerId = null;

    plansViewport.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      if (e.target.closest("a, button")) return;
      isPointerDown = true;
      isHorizontalDrag = false;
      pointerStartX = e.clientX;
      pointerStartY = e.clientY;
      pointerDeltaX = 0;
      activePointerId = e.pointerId;
    });

    plansViewport.addEventListener("pointermove", (e) => {
      if (!isPointerDown || e.pointerId !== activePointerId) return;
      const dx = e.clientX - pointerStartX;
      const dy = e.clientY - pointerStartY;

      if (!isHorizontalDrag) {
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
        if (Math.abs(dy) > Math.abs(dx)) {
          isPointerDown = false;
          return;
        }
        isHorizontalDrag = true;
        plansViewport.classList.add("is-dragging");
        if (plansViewport.setPointerCapture) {
          try {
            plansViewport.setPointerCapture(activePointerId);
          } catch {}
        }
      }

      pointerDeltaX = dx;
      plansTrack.style.transform = `translateX(calc(-${activePlanIndex * 100}% + ${pointerDeltaX}px))`;
    });

    function finishPlanDrag(e) {
      if (!isPointerDown || (e && e.pointerId !== activePointerId)) return;
      isPointerDown = false;
      plansViewport.classList.remove("is-dragging");
      if (plansViewport.releasePointerCapture && activePointerId !== null) {
        try {
          plansViewport.releasePointerCapture(activePointerId);
        } catch {}
      }
      activePointerId = null;

      if (!isHorizontalDrag) return;
      const threshold = Math.min(64, plansViewport.clientWidth * 0.14);
      if (pointerDeltaX < -threshold) {
        goToPlanSlide(activePlanIndex + 1);
      } else if (pointerDeltaX > threshold) {
        goToPlanSlide(activePlanIndex - 1);
      } else {
        goToPlanSlide(activePlanIndex);
      }
    }

    plansViewport.addEventListener("pointerup", finishPlanDrag);
    plansViewport.addEventListener("pointercancel", finishPlanDrag);

    // Trackpad / two-finger horizontal slide gesture support (wheel deltaX)
    let wheelAccumX = 0;
    let wheelLocked = false;
    let wheelAccumResetTimer = null;
    let wheelCooldownTimer = null;

    plansViewport.addEventListener(
      "wheel",
      (e) => {
        const absX = Math.abs(e.deltaX);
        const absY = Math.abs(e.deltaY);
        if (absX <= absY || absX < 2) return;

        e.preventDefault();

        if (wheelLocked) {
          clearTimeout(wheelCooldownTimer);
          wheelCooldownTimer = setTimeout(() => {
            wheelLocked = false;
            wheelAccumX = 0;
          }, 160);
          return;
        }

        wheelAccumX += e.deltaX;
        clearTimeout(wheelAccumResetTimer);
        wheelAccumResetTimer = setTimeout(() => {
          wheelAccumX = 0;
        }, 180);

        if (Math.abs(wheelAccumX) >= 36) {
          const direction = wheelAccumX > 0 ? 1 : -1;
          goToPlanSlide(activePlanIndex + direction);
          wheelAccumX = 0;
          wheelLocked = true;
          clearTimeout(wheelCooldownTimer);
          wheelCooldownTimer = setTimeout(() => {
            wheelLocked = false;
          }, 420);
        }
      },
      { passive: false }
    );
  }

  goToPlanSlide(0);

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
    if (raw.startsWith("gym-partners/")) {
      showPageView("gym-partners", { updateHash: false, scrollTop: false });
      return;
    }
    if (validViews.has(raw)) {
      showPageView(raw, { updateHash: false, scrollTop: false });
    }
  }

  window.addEventListener("hashchange", resolveViewFromHash);

  // ---------------- Website & Text Color Editor ----------------
  const COLOR_STORAGE_KEY = "fuelbox_color_editor_v2";
  const colorDrawer = document.getElementById("colorEditorDrawer");
  const openColorBtn = document.getElementById("openColorEditorBtn");
  const closeColorBtn = document.getElementById("closeColorEditorBtn");
  const cedSaveStatus = document.getElementById("cedSaveStatus");
  const cedResetBtn = document.getElementById("cedResetBtn");
  const themeInputs = document.querySelectorAll("[data-theme-var]");

  const defaultThemeColors = {
    "--bg-sage": "#e7efe1",
    "--bg-sage-deep": "#d8e4cf",
    "--bg-white": "#ffffff",
    "--coral": "#1f4d36",
    "--text-dark": "#1e2a22",
    "--text-muted": "#506055",
    "--text-on-coral": "#ffffff",
  };

  const colorPresets = {
    sage: { ...defaultThemeColors },
    cream: {
      "--bg-sage": "#faf4ec",
      "--bg-sage-deep": "#f0e5d7",
      "--bg-white": "#ffffff",
      "--coral": "#1f4d36",
      "--text-dark": "#1f2421",
      "--text-muted": "#5c6068",
      "--text-on-coral": "#ffffff",
    },
    sky: {
      "--bg-sage": "#e6f1f8",
      "--bg-sage-deep": "#d4e6f2",
      "--bg-white": "#ffffff",
      "--coral": "#2563eb",
      "--text-dark": "#162433",
      "--text-muted": "#4b6178",
      "--text-on-coral": "#ffffff",
    },
    sand: {
      "--bg-sage": "#f3efe6",
      "--bg-sage-deep": "#e6dfd1",
      "--bg-white": "#ffffff",
      "--coral": "#1f4d36",
      "--text-dark": "#23201b",
      "--text-muted": "#625c52",
      "--text-on-coral": "#ffffff",
    },
    midnight: {
      "--bg-sage": "#141b17",
      "--bg-sage-deep": "#1b2620",
      "--bg-white": "#1f2b24",
      "--coral": "#2b6648",
      "--text-dark": "#f2f6f3",
      "--text-muted": "#b4c4b9",
      "--text-on-coral": "#ffffff",
    },
  };

  let activeColors = { ...defaultThemeColors };

  function applyThemeVar(varName, hex) {
    document.documentElement.style.setProperty(varName, hex);
    if (varName === "--coral") {
      document.documentElement.style.setProperty("--coral-hover", `color-mix(in srgb, ${hex} 82%, #000000)`);
      document.documentElement.style.setProperty("--coral-light", `color-mix(in srgb, ${hex} 84%, #ffffff)`);
      document.documentElement.style.setProperty("--coral-soft", `color-mix(in srgb, ${hex} 14%, transparent)`);
    }
    if (varName === "--bg-sage") {
      const wavePath = document.querySelector(".hero-wave-wrap svg path:last-child");
      if (wavePath) wavePath.setAttribute("fill", hex);
      document.documentElement.style.setProperty("--bg-sage-soft", hex);
    }
    if (varName === "--text-dark") {
      document.documentElement.style.setProperty(
        "--border-sage",
        hex.toLowerCase() === "#f2f6f3" || hex.toLowerCase() === "#ffffff"
          ? "rgba(255, 255, 255, 0.14)"
          : "rgba(30, 42, 34, 0.12)"
      );
    }
    activeColors[varName] = hex;
  }

  function syncColorInputs() {
    themeInputs.forEach((input) => {
      const v = activeColors[input.dataset.themeVar];
      if (v) input.value = v;
    });
  }

  function saveThemeColors() {
    try {
      localStorage.setItem(COLOR_STORAGE_KEY, JSON.stringify(activeColors));
      if (cedSaveStatus) cedSaveStatus.textContent = "Saved";
    } catch {
      if (cedSaveStatus) cedSaveStatus.textContent = "Applied";
    }
  }

  function loadThemeColors() {
    try {
      const raw = localStorage.getItem(COLOR_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        Object.entries(parsed).forEach(([k, v]) => {
          if (k in defaultThemeColors && typeof v === "string") {
            applyThemeVar(k, v);
          }
        });
      }
    } catch {
      // Ignore corrupt localStorage
    }
    syncColorInputs();
  }

  function setColorDrawerOpen(open) {
    if (!colorDrawer || !openColorBtn) return;
    colorDrawer.classList.toggle("open", open);
    colorDrawer.setAttribute("aria-hidden", String(!open));
    openColorBtn.setAttribute("aria-expanded", String(open));
  }

  if (openColorBtn && colorDrawer) {
    openColorBtn.addEventListener("click", () => {
      setColorDrawerOpen(!colorDrawer.classList.contains("open"));
    });
  }

  if (closeColorBtn) {
    closeColorBtn.addEventListener("click", () => setColorDrawerOpen(false));
  }

  document.addEventListener("click", (e) => {
    if (
      colorDrawer &&
      colorDrawer.classList.contains("open") &&
      !colorDrawer.contains(e.target) &&
      openColorBtn &&
      !openColorBtn.contains(e.target)
    ) {
      setColorDrawerOpen(false);
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && colorDrawer && colorDrawer.classList.contains("open")) {
      setColorDrawerOpen(false);
    }
  });

  themeInputs.forEach((input) => {
    input.addEventListener("input", (e) => {
      applyThemeVar(input.dataset.themeVar, e.target.value);
      saveThemeColors();
    });
  });

  document.querySelectorAll("[data-color-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const preset = colorPresets[btn.dataset.colorPreset];
      if (!preset) return;
      Object.entries(preset).forEach(([k, v]) => applyThemeVar(k, v));
      syncColorInputs();
      saveThemeColors();
    });
  });

  if (cedResetBtn) {
    cedResetBtn.addEventListener("click", () => {
      localStorage.removeItem(COLOR_STORAGE_KEY);
      Object.entries(defaultThemeColors).forEach(([k, v]) => applyThemeVar(k, v));
      syncColorInputs();
      if (cedSaveStatus) cedSaveStatus.textContent = "Reset";
    });
  }

  loadThemeColors();

  // ---------------- Maps App Picker Modal ----------------
  const openMapsBtn = document.getElementById("openMapsBtn");
  const mapsModal = document.getElementById("mapsModal");
  const closeMapsBtn = document.getElementById("closeMapsBtn");

  function closeMapsModal() {
    if (!mapsModal) return;
    mapsModal.classList.remove("is-open");
    mapsModal.hidden = true;
    mapsModal.setAttribute("aria-hidden", "true");
  }

  if (openMapsBtn && mapsModal) {
    openMapsBtn.addEventListener("click", () => {
      mapsModal.hidden = false;
      mapsModal.classList.add("is-open");
      mapsModal.setAttribute("aria-hidden", "false");
    });

    if (closeMapsBtn) {
      closeMapsBtn.addEventListener("click", closeMapsModal);
    }

    mapsModal.addEventListener("click", (e) => {
      if (e.target === mapsModal) closeMapsModal();
    });

    mapsModal.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMapsModal);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !mapsModal.hidden) closeMapsModal();
    });
  }

  // Initial Render
  buildRulerTicks();
  syncMetricInputs();
  recalculate();
  renderMenuBoxes();
  renderMenuAddons();
  updateFuelTrayUI();
  resolveViewFromHash();
})();
