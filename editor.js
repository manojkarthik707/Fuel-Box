(function () {
  "use strict";

  const STORAGE_KEY = "fuelbox_editor_state_v1";

  const drawer = document.getElementById("editorDrawer");
  const openBtn = document.getElementById("openEditorBtn");
  const fabBtn = document.getElementById("editorFab");
  const closeBtn = document.getElementById("closeEditorBtn");
  const saveStatus = document.getElementById("editorSaveStatus");

  const tabs = document.querySelectorAll(".editor-tab");
  const panes = document.querySelectorAll(".editor-pane");
  const toggleInlineEdit = document.getElementById("toggleInlineEdit");

  const quickFields = {
    eyebrow: document.getElementById("edEyebrow"),
    hero1: document.getElementById("edHero1"),
    hero2: document.getElementById("edHero2"),
    hero3: document.getElementById("edHero3"),
    heroDesc: document.getElementById("edHeroDesc"),
    heroCta: document.getElementById("edHeroCta"),
  };

  const colorInputs = document.querySelectorAll("[data-css-var]");
  const presetBtns = document.querySelectorAll("[data-theme-preset]");

  const downloadHtmlBtn = document.getElementById("edDownloadHtmlBtn");
  const exportJsonBtn = document.getElementById("edExportJsonBtn");
  const importJsonInput = document.getElementById("edImportJsonInput");
  const resetAllBtn = document.getElementById("edResetAllBtn");

  // Assign stable editable keys to site text elements
  const editableSelectors = [
    ".hero-copy .tracked-eyebrow",
    ".hero-stack span",
    ".hero-desc",
    ".hero-actions .btn-coral",
    ".hero-actions .btn-dark-outline",
    ".goal-strip-head h2",
    ".goal-strip-sub",
    ".goal-tile strong",
    ".goal-tile small",
    ".calc-banner-inner h2",
    ".banner-sub",
    ".arch-split h3",
    ".arch-split p",
    ".footer-note",
  ];

  const editableNodes = [];
  const seen = new Set();

  editableSelectors.forEach((sel) => {
    document.querySelectorAll(sel).forEach((el) => {
      if (seen.has(el) || el.closest("#editorDrawer")) return;
      seen.add(el);
      const idx = editableNodes.length;
      el.setAttribute("data-editable", "true");
      el.setAttribute("data-ed-key", `node-${idx}`);
      editableNodes.push(el);
    });
  });

  // Explicit quick-field targets
  const targets = {
    eyebrow: document.querySelector(".hero-copy .tracked-eyebrow"),
    hero1: document.querySelector(".hero-stack span:nth-child(1)"),
    hero2: document.querySelector(".hero-stack span:nth-child(2)"),
    hero3: document.querySelector(".hero-stack span:nth-child(3)"),
    heroDesc: document.querySelector(".hero-desc"),
    heroCta: document.querySelector(".hero-actions .btn-coral"),
  };

  let state = {
    texts: {},
    colors: {},
  };

  function markSaved(label) {
    saveStatus.textContent = label || "Saved";
  }

  function loadStoredState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        state = {
          texts: parsed.texts || {},
          colors: parsed.colors || {},
        };
      }
    } catch {
      // Ignore corrupt localStorage
    }
  }

  function persistState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      markSaved("Saved locally");
    } catch {
      markSaved("Memory only");
    }
  }

  function syncQuickFieldsFromDom() {
    if (targets.eyebrow) quickFields.eyebrow.value = targets.eyebrow.textContent.trim();
    if (targets.hero1) quickFields.hero1.value = targets.hero1.textContent.trim();
    if (targets.hero2) quickFields.hero2.value = targets.hero2.textContent.trim();
    if (targets.hero3) quickFields.hero3.value = targets.hero3.textContent.trim();
    if (targets.heroDesc) quickFields.heroDesc.value = targets.heroDesc.textContent.trim();
    if (targets.heroCta) quickFields.heroCta.value = targets.heroCta.textContent.replace("→", "").trim();
  }

  function applyColorVar(varName, hex) {
    document.documentElement.style.setProperty(varName, hex);
    if (varName === "--bg-sage") {
      const wavePath = document.querySelector(".hero-wave-wrap svg path:last-child");
      if (wavePath) wavePath.setAttribute("fill", hex);
    }
    state.colors[varName] = hex;
  }

  function applyStoredState() {
    // Texts
    Object.entries(state.texts).forEach(([key, textVal]) => {
      const el = document.querySelector(`[data-ed-key="${key}"]`);
      if (el && typeof textVal === "string") {
        el.textContent = textVal;
      }
    });

    // Colors
    Object.entries(state.colors).forEach(([varName, hex]) => {
      applyColorVar(varName, hex);
      const input = document.querySelector(`[data-css-var="${varName}"]`);
      if (input) input.value = hex;
    });

    syncQuickFieldsFromDom();
  }

  // Inline Editing Mode
  function setInlineEditEnabled(enabled) {
    const active = enabled && drawer.classList.contains("open");
    document.body.classList.toggle("is-editing-inline", active);
    editableNodes.forEach((el) => {
      el.contentEditable = active ? "true" : "false";
    });
  }

  editableNodes.forEach((el) => {
    el.addEventListener("click", (e) => {
      if (document.body.classList.contains("is-editing-inline") && el.tagName === "A") {
        e.preventDefault();
      }
    });

    el.addEventListener("input", () => {
      const key = el.getAttribute("data-ed-key");
      state.texts[key] = el.textContent;
      syncQuickFieldsFromDom();
      persistState();
    });
  });

  // Drawer Open / Close
  function openDrawer() {
    drawer.classList.add("open");
    drawer.setAttribute("aria-hidden", "false");
    setInlineEditEnabled(toggleInlineEdit.checked);
  }

  function closeDrawer() {
    drawer.classList.remove("open");
    drawer.setAttribute("aria-hidden", "true");
    setInlineEditEnabled(false);
  }

  if (openBtn) openBtn.addEventListener("click", openDrawer);
  if (fabBtn) fabBtn.addEventListener("click", openDrawer);
  if (closeBtn) closeBtn.addEventListener("click", closeDrawer);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && drawer.classList.contains("open")) {
      closeDrawer();
    }
  });

  toggleInlineEdit.addEventListener("change", () => {
    setInlineEditEnabled(toggleInlineEdit.checked);
  });

  // Tabs
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const id = tab.dataset.edTab;
      tabs.forEach((t) => t.classList.toggle("active", t === tab));
      panes.forEach((p) => p.classList.toggle("active", p.dataset.edPane === id));
    });
  });

  // Quick Text Fields -> DOM
  function bindQuickInput(inputEl, targetEl, suffix) {
    if (!inputEl || !targetEl) return;
    inputEl.addEventListener("input", () => {
      targetEl.textContent = suffix ? `${inputEl.value} ${suffix}` : inputEl.value;
      const key = targetEl.getAttribute("data-ed-key");
      if (key) state.texts[key] = targetEl.textContent;
      persistState();
    });
  }

  bindQuickInput(quickFields.eyebrow, targets.eyebrow);
  bindQuickInput(quickFields.hero1, targets.hero1);
  bindQuickInput(quickFields.hero2, targets.hero2);
  bindQuickInput(quickFields.hero3, targets.hero3);
  bindQuickInput(quickFields.heroDesc, targets.heroDesc);
  bindQuickInput(quickFields.heroCta, targets.heroCta, "→");

  // Color Pickers
  colorInputs.forEach((input) => {
    input.addEventListener("input", (e) => {
      applyColorVar(input.dataset.cssVar, e.target.value);
      persistState();
    });
  });

  // 1-Click Theme Palettes
  const themePalettes = {
    sage: {
      "--bg-sage": "#e7efe1",
      "--bg-sage-deep": "#d8e4cf",
      "--bg-white": "#ffffff",
      "--coral": "#ff5436",
      "--text-dark": "#1e2a22",
      "--text-muted": "#506055",
    },
    cream: {
      "--bg-sage": "#faf4ec",
      "--bg-sage-deep": "#f0e5d7",
      "--bg-white": "#ffffff",
      "--coral": "#ff5436",
      "--text-dark": "#1f2421",
      "--text-muted": "#5c6068",
    },
    sky: {
      "--bg-sage": "#e6f1f8",
      "--bg-sage-deep": "#d4e6f2",
      "--bg-white": "#ffffff",
      "--coral": "#2563eb",
      "--text-dark": "#162433",
      "--text-muted": "#4b6178",
    },
    sand: {
      "--bg-sage": "#f3efe6",
      "--bg-sage-deep": "#e6dfd1",
      "--bg-white": "#ffffff",
      "--coral": "#ea580c",
      "--text-dark": "#23201b",
      "--text-muted": "#625c52",
    },
  };

  presetBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const palette = themePalettes[btn.dataset.themePreset];
      if (!palette) return;
      Object.entries(palette).forEach(([varName, hex]) => {
        applyColorVar(varName, hex);
        const input = document.querySelector(`[data-css-var="${varName}"]`);
        if (input) input.value = hex;
      });
      persistState();
    });
  });

  // Download Updated HTML Snapshot
  downloadHtmlBtn.addEventListener("click", () => {
    const clone = document.documentElement.cloneNode(true);
    clone.querySelector("body").classList.remove("is-editing-inline");
    clone.querySelectorAll("[contenteditable]").forEach((el) => el.removeAttribute("contenteditable"));

    const customCss = Object.entries(state.colors)
      .map(([k, v]) => `  ${k}: ${v};`)
      .join("\n");

    if (customCss) {
      const styleTag = document.createElement("style");
      styleTag.textContent = `:root {\n${customCss}\n}`;
      clone.querySelector("head").appendChild(styleTag);
    }

    const htmlString = "<!DOCTYPE html>\n" + clone.outerHTML;
    const blob = new Blob([htmlString], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "fuelbox-edited.html";
    a.click();
    URL.revokeObjectURL(url);
  });

  // Export JSON
  exportJsonBtn.addEventListener("click", () => {
    const payload = {
      texts: state.texts,
      colors: state.colors,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "fuelbox-edits.json";
    a.click();
    URL.revokeObjectURL(url);
  });

  // Import JSON
  importJsonInput.addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        state = {
          texts: parsed.texts || {},
          colors: parsed.colors || {},
        };
        applyStoredState();
        persistState();
      } catch {
        alert("Could not parse that JSON edits file.");
      }
    };
    reader.readAsText(file);
  });

  // Reset All
  resetAllBtn.addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEY);
    window.location.reload();
  });

  // Initialize
  loadStoredState();
  applyStoredState();
})();
