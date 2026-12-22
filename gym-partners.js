(function () {
  "use strict";

  /* ==========================================================================
     FuelBox Fitness Network — Gym Partners Frontend Module
     Pure Vanilla JS + LocalStorage | Spring Boot & MySQL API Ready
     ========================================================================== */

  // ---------------- Future Backend Integration Config ----------------
  const API_CONFIG = {
    // Replace with your live Spring Boot backend base URL when ready
    // e.g. baseUrl: "https://api.thefuelbox.in/api/v1"
    baseUrl: null,
    endpoints: {
      gyms: "/gyms",
      partnershipRequests: "/gym-partners/requests",
      membershipEnquiries: "/gym-partners/enquiries",
      infoReports: "/gym-partners/reports",
    },
  };

  const STORAGE_KEYS = {
    partnerRequests: "fuelbox_gym_partner_requests_v1",
    membershipEnquiries: "fuelbox_gym_membership_enquiries_v1",
    infoReports: "fuelbox_gym_info_reports_v1",
  };

  // ---------------- Facility Registry (Icons + Labels) ----------------
  const FACILITY_CATALOG = {
    "Strength Training": {
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 6.5v11M17.5 6.5v11M3 9.5v5M21 9.5v5M6.5 12h11"/></svg>`,
    },
    Cardio: {
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12h4l3-7 4 14 3-7h4"/></svg>`,
    },
    "Functional Training": {
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="5" r="2.2"/><path d="M5 10l7 2 7-2M12 12v5l-4 4M12 17l4 4"/></svg>`,
    },
    "Personal Training": {
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="7" r="3"/><path d="M3 20v-1a5 5 0 0110 0v1"/><path d="M16 11l2 2 4-4"/></svg>`,
    },
    "Group Classes": {
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20v-1a5 5 0 0110 0v1M14 20v-.5a4 4 0 017 0v.5"/></svg>`,
    },
    "Locker Facilities": {
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M12 3v18M8 8v2M16 8v2"/></svg>`,
    },
    "Shower Facilities": {
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h16a1 1 0 00-1-1 7 7 0 00-14 0 1 1 0 00-1 1zM12 4V2M7 16v.01M12 17v.01M17 16v.01M9 20v.01M15 20v.01"/></svg>`,
    },
  };

  /* ==========================================================================
     REAL PARTNER GYMS (Keep empty until approved partner records are supplied)
     Use the exact schema documented below so Spring Boot / MySQL API responses
     can drop in directly without rewriting UI code.
     ========================================================================== */
  const REAL_PARTNER_GYMS = [];

  /* ==========================================================================
     DEMONSTRATION PROFILES (UI Preview Only — Clearly Labeled)
     NOTE: No real gym names, addresses, actual prices, ratings, or fake trainer
     credentials are invented here. Replace via REAL_PARTNER_GYMS or API.
     ========================================================================== */
  const DEMO_PARTNER_GYMS = [
    {
      gymId: "demo-fitness-studio",
      isDemo: true,
      gymName: "Sample Fitness Studio",
      gymLogo: null, // Replace with logo URL e.g. "assets/partner-logos/..."
      logoInitials: "FS",
      gymType: "Boutique Studio",
      coverImage: "assets/gp-sample-studio.jpg",
      description:
        "Demonstration profile showcasing how a boutique fitness and functional training studio appears on the FuelBox Fitness Network. Replace this summary with approved studio details.",
      location: "Demo Area A (Placeholder)",
      address: "Address pending verification — replace with approved gym street address.",
      mapUrl: null,
      contactNumber: null, // e.g. "+91XXXXXXXXXX" once approved
      whatsappNumber: null, // e.g. "91XXXXXXXXXX" once approved
      email: null, // e.g. "hello@partnerstudio.example" once approved
      facilities: [
        "Strength Training",
        "Functional Training",
        "Personal Training",
        "Group Classes",
        "Locker Facilities",
      ],
      trainers: [], // Leave empty until verified trainer profiles & qualifications are provided
      membershipPlans: [
        {
          tier: "Monthly Plan",
          priceVerified: false,
          priceAmount: null,
          priceLabel: "To be confirmed by gym",
          features: [
            "Access to confirmed studio zones",
            "Class & session inclusions confirmed at desk",
            "Pricing updated once verified by partner",
          ],
        },
        {
          tier: "Quarterly Plan",
          priceVerified: false,
          priceAmount: null,
          priceLabel: "To be confirmed by gym",
          features: [
            "3-month commitment terms set by gym",
            "Optional personal training add-ons",
            "Pricing updated once verified by partner",
          ],
        },
        {
          tier: "Annual Plan",
          priceVerified: false,
          priceAmount: null,
          priceLabel: "To be confirmed by gym",
          features: [
            "12-month membership terms set by gym",
            "Pause/freeze policy confirmed by partner",
            "Pricing updated once verified by partner",
          ],
        },
      ],
      monthlyFeeVerified: false,
      monthlyFeeAmount: null,
      openingHours: {
        weekdays: "Pending confirmation",
        weekend: "Pending confirmation",
      },
      gallery: [
        { src: "assets/gp-sample-studio.jpg", caption: "Demonstration photo — boutique studio floor" },
        { src: "assets/gp-hero-gym.jpg", caption: "Demonstration photo — functional training area" },
        { src: "assets/gp-gallery-cardio.jpg", caption: "Demonstration photo — cardio zone" },
      ],
      partnerStatus: "Demo Profile",
      addedDate: "2026-12-10",
      lastUpdated: "Demo placeholder — awaiting partner data",
      verificationNote:
        "Demonstration listing only. Real FuelBox Partner badges confirm submitted partnership information has been reviewed.",
      approvedOffers: [], // Populate only when approved by BOTH FuelBox and the gym
    },
    {
      gymId: "demo-strength-club",
      isDemo: true,
      gymName: "Sample Strength Club",
      gymLogo: null,
      logoInitials: "SC",
      gymType: "Strength & Barbell",
      coverImage: "assets/gp-sample-strength.jpg",
      description:
        "Demonstration profile illustrating how a strength and resistance training club is presented with confirmed facilities, plans, and FuelBox nutrition alignment.",
      location: "Demo Area B (Placeholder)",
      address: "Address pending verification — replace with approved gym street address.",
      mapUrl: null,
      contactNumber: null,
      whatsappNumber: null,
      email: null,
      facilities: [
        "Strength Training",
        "Cardio",
        "Personal Training",
        "Locker Facilities",
        "Shower Facilities",
      ],
      trainers: [],
      membershipPlans: [
        {
          tier: "Monthly Plan",
          priceVerified: false,
          priceAmount: null,
          priceLabel: "To be confirmed by gym",
          features: [
            "Strength floor & free weights access",
            "Cardio equipment access",
            "Pricing updated once verified by partner",
          ],
        },
        {
          tier: "Quarterly Plan",
          priceVerified: false,
          priceAmount: null,
          priceLabel: "To be confirmed by gym",
          features: [
            "Full gym access for 3 months",
            "PT packages confirmed directly with gym",
            "Pricing updated once verified by partner",
          ],
        },
        {
          tier: "Annual Plan",
          priceVerified: false,
          priceAmount: null,
          priceLabel: "To be confirmed by gym",
          features: [
            "Full gym access for 12 months",
            "Renewal & locker rules confirmed by gym",
            "Pricing updated once verified by partner",
          ],
        },
      ],
      monthlyFeeVerified: false,
      monthlyFeeAmount: null,
      openingHours: {
        weekdays: "Pending confirmation",
        weekend: "Pending confirmation",
      },
      gallery: [
        { src: "assets/gp-sample-strength.jpg", caption: "Demonstration photo — barbell & rack zone" },
        { src: "assets/gp-gallery-cardio.jpg", caption: "Demonstration photo — conditioning cardio deck" },
        { src: "assets/gp-hero-gym.jpg", caption: "Demonstration photo — evening floor lighting" },
      ],
      partnerStatus: "Demo Profile",
      addedDate: "2026-12-15",
      lastUpdated: "Demo placeholder — awaiting partner data",
      verificationNote:
        "Demonstration listing only. Real FuelBox Partner badges confirm submitted partnership information has been reviewed.",
      approvedOffers: [],
    },
    {
      gymId: "demo-training-arena",
      isDemo: true,
      gymName: "Sample Training Arena",
      gymLogo: null,
      logoInitials: "TA",
      gymType: "Athletic & Cross-Training",
      coverImage: "assets/gp-gallery-cardio.jpg",
      description:
        "Demonstration profile showing a spacious multi-discipline athletic training arena ready to showcase confirmed equipment zones, timings, and joint community campaigns.",
      location: "Demo Area C (Placeholder)",
      address: "Address pending verification — replace with approved gym street address.",
      mapUrl: null,
      contactNumber: null,
      whatsappNumber: null,
      email: null,
      facilities: [
        "Strength Training",
        "Cardio",
        "Functional Training",
        "Group Classes",
        "Locker Facilities",
        "Shower Facilities",
      ],
      trainers: [],
      membershipPlans: [
        {
          tier: "Monthly Plan",
          priceVerified: false,
          priceAmount: null,
          priceLabel: "To be confirmed by gym",
          features: [
            "Arena & conditioning floor access",
            "Group class schedule confirmed by gym",
            "Pricing updated once verified by partner",
          ],
        },
        {
          tier: "Quarterly Plan",
          priceVerified: false,
          priceAmount: null,
          priceLabel: "To be confirmed by gym",
          features: [
            "3-month arena membership terms",
            "Community challenge eligibility where offered",
            "Pricing updated once verified by partner",
          ],
        },
        {
          tier: "Annual Plan",
          priceVerified: false,
          priceAmount: null,
          priceLabel: "To be confirmed by gym",
          features: [
            "12-month arena membership terms",
            "Official terms confirmed by partner gym",
            "Pricing updated once verified by partner",
          ],
        },
      ],
      monthlyFeeVerified: false,
      monthlyFeeAmount: null,
      openingHours: {
        weekdays: "Pending confirmation",
        weekend: "Pending confirmation",
      },
      gallery: [
        { src: "assets/gp-gallery-cardio.jpg", caption: "Demonstration photo — conditioning arena floor" },
        { src: "assets/gp-sample-strength.jpg", caption: "Demonstration photo — strength & resistance zone" },
        { src: "assets/gp-collab-lifestyle.jpg", caption: "Demonstration photo — nutrition lounge & recovery" },
      ],
      partnerStatus: "Demo Profile",
      addedDate: "2026-12-20",
      lastUpdated: "Demo placeholder — awaiting partner data",
      verificationNote:
        "Demonstration listing only. Real FuelBox Partner badges confirm submitted partnership information has been reviewed.",
      approvedOffers: [],
    },
  ];

  // Combine real approved gyms with demo gyms only when no real gyms exist yet
  function getActiveGymDataset() {
    if (REAL_PARTNER_GYMS.length > 0) return REAL_PARTNER_GYMS;
    return DEMO_PARTNER_GYMS;
  }

  // Async-ready loader for future Spring Boot backend integration
  async function loadGymsData() {
    if (API_CONFIG.baseUrl) {
      const response = await fetch(`${API_CONFIG.baseUrl}${API_CONFIG.endpoints.gyms}`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    }
    return getActiveGymDataset();
  }

  // ---------------- DOM Helpers ----------------
  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function readStorageArray(key) {
    try {
      const raw = localStorage.getItem(key);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function writeStorageArray(key, arr) {
    try {
      localStorage.setItem(key, JSON.stringify(arr));
      return true;
    } catch {
      return false;
    }
  }

  function getBadgeMarkup(gym) {
    const checkIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg>`;
    if (gym.isDemo) {
      return `<span class="gp-badge gp-badge-demo" title="Demonstration profile only — real partner details pending">Demo Profile</span>`;
    }
    return `<span class="gp-badge gp-badge-partner" title="Submitted partnership information has been checked by FuelBox">${checkIcon} FuelBox Partner</span>`;
  }

  function getFacilityIcon(name) {
    return (
      (FACILITY_CATALOG[name] && FACILITY_CATALOG[name].icon) ||
      `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9 12l2 2 4-4"/></svg>`
    );
  }

  // ---------------- State ----------------
  const state = {
    gyms: [],
    search: "",
    location: "all",
    gymType: "all",
    facility: "all",
    budget: "all",
    sort: "recent",
    activeGymId: null,
  };

  // ---------------- DOM References ----------------
  const els = {
    root: document.getElementById("view-gym-partners"),
    directoryView: document.getElementById("gpDirectoryView"),
    profileView: document.getElementById("gpProfileView"),
    profileContent: document.getElementById("gpProfileContent"),
    backToListBtn: document.getElementById("gpBackToListBtn"),

    searchInput: document.getElementById("gpSearchInput"),
    locationFilter: document.getElementById("gpLocationFilter"),
    typeFilter: document.getElementById("gpTypeFilter"),
    facilityFilter: document.getElementById("gpFacilityFilter"),
    budgetFilter: document.getElementById("gpBudgetFilter"),
    sortSelect: document.getElementById("gpSortSelect"),
    resetFiltersBtn: document.getElementById("gpResetFiltersBtn"),
    resultsCount: document.getElementById("gpResultsCount"),
    gymsGrid: document.getElementById("gpGymsGrid"),
    demoBanner: document.getElementById("gpDemoBanner"),
    coverflow: document.getElementById("gpCoverflow"),
    coverflowViewport: document.getElementById("gpCoverflowViewport"),
    cfPrev: document.getElementById("gpCfPrev"),
    cfNext: document.getElementById("gpCfNext"),
    cfDots: document.getElementById("gpCfDots"),
    cfCursor: document.getElementById("gpCfCursor"),
    cfCursorLabel: document.getElementById("gpCfCursorLabel"),

    togglePartnerFormBtn: document.getElementById("gpTogglePartnerFormBtn"),
    partnerFormWrap: document.getElementById("gpPartnerFormWrap"),
    closePartnerFormBtn: document.getElementById("gpClosePartnerFormBtn"),
    partnerForm: document.getElementById("gpPartnerForm"),
    partnerFormFeedback: document.getElementById("gpPartnerFormFeedback"),
    savedRequestsWrap: document.getElementById("gpSavedRequestsWrap"),
    savedRequestsToggle: document.getElementById("gpSavedRequestsToggle"),
    savedRequestsList: document.getElementById("gpSavedRequestsList"),

    lightboxBackdrop: document.getElementById("gpLightboxBackdrop"),
    lightboxImg: document.getElementById("gpLightboxImg"),
    lightboxCaption: document.getElementById("gpLightboxCaption"),
    lightboxClose: document.getElementById("gpLightboxClose"),

    enquiryBackdrop: document.getElementById("gpEnquiryBackdrop"),
    enquiryTitle: document.getElementById("gpEnquiryTitle"),
    enquiryGymNote: document.getElementById("gpEnquiryGymNote"),
    enquiryForm: document.getElementById("gpEnquiryForm"),
    enquiryGymId: document.getElementById("gpEnquiryGymId"),
    enquiryFeedback: document.getElementById("gpEnquiryFeedback"),
    enquiryClose: document.getElementById("gpEnquiryClose"),

    reportBackdrop: document.getElementById("gpReportBackdrop"),
    reportTitle: document.getElementById("gpReportTitle"),
    reportForm: document.getElementById("gpReportForm"),
    reportGymId: document.getElementById("gpReportGymId"),
    reportFeedback: document.getElementById("gpReportFeedback"),
    reportClose: document.getElementById("gpReportClose"),
  };

  if (!els.root) return;

  // ---------------- Populate Dynamic Filter Options ----------------
  function populateFilterDropdowns() {
    const locations = [...new Set(state.gyms.map((g) => g.location).filter(Boolean))];
    const types = [...new Set(state.gyms.map((g) => g.gymType).filter(Boolean))];
    const facilities = [...new Set(state.gyms.flatMap((g) => g.facilities || []))];

    if (els.locationFilter) {
      els.locationFilter.innerHTML =
        `<option value="all">All Locations</option>` +
        locations.map((loc) => `<option value="${escapeHtml(loc)}">${escapeHtml(loc)}</option>`).join("");
    }

    if (els.typeFilter) {
      els.typeFilter.innerHTML =
        `<option value="all">All Gym Types</option>` +
        types.map((t) => `<option value="${escapeHtml(t)}">${escapeHtml(t)}</option>`).join("");
    }

    if (els.facilityFilter) {
      els.facilityFilter.innerHTML =
        `<option value="all">All Facilities</option>` +
        facilities.map((f) => `<option value="${escapeHtml(f)}">${escapeHtml(f)}</option>`).join("");
    }

    if (els.demoBanner) {
      const hasOnlyDemo = state.gyms.length > 0 && state.gyms.every((g) => g.isDemo);
      els.demoBanner.hidden = !hasOnlyDemo;
    }
  }

  // ---------------- Filtering & Sorting ----------------
  function getFilteredGyms() {
    const q = state.search.trim().toLowerCase();

    const filtered = state.gyms.filter((gym) => {
      if (q) {
        const haystack = [
          gym.gymName,
          gym.location,
          gym.gymType,
          gym.description,
          ...(gym.facilities || []),
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      if (state.location !== "all" && gym.location !== state.location) return false;
      if (state.gymType !== "all" && gym.gymType !== state.gymType) return false;
      if (state.facility !== "all" && !(gym.facilities || []).includes(state.facility)) return false;

      if (state.budget !== "all") {
        // Only match gyms that have verified numeric pricing
        if (!gym.monthlyFeeVerified || typeof gym.monthlyFeeAmount !== "number") return false;
        const maxBudget = Number(state.budget);
        if (gym.monthlyFeeAmount > maxBudget) return false;
      }

      return true;
    });

    const sorted = [...filtered];
    if (state.sort === "name") {
      sorted.sort((a, b) => a.gymName.localeCompare(b.gymName));
    } else if (state.sort === "price") {
      sorted.sort((a, b) => {
        const aOk = a.monthlyFeeVerified && typeof a.monthlyFeeAmount === "number";
        const bOk = b.monthlyFeeVerified && typeof b.monthlyFeeAmount === "number";
        if (aOk && bOk) return a.monthlyFeeAmount - b.monthlyFeeAmount;
        if (aOk) return -1;
        if (bOk) return 1;
        return a.gymName.localeCompare(b.gymName);
      });
    } else {
      // Recently added
      sorted.sort((a, b) => String(b.addedDate || "").localeCompare(String(a.addedDate || "")));
    }

    return sorted;
  }

  // ---------------- 3D Circular Coverflow Carousel State & Helpers ----------------
  const carousel = {
    activeIndex: 0,
    total: 0,
    timer: null,
    intervalMs: 4200,
    isHovered: false,
    isFocused: false,
    isDragging: false,
    dragStartX: 0,
    dragDeltaX: 0,
    dragged: false,
    reducedMotion:
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  };

  function getCircularOffset(index, activeIndex, total) {
    let diff = index - activeIndex;
    const half = total / 2;
    if (diff > half) diff -= total;
    if (diff < -half) diff += total;
    // Handle even-length tie cleanly (prefer right side)
    if (diff === -half) diff = half;
    return diff;
  }

  function updateCoverflowHeight() {
    if (!els.gymsGrid) return;
    const cards = els.gymsGrid.querySelectorAll(".gp-gym-card");
    if (!cards.length) {
      els.gymsGrid.style.minHeight = "";
      return;
    }
    let maxH = 0;
    cards.forEach((card) => {
      const h = card.offsetHeight;
      if (h > maxH) maxH = h;
    });
    if (maxH > 0) {
      // Reserve extra room for scale(1.08) + vertical lift/shadow
      const pad = window.innerWidth <= 680 ? 48 : 88;
      els.gymsGrid.style.minHeight = `${Math.ceil(maxH + pad)}px`;
    }
  }

  function updateCoverflowPositions() {
    if (!els.gymsGrid) return;
    const cards = Array.from(els.gymsGrid.querySelectorAll(".gp-gym-card"));
    const total = cards.length;
    carousel.total = total;

    if (total === 0) return;

    // Clamp / wrap active index safely
    carousel.activeIndex = ((carousel.activeIndex % total) + total) % total;

    cards.forEach((card, idx) => {
      card.classList.remove("is-active", "is-prev", "is-next", "is-prev-2", "is-next-2", "is-tilt-active");
      card.style.removeProperty("transform");
      card.style.removeProperty("--cf-mx");
      card.style.removeProperty("--cf-my");

      if (total === 1) {
        card.classList.add("is-active");
        card.setAttribute("aria-hidden", "false");
        return;
      }

      const diff = getCircularOffset(idx, carousel.activeIndex, total);
      let cls = "";
      if (diff === 0) cls = "is-active";
      else if (diff === -1) cls = "is-prev";
      else if (diff === 1) cls = "is-next";
      else if (diff === -2 && total >= 5) cls = "is-prev-2";
      else if (diff === 2 && total >= 5) cls = "is-next-2";

      if (cls) card.classList.add(cls);
      const isVisible = cls === "is-active" || cls === "is-prev" || cls === "is-next" || cls === "is-prev-2" || cls === "is-next-2";
      card.setAttribute("aria-hidden", String(diff !== 0));
      card.setAttribute("tabindex", diff === 0 ? "-1" : isVisible ? "0" : "-1");

      // Keep buttons inside inactive cards out of tab order
      card.querySelectorAll("button, a").forEach((ctrl) => {
        if (diff === 0) ctrl.removeAttribute("tabindex");
        else ctrl.setAttribute("tabindex", "-1");
      });
    });

    // Sync pagination dots
    if (els.cfDots) {
      els.cfDots.querySelectorAll(".gp-cf-dot").forEach((dot, idx) => {
        const active = idx === carousel.activeIndex;
        dot.classList.toggle("is-active", active);
        dot.setAttribute("aria-selected", String(active));
      });
    }

    updateCoverflowHeight();
  }

  function renderCoverflowDots(gyms) {
    if (!els.cfDots) return;
    els.cfDots.innerHTML = gyms
      .map(
        (gym, idx) =>
          `<button type="button" class="gp-cf-dot${idx === carousel.activeIndex ? " is-active" : ""}" role="tab" aria-selected="${idx === carousel.activeIndex}" aria-label="Show ${escapeHtml(gym.gymName)}" data-cf-dot="${idx}"></button>`
      )
      .join("");
  }

  function stopAutoplay() {
    if (carousel.timer) {
      clearInterval(carousel.timer);
      carousel.timer = null;
    }
  }

  function canAutoplay() {
    return (
      !carousel.reducedMotion &&
      carousel.total > 1 &&
      !carousel.isHovered &&
      !carousel.isFocused &&
      !carousel.isDragging &&
      !state.activeGymId &&
      els.root &&
      !els.root.hidden &&
      !document.hidden
    );
  }

  function startAutoplay() {
    stopAutoplay();
    if (!canAutoplay()) return;
    carousel.timer = setInterval(() => {
      if (!canAutoplay()) {
        stopAutoplay();
        return;
      }
      goToSlide(carousel.activeIndex + 1, { fromAutoplay: true });
    }, carousel.intervalMs);
  }

  function triggerCardSelectPulse(card) {
    if (carousel.reducedMotion || !card) return;
    card.classList.remove("is-selecting");
    void card.offsetWidth;
    card.classList.add("is-selecting");
    setTimeout(() => card.classList.remove("is-selecting"), 560);
  }

  function goToSlide(nextIndex, opts = {}) {
    if (carousel.total <= 1) return;
    carousel.activeIndex = ((nextIndex % carousel.total) + carousel.total) % carousel.total;
    updateCoverflowPositions();
    if (!opts.fromAutoplay && els.gymsGrid) {
      const activeCard = els.gymsGrid.querySelector(`.gp-gym-card[data-cf-index="${carousel.activeIndex}"]`);
      triggerCardSelectPulse(activeCard, opts.clientX, opts.clientY);
    }
    if (!opts.fromAutoplay) {
      startAutoplay();
    }
  }

  function renderGymCards() {
    if (!els.gymsGrid) return;
    const gyms = getFilteredGyms();
    const controlsEl = els.coverflow ? els.coverflow.querySelector(".gp-coverflow-controls") : null;

    if (els.resultsCount) {
      els.resultsCount.innerHTML = `Showing <strong>${gyms.length}</strong> of <strong>${state.gyms.length}</strong> gyms`;
    }

    if (gyms.length === 0) {
      stopAutoplay();
      els.gymsGrid.classList.add("is-empty");
      els.gymsGrid.style.minHeight = "";
      if (controlsEl) controlsEl.hidden = true;
      const isBudgetFilter = state.budget !== "all";
      els.gymsGrid.innerHTML = `
        <div class="gp-empty-state" style="grid-column: 1 / -1;">
          <h3>${isBudgetFilter ? "No verified pricing in this budget range yet" : "No partner gyms match your search"}</h3>
          <p>${
            isBudgetFilter
              ? "Demonstration profiles intentionally do not display invented membership fees. Once real partner gyms confirm verified pricing, this budget filter will match them automatically."
              : "Try adjusting your search keywords, location, gym type, or facility filter."
          }</p>
          <button type="button" class="gp-btn gp-btn-accent gp-btn-sm" id="gpEmptyResetBtn">Reset Filters</button>
        </div>`;
      const emptyReset = document.getElementById("gpEmptyResetBtn");
      if (emptyReset) emptyReset.addEventListener("click", resetFilters);
      return;
    }

    els.gymsGrid.classList.remove("is-empty");
    if (controlsEl) controlsEl.hidden = gyms.length <= 1;

    // Default to the center card on initial 3-card load
    carousel.activeIndex = gyms.length >= 3 ? Math.floor(gyms.length / 2) : 0;

    els.gymsGrid.innerHTML = gyms
      .map((gym, idx) => {
        const priceDisplay =
          gym.monthlyFeeVerified && typeof gym.monthlyFeeAmount === "number"
            ? `₹${gym.monthlyFeeAmount.toLocaleString("en-IN")} / mo`
            : "Pending verification";
        const facilityPreview = (gym.facilities || []).slice(0, 4);
        const extraCount = Math.max(0, (gym.facilities || []).length - facilityPreview.length);
        const hasDirectContact = Boolean(gym.contactNumber || gym.whatsappNumber);

        return `
          <article class="gp-gym-card" data-gym-card="${escapeHtml(gym.gymId)}" data-cf-index="${idx}">
            <div class="gp-gym-media">
              <img src="${escapeHtml(gym.coverImage)}" alt="${escapeHtml(gym.gymName)} interior${gym.isDemo ? " (demonstration image)" : ""}" draggable="false" />
              <div class="gp-gym-media-badges">
                ${getBadgeMarkup(gym)}
                ${gym.isDemo ? `<span class="gp-badge gp-badge-partner" title="Example of FuelBox Partner badge on approved gyms">Partner Preview</span>` : ""}
              </div>
              ${gym.isDemo ? `<span class="gp-gym-img-tag">Demo Image</span>` : ""}
            </div>

            <div class="gp-gym-body">
              <div class="gp-gym-head">
                <div class="gp-gym-logo" aria-hidden="true">
                  ${gym.gymLogo ? `<img src="${escapeHtml(gym.gymLogo)}" alt="" draggable="false" />` : escapeHtml(gym.logoInitials || "FB")}
                </div>
                <div class="gp-gym-title-wrap">
                  <h3>${escapeHtml(gym.gymName)}</h3>
                  <span class="gp-gym-type">${escapeHtml(gym.gymType || "Fitness Partner")}</span>
                </div>
              </div>

              <div class="gp-gym-location">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                  <path d="M12 21s-6-5.3-6-10a6 6 0 1112 0c0 4.7-6 10-6 10z"/>
                  <circle cx="12" cy="11" r="2.2"/>
                </svg>
                <span>${escapeHtml(gym.location)}</span>
              </div>

              <p class="gp-gym-desc">${escapeHtml(gym.description)}</p>

              <div class="gp-facility-chips" aria-label="Confirmed facilities">
                ${facilityPreview.map((f) => `<span class="gp-chip">${escapeHtml(f)}</span>`).join("")}
                ${extraCount > 0 ? `<span class="gp-chip">+${extraCount} more</span>` : ""}
              </div>

              <div class="gp-gym-price-row">
                <div>
                  <small>Monthly Plan</small>
                  <strong>${escapeHtml(priceDisplay)}</strong>
                </div>
                <span class="gp-gym-updated">${gym.isDemo ? "Sample data" : `Updated ${escapeHtml(gym.lastUpdated || "")}`}</span>
              </div>

              <div class="gp-gym-actions">
                <button type="button" class="gp-btn gp-btn-accent gp-btn-sm" data-open-gym="${escapeHtml(gym.gymId)}">
                  View Gym
                </button>
                <button type="button" class="gp-btn gp-btn-outline gp-btn-sm" data-contact-gym="${escapeHtml(gym.gymId)}">
                  ${hasDirectContact ? "Contact Gym" : "Enquire"}
                </button>
              </div>
            </div>
          </article>`;
      })
      .join("");

    // Recompute stage height once images finish loading
    els.gymsGrid.querySelectorAll("img").forEach((img) => {
      if (!img.complete) {
        img.addEventListener("load", updateCoverflowHeight, { once: true });
      }
    });

    renderCoverflowDots(gyms);
    updateCoverflowPositions();
    requestAnimationFrame(updateCoverflowHeight);
    startAutoplay();
  }

  function resetFilters() {
    state.search = "";
    state.location = "all";
    state.gymType = "all";
    state.facility = "all";
    state.budget = "all";
    state.sort = "recent";
    if (els.searchInput) els.searchInput.value = "";
    if (els.locationFilter) els.locationFilter.value = "all";
    if (els.typeFilter) els.typeFilter.value = "all";
    if (els.facilityFilter) els.facilityFilter.value = "all";
    if (els.budgetFilter) els.budgetFilter.value = "all";
    if (els.sortSelect) els.sortSelect.value = "recent";
    renderGymCards();
  }

  // ---------------- Dedicated Individual Gym Profile View ----------------
  function openGymProfile(gymId, opts = {}) {
    const gym = state.gyms.find((g) => g.gymId === gymId);
    if (!gym || !els.profileView || !els.profileContent || !els.directoryView) return;

    state.activeGymId = gym.gymId;
    stopAutoplay();
    const { updateHash = true } = opts;

    const trainersHtml =
      gym.trainers && gym.trainers.length > 0
        ? `<div class="gp-trainers-grid">
            ${gym.trainers
              .map(
                (t) => `
              <div class="gp-trainer-card">
                ${t.photo ? `<img src="${escapeHtml(t.photo)}" alt="${escapeHtml(t.name)}" />` : `<div class="gp-gym-logo" aria-hidden="true">${escapeHtml((t.name || "TR").slice(0, 2).toUpperCase())}</div>`}
                <div>
                  <strong>${escapeHtml(t.name)}</strong>
                  <small>${escapeHtml(t.specialization || "Fitness Trainer")}</small>
                  <small>${escapeHtml(t.qualifications || "Qualifications pending verification")}</small>
                </div>
              </div>`
              )
              .join("")}
          </div>`
        : `<div class="gp-placeholder-note">
            Trainer names, specializations, and verified qualifications are intentionally omitted on demonstration profiles. Verified trainer details will appear here once supplied and confirmed by the partner gym.
          </div>`;

    const offersHtml =
      gym.approvedOffers && gym.approvedOffers.length > 0
        ? gym.approvedOffers
            .filter((o) => o.approvedByBoth)
            .map(
              (o) => `
            <div class="gp-offer-item">
              <strong>${escapeHtml(o.title)}</strong>
              <p>${escapeHtml(o.description)}</p>
            </div>`
            )
            .join("")
        : `<div class="gp-placeholder-note">No joint member offers are currently active on this demonstration profile. Offers appear only once approved by both FuelBox and the gym.</div>`;

    const hasPhone = Boolean(gym.contactNumber);
    const hasWhatsApp = Boolean(gym.whatsappNumber);
    const waText = encodeURIComponent(`Hi ${gym.gymName}, I discovered your gym on the FuelBox Fitness Network and would like to enquire about membership.`);

    els.profileContent.innerHTML = `
      <!-- A. Gym Introduction -->
      <div class="gp-profile-hero-card">
        <div class="gp-profile-cover">
          <img src="${escapeHtml(gym.coverImage)}" alt="${escapeHtml(gym.gymName)} cover photograph" />
          <div class="gp-profile-cover-scrim" aria-hidden="true"></div>
          <div class="gp-profile-cover-content">
            <div class="gp-profile-id">
              <div class="gp-profile-logo-lg" aria-hidden="true">
                ${gym.gymLogo ? `<img src="${escapeHtml(gym.gymLogo)}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:14px;" />` : escapeHtml(gym.logoInitials || "FB")}
              </div>
              <div>
                <h2>${escapeHtml(gym.gymName)}</h2>
                <p class="gp-profile-loc-line">${escapeHtml(gym.gymType || "Fitness Partner")} &bull; ${escapeHtml(gym.location)}</p>
              </div>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:0.45rem;">
              ${getBadgeMarkup(gym)}
              <span class="gp-badge gp-badge-soft">${escapeHtml(gym.partnerStatus || "Pending Verification")}</span>
            </div>
          </div>
        </div>

        <div class="gp-profile-intro-body">
          <div>
            <span class="gp-eyebrow">About This Partner Gym</span>
            <p>${escapeHtml(gym.description)}</p>
          </div>
          <div class="gp-trust-box">
            <strong>Trust &amp; Verification</strong>
            <span>The FuelBox Partner badge indicates that submitted partnership information has been checked. It does not guarantee every aspect of the gym's services.</span>
            <span><strong>Last updated:</strong> ${escapeHtml(gym.lastUpdated || "Pending")}</span>
            <button type="button" class="gp-btn gp-btn-subtle gp-btn-sm" data-report-gym="${escapeHtml(gym.gymId)}" style="justify-self:start;margin-top:0.2rem;">
              Report incorrect information
            </button>
          </div>
        </div>
      </div>

      <div class="gp-profile-grid">
        <div class="gp-profile-main">
          <!-- B. Facilities -->
          <section class="gp-card-panel" aria-labelledby="gpFacHeading">
            <h3 id="gpFacHeading">Confirmed Facilities</h3>
            <div class="gp-facilities-grid">
              ${(gym.facilities || [])
                .map(
                  (fac) => `
                <div class="gp-facility-item">
                  ${getFacilityIcon(fac)}
                  <span>${escapeHtml(fac)}</span>
                </div>`
                )
                .join("")}
            </div>
          </section>

          <!-- C. Trainer Information -->
          <section class="gp-card-panel" aria-labelledby="gpTrainerHeading">
            <h3 id="gpTrainerHeading">Trainer Information</h3>
            ${trainersHtml}
          </section>

          <!-- D. Membership Plans -->
          <section class="gp-card-panel" aria-labelledby="gpPlansHeading">
            <h3 id="gpPlansHeading">Membership Plans</h3>
            <div class="gp-plans-grid">
              ${(gym.membershipPlans || [])
                .map(
                  (plan, idx) => `
                <div class="gp-plan-box${idx === 1 ? " highlight" : ""}">
                  <h4>${escapeHtml(plan.tier)}</h4>
                  <div class="gp-plan-price${plan.priceVerified ? "" : " unverified"}">
                    ${
                      plan.priceVerified && typeof plan.priceAmount === "number"
                        ? `₹${plan.priceAmount.toLocaleString("en-IN")}`
                        : escapeHtml(plan.priceLabel || "To be confirmed by gym")
                    }
                  </div>
                  <ul>
                    ${(plan.features || []).map((feat) => `<li>${escapeHtml(feat)}</li>`).join("")}
                  </ul>
                </div>`
                )
                .join("")}
            </div>
          </section>

          <!-- E. Gym Gallery -->
          <section class="gp-card-panel" aria-labelledby="gpGalleryHeading">
            <h3 id="gpGalleryHeading">Gym Gallery ${gym.isDemo ? `<span class="gp-badge gp-badge-demo" style="font-size:0.62rem;">Demo Photos</span>` : ""}</h3>
            <div class="gp-gallery-grid">
              ${(gym.gallery || [])
                .map(
                  (item) => `
                <button type="button" class="gp-gallery-item" data-lightbox-src="${escapeHtml(item.src)}" data-lightbox-cap="${escapeHtml(item.caption || gym.gymName)}" aria-label="View larger image: ${escapeHtml(item.caption || gym.gymName)}">
                  <img src="${escapeHtml(item.src)}" alt="${escapeHtml(item.caption || gym.gymName)}" loading="lazy" />
                  <span class="gp-gallery-cap">${escapeHtml(item.caption || "")}</span>
                </button>`
                )
                .join("")}
            </div>
          </section>
        </div>

        <aside class="gp-profile-sidebar">
          <!-- F. Opening Hours -->
          <section class="gp-card-panel" aria-labelledby="gpHoursHeading">
            <h3 id="gpHoursHeading">Opening Hours</h3>
            <div class="gp-hours-list">
              <div class="gp-hours-row">
                <span>Weekdays (Mon&ndash;Fri)</span>
                <strong>${escapeHtml((gym.openingHours && gym.openingHours.weekdays) || "Pending confirmation")}</strong>
              </div>
              <div class="gp-hours-row">
                <span>Weekends (Sat&ndash;Sun)</span>
                <strong>${escapeHtml((gym.openingHours && gym.openingHours.weekend) || "Pending confirmation")}</strong>
              </div>
            </div>
          </section>

          <!-- G. Location -->
          <section class="gp-card-panel" aria-labelledby="gpLocHeading">
            <h3 id="gpLocHeading">Location</h3>
            <p style="font-size:0.88rem;color:var(--text-muted);line-height:1.55;margin-bottom:0.85rem;">
              ${escapeHtml(gym.address || "Address pending verification.")}
            </p>
            <div style="font-size:0.84rem;color:var(--text-dark);margin-bottom:0.85rem;">
              <strong>Contact:</strong> ${hasPhone ? escapeHtml(gym.contactNumber) : `<span style="color:var(--text-muted);">Pending verification</span>`}
            </div>
            ${
              gym.mapUrl
                ? `<a href="${escapeHtml(gym.mapUrl)}" target="_blank" rel="noopener noreferrer" class="gp-btn gp-btn-outline gp-btn-sm" style="width:100%;">Get Directions &rarr;</a>`
                : `<div class="gp-contact-unavailable">Map link &amp; directions will appear once the gym's verified address is approved.</div>`
            }
          </section>

          <!-- H. Contact Actions -->
          <section class="gp-card-panel" aria-labelledby="gpContactHeading">
            <h3 id="gpContactHeading">Contact Actions</h3>
            <div class="gp-contact-stack">
              ${
                hasPhone
                  ? `<a href="tel:${escapeHtml(gym.contactNumber.replace(/\s+/g, ""))}" class="gp-btn gp-btn-brand gp-btn-sm">Call Gym</a>`
                  : `<span class="gp-contact-unavailable">Call Gym: unavailable until verified phone number is supplied.</span>`
              }
              ${
                hasWhatsApp
                  ? `<a href="https://wa.me/${escapeHtml(gym.whatsappNumber.replace(/[^\d]/g, ""))}?text=${waText}" target="_blank" rel="noopener noreferrer" class="gp-btn gp-btn-outline gp-btn-sm">WhatsApp Gym</a>`
                  : `<span class="gp-contact-unavailable">WhatsApp Gym: unavailable until verified number is supplied.</span>`
              }
              <button type="button" class="gp-btn gp-btn-accent gp-btn-sm" data-enquire-gym="${escapeHtml(gym.gymId)}">
                Enquire About Membership
              </button>
            </div>
          </section>

          <!-- Approved Member Offers -->
          <section class="gp-card-panel" aria-labelledby="gpOffersHeading">
            <h3 id="gpOffersHeading">Approved Offers</h3>
            ${offersHtml}
          </section>
        </aside>
      </div>
    `;

    els.directoryView.hidden = true;
    els.profileView.hidden = false;

    if (updateHash) {
      history.replaceState(null, "", `#gym-partners/${gym.gymId}`);
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
    if (els.backToListBtn) els.backToListBtn.focus();
  }

  function closeGymProfile(opts = {}) {
    if (!els.directoryView || !els.profileView) return;
    state.activeGymId = null;
    els.profileView.hidden = true;
    els.directoryView.hidden = false;

    const { updateHash = true, scrollToDirectory = false } = opts;
    if (updateHash) {
      history.replaceState(null, "", "#gym-partners");
    }

    if (scrollToDirectory) {
      const target = document.getElementById("gp-partners");
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    requestAnimationFrame(updateCoverflowHeight);
    startAutoplay();
  }

  // ---------------- Smooth Section Scroll Helper ----------------
  function scrollToSection(id) {
    if (state.activeGymId) {
      closeGymProfile({ updateHash: false });
    }
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  // ---------------- Modals: Lightbox, Enquiry, Report ----------------
  function openModal(backdrop) {
    if (!backdrop) return;
    backdrop.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeModal(backdrop) {
    if (!backdrop || backdrop.hidden) return;
    backdrop.hidden = true;
    document.body.style.overflow = "";
  }

  function openLightbox(src, caption) {
    if (!els.lightboxBackdrop || !els.lightboxImg) return;
    els.lightboxImg.src = src;
    els.lightboxImg.alt = caption || "Gym gallery photo";
    if (els.lightboxCaption) els.lightboxCaption.textContent = caption || "";
    openModal(els.lightboxBackdrop);
    if (els.lightboxClose) els.lightboxClose.focus();
  }

  function openEnquiryModal(gymId) {
    const gym = state.gyms.find((g) => g.gymId === gymId);
    if (!gym || !els.enquiryBackdrop) return;
    if (els.enquiryGymId) els.enquiryGymId.value = gym.gymId;
    if (els.enquiryTitle) els.enquiryTitle.textContent = `Enquire: ${gym.gymName}`;
    if (els.enquiryGymNote) {
      els.enquiryGymNote.textContent = gym.isDemo
        ? "This is a demonstration profile. Enquiries are recorded locally in your browser until connected to the FuelBox backend."
        : "Submit your details to request membership information from this partner gym.";
    }
    if (els.enquiryFeedback) {
      els.enquiryFeedback.hidden = true;
      els.enquiryFeedback.textContent = "";
    }
    if (els.enquiryForm) els.enquiryForm.reset();
    openModal(els.enquiryBackdrop);
  }

  function openReportModal(gymId) {
    const gym = state.gyms.find((g) => g.gymId === gymId);
    if (!gym || !els.reportBackdrop) return;
    if (els.reportGymId) els.reportGymId.value = gym.gymId;
    if (els.reportTitle) els.reportTitle.textContent = `Report Info: ${gym.gymName}`;
    if (els.reportFeedback) {
      els.reportFeedback.hidden = true;
      els.reportFeedback.textContent = "";
    }
    if (els.reportForm) els.reportForm.reset();
    openModal(els.reportBackdrop);
  }

  // ---------------- Partnership Request Form ----------------
  function setFieldError(inputEl, message) {
    if (!inputEl) return;
    const field = inputEl.closest(".gp-field");
    if (!field) return;
    field.classList.toggle("has-error", Boolean(message));
    const errEl = field.querySelector(".gp-field-error");
    if (errEl) errEl.textContent = message || "";
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
  }

  function isValidPhone(phone) {
    const digits = phone.replace(/[^\d]/g, "");
    return digits.length >= 10 && digits.length <= 15;
  }

  function renderSavedRequests() {
    if (!els.savedRequestsWrap || !els.savedRequestsList) return;
    const items = readStorageArray(STORAGE_KEYS.partnerRequests);
    els.savedRequestsWrap.hidden = items.length === 0;
    if (els.savedRequestsToggle) {
      els.savedRequestsToggle.textContent = `View locally saved requests (${items.length})`;
    }
    els.savedRequestsList.innerHTML = items
      .slice()
      .reverse()
      .map(
        (req) => `
        <div class="gp-saved-item">
          <div>
            <strong>${escapeHtml(req.gymName)}</strong> &bull; ${escapeHtml(req.location)}
            <div style="color:var(--text-muted);font-size:0.78rem;">${escapeHtml(req.ownerName)} &bull; ${escapeHtml(req.email)} &bull; ${escapeHtml((req.facilities || []).join(", ") || "No facilities selected")}</div>
          </div>
          <span class="gp-badge gp-badge-soft">${escapeHtml(new Date(req.submittedAt).toLocaleDateString())}</span>
        </div>`
      )
      .join("");
  }

  function setPartnerFormVisible(visible, shouldScroll = false) {
    if (!els.partnerFormWrap) return;
    els.partnerFormWrap.hidden = !visible;
    if (els.togglePartnerFormBtn) {
      els.togglePartnerFormBtn.setAttribute("aria-expanded", String(visible));
    }
    if (visible && shouldScroll) {
      els.partnerFormWrap.scrollIntoView({ behavior: "smooth", block: "start" });
      const firstInput = document.getElementById("gpReqGymName");
      if (firstInput) setTimeout(() => firstInput.focus(), 300);
    }
  }

  // ---------------- FAQ Accordion ----------------
  function initFaqAccordion() {
    els.root.querySelectorAll(".gp-faq-trigger").forEach((trigger) => {
      trigger.addEventListener("click", () => {
        const item = trigger.closest(".gp-faq-item");
        if (!item) return;
        const willOpen = !item.classList.contains("open");

        // Close other items for a crisp accordion experience
        els.root.querySelectorAll(".gp-faq-item.open").forEach((openItem) => {
          if (openItem !== item) {
            openItem.classList.remove("open");
            const t = openItem.querySelector(".gp-faq-trigger");
            if (t) t.setAttribute("aria-expanded", "false");
          }
        });

        item.classList.toggle("open", willOpen);
        trigger.setAttribute("aria-expanded", String(willOpen));
      });
    });
  }

  // ---------------- Event Binding ----------------
  function bindEvents() {
    // Search & Filters
    if (els.searchInput) {
      els.searchInput.addEventListener("input", (e) => {
        state.search = e.target.value;
        renderGymCards();
      });
    }

    if (els.locationFilter) {
      els.locationFilter.addEventListener("change", (e) => {
        state.location = e.target.value;
        renderGymCards();
      });
    }

    if (els.typeFilter) {
      els.typeFilter.addEventListener("change", (e) => {
        state.gymType = e.target.value;
        renderGymCards();
      });
    }

    if (els.facilityFilter) {
      els.facilityFilter.addEventListener("change", (e) => {
        state.facility = e.target.value;
        renderGymCards();
      });
    }

    if (els.budgetFilter) {
      els.budgetFilter.addEventListener("change", (e) => {
        state.budget = e.target.value;
        renderGymCards();
      });
    }

    if (els.sortSelect) {
      els.sortSelect.addEventListener("change", (e) => {
        state.sort = e.target.value;
        renderGymCards();
      });
    }

    if (els.resetFiltersBtn) {
      els.resetFiltersBtn.addEventListener("click", resetFilters);
    }

    if (els.backToListBtn) {
      els.backToListBtn.addEventListener("click", () => {
        closeGymProfile({ updateHash: true, scrollToDirectory: true });
      });
    }

    // Delegated clicks within Gym Partners view
    els.root.addEventListener("click", (e) => {
      const scrollTrigger = e.target.closest("[data-gp-scroll]");
      if (scrollTrigger) {
        e.preventDefault();
        const targetId = scrollTrigger.dataset.gpScroll;
        scrollToSection(targetId);
        return;
      }

      const openGymBtn = e.target.closest("[data-open-gym]");
      if (openGymBtn) {
        openGymProfile(openGymBtn.dataset.openGym);
        return;
      }

      const contactGymBtn = e.target.closest("[data-contact-gym]");
      if (contactGymBtn) {
        const gymId = contactGymBtn.dataset.contactGym;
        const gym = state.gyms.find((g) => g.gymId === gymId);
        if (gym && gym.whatsappNumber) {
          const msg = encodeURIComponent(`Hi ${gym.gymName}, I found you on the FuelBox Fitness Network.`);
          window.open(`https://wa.me/${gym.whatsappNumber.replace(/[^\d]/g, "")}?text=${msg}`, "_blank", "noopener,noreferrer");
        } else {
          openEnquiryModal(gymId);
        }
        return;
      }

      const enquireBtn = e.target.closest("[data-enquire-gym]");
      if (enquireBtn) {
        openEnquiryModal(enquireBtn.dataset.enquireGym);
        return;
      }

      const reportBtn = e.target.closest("[data-report-gym]");
      if (reportBtn) {
        openReportModal(reportBtn.dataset.reportGym);
        return;
      }

      const lbBtn = e.target.closest("[data-lightbox-src]");
      if (lbBtn) {
        openLightbox(lbBtn.dataset.lightboxSrc, lbBtn.dataset.lightboxCap);
      }
    });

    // Become a Partner form toggle
    if (els.togglePartnerFormBtn) {
      els.togglePartnerFormBtn.addEventListener("click", () => {
        const isHidden = els.partnerFormWrap ? els.partnerFormWrap.hidden : true;
        setPartnerFormVisible(isHidden, isHidden);
      });
    }

    if (els.closePartnerFormBtn) {
      els.closePartnerFormBtn.addEventListener("click", () => setPartnerFormVisible(false));
    }

    if (els.savedRequestsToggle && els.savedRequestsList) {
      els.savedRequestsToggle.addEventListener("click", () => {
        els.savedRequestsList.hidden = !els.savedRequestsList.hidden;
      });
    }

    // Partnership Form Submit & Validation
    if (els.partnerForm) {
      els.partnerForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const gymNameEl = document.getElementById("gpReqGymName");
        const ownerEl = document.getElementById("gpReqOwner");
        const phoneEl = document.getElementById("gpReqPhone");
        const emailEl = document.getElementById("gpReqEmail");
        const locationEl = document.getElementById("gpReqLocation");
        const socialEl = document.getElementById("gpReqSocial");
        const descEl = document.getElementById("gpReqDescription");
        const extraEl = document.getElementById("gpReqAdditional");

        const fields = [gymNameEl, ownerEl, phoneEl, emailEl, locationEl, socialEl, descEl, extraEl];
        fields.forEach((f) => setFieldError(f, ""));

        let valid = true;
        const gymName = gymNameEl.value.trim();
        const ownerName = ownerEl.value.trim();
        const phone = phoneEl.value.trim();
        const email = emailEl.value.trim();
        const location = locationEl.value.trim();
        const social = socialEl.value.trim();
        const description = descEl.value.trim();
        const additionalInfo = extraEl.value.trim();
        const facilities = Array.from(
          els.partnerForm.querySelectorAll('input[name="facilities"]:checked')
        ).map((cb) => cb.value);

        if (!gymName) {
          setFieldError(gymNameEl, "Please enter your gym name.");
          valid = false;
        }
        if (!ownerName) {
          setFieldError(ownerEl, "Please enter the owner or manager name.");
          valid = false;
        }
        if (!phone || !isValidPhone(phone)) {
          setFieldError(phoneEl, "Enter a valid phone number (10–15 digits).");
          valid = false;
        }
        if (!email || !isValidEmail(email)) {
          setFieldError(emailEl, "Enter a valid email address.");
          valid = false;
        }
        if (!location) {
          setFieldError(locationEl, "Please enter your gym area or city.");
          valid = false;
        }
        if (!description || description.length < 15) {
          setFieldError(descEl, "Please provide a brief description (at least 15 characters).");
          valid = false;
        }

        if (!valid) {
          if (els.partnerFormFeedback) {
            els.partnerFormFeedback.className = "gp-form-feedback error";
            els.partnerFormFeedback.textContent = "Please review and complete the highlighted required fields before submitting.";
            els.partnerFormFeedback.hidden = false;
          }
          const firstErr = els.partnerForm.querySelector(".has-error .gp-input, .has-error .gp-textarea");
          if (firstErr) firstErr.focus();
          return;
        }

        const payload = {
          requestId: `gp-req-${Date.now()}`,
          gymName,
          ownerName,
          contactNumber: phone,
          email,
          location,
          instagramOrWebsite: social,
          description,
          facilities,
          additionalInfo,
          submittedAt: new Date().toISOString(),
          syncStatus: "stored_locally_only",
        };

        // Integration hook: replace with POST request when Spring Boot backend is ready
        if (API_CONFIG.baseUrl) {
          try {
            const res = await fetch(`${API_CONFIG.baseUrl}${API_CONFIG.endpoints.partnershipRequests}`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(payload),
            });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            payload.syncStatus = "submitted_to_backend";
          } catch {
            // Fallback to local storage so user input is never lost
          }
        }

        const existing = readStorageArray(STORAGE_KEYS.partnerRequests);
        existing.push(payload);
        writeStorageArray(STORAGE_KEYS.partnerRequests, existing);

        if (els.partnerFormFeedback) {
          els.partnerFormFeedback.className = "gp-form-feedback success";
          els.partnerFormFeedback.textContent =
            payload.syncStatus === "submitted_to_backend"
              ? "Thank you! Your partnership request has been submitted to the FuelBox team."
              : "Your partnership request has been recorded. Connect the form to the FuelBox backend to enable actual submission.";
          els.partnerFormFeedback.hidden = false;
        }

        els.partnerForm.reset();
        renderSavedRequests();
      });

      // Clear inline error as user types
      els.partnerForm.addEventListener("input", (e) => {
        if (e.target.matches(".gp-input, .gp-textarea")) {
          setFieldError(e.target, "");
        }
      });
    }

    // Membership Enquiry Modal Form
    if (els.enquiryForm) {
      els.enquiryForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const nameEl = document.getElementById("gpEnqName");
        const phoneEl = document.getElementById("gpEnqPhone");
        const emailEl = document.getElementById("gpEnqEmail");
        const planEl = document.getElementById("gpEnqPlan");
        const notesEl = document.getElementById("gpEnqNotes");

        [nameEl, phoneEl, emailEl].forEach((f) => setFieldError(f, ""));
        let ok = true;
        if (!nameEl.value.trim()) {
          setFieldError(nameEl, "Please enter your name.");
          ok = false;
        }
        if (!phoneEl.value.trim() || !isValidPhone(phoneEl.value.trim())) {
          setFieldError(phoneEl, "Enter a valid phone number.");
          ok = false;
        }
        if (emailEl.value.trim() && !isValidEmail(emailEl.value.trim())) {
          setFieldError(emailEl, "Enter a valid email address.");
          ok = false;
        }
        if (!ok) return;

        const record = {
          enquiryId: `gp-enq-${Date.now()}`,
          gymId: els.enquiryGymId ? els.enquiryGymId.value : "",
          name: nameEl.value.trim(),
          phone: phoneEl.value.trim(),
          email: emailEl.value.trim(),
          interestedPlan: planEl.value,
          notes: notesEl.value.trim(),
          submittedAt: new Date().toISOString(),
          syncStatus: "stored_locally_only",
        };
        const list = readStorageArray(STORAGE_KEYS.membershipEnquiries);
        list.push(record);
        writeStorageArray(STORAGE_KEYS.membershipEnquiries, list);

        if (els.enquiryFeedback) {
          els.enquiryFeedback.className = "gp-form-feedback success";
          els.enquiryFeedback.textContent =
            "Your enquiry has been recorded locally in your browser. Connect the FuelBox backend to deliver enquiries directly to this gym.";
          els.enquiryFeedback.hidden = false;
        }
        els.enquiryForm.reset();
      });
    }

    // Incorrect Info Report Modal Form
    if (els.reportForm) {
      els.reportForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const detailsEl = document.getElementById("gpRepDetails");
        setFieldError(detailsEl, "");
        if (!detailsEl.value.trim() || detailsEl.value.trim().length < 10) {
          setFieldError(detailsEl, "Please describe what appears incorrect (at least 10 characters).");
          return;
        }
        const record = {
          reportId: `gp-rep-${Date.now()}`,
          gymId: els.reportGymId ? els.reportGymId.value : "",
          details: detailsEl.value.trim(),
          submittedAt: new Date().toISOString(),
          syncStatus: "stored_locally_only",
        };
        const list = readStorageArray(STORAGE_KEYS.infoReports);
        list.push(record);
        writeStorageArray(STORAGE_KEYS.infoReports, list);

        if (els.reportFeedback) {
          els.reportFeedback.className = "gp-form-feedback success";
          els.reportFeedback.textContent =
            "Report recorded locally. Connect the FuelBox backend to notify our verification team.";
          els.reportFeedback.hidden = false;
        }
        els.reportForm.reset();
      });
    }

    // Modal close buttons & backdrop clicks & Escape key
    if (els.lightboxClose) els.lightboxClose.addEventListener("click", () => closeModal(els.lightboxBackdrop));
    if (els.enquiryClose) els.enquiryClose.addEventListener("click", () => closeModal(els.enquiryBackdrop));
    if (els.reportClose) els.reportClose.addEventListener("click", () => closeModal(els.reportBackdrop));

    // ---------------- Coverflow Carousel Interactions ----------------
    if (els.cfPrev) {
      els.cfPrev.addEventListener("click", () => goToSlide(carousel.activeIndex - 1));
    }

    if (els.cfNext) {
      els.cfNext.addEventListener("click", () => goToSlide(carousel.activeIndex + 1));
    }

    if (els.cfDots) {
      els.cfDots.addEventListener("click", (e) => {
        const dot = e.target.closest("[data-cf-dot]");
        if (!dot) return;
        goToSlide(Number(dot.dataset.cfDot));
      });
    }

    if (els.coverflow) {
      // Pause autoplay on hover & keyboard focus
      els.coverflow.addEventListener("mouseenter", () => {
        carousel.isHovered = true;
        stopAutoplay();
      });

      els.coverflow.addEventListener("mouseleave", () => {
        carousel.isHovered = false;
        startAutoplay();
      });

      els.coverflow.addEventListener("focusin", () => {
        carousel.isFocused = true;
        stopAutoplay();
      });

      els.coverflow.addEventListener("focusout", (e) => {
        if (!els.coverflow.contains(e.relatedTarget)) {
          carousel.isFocused = false;
          startAutoplay();
        }
      });

      // Keyboard navigation
      els.coverflow.addEventListener("keydown", (e) => {
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          goToSlide(carousel.activeIndex - 1);
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          goToSlide(carousel.activeIndex + 1);
        }
      });
    }

    if (els.gymsGrid) {
      // Clicking a side card brings it to the center instead of firing View Gym/Enquire
      els.gymsGrid.addEventListener(
        "click",
        (e) => {
          if (carousel.dragged) {
            e.preventDefault();
            e.stopPropagation();
            carousel.dragged = false;
            return;
          }
          const card = e.target.closest(".gp-gym-card[data-cf-index]");
          if (!card) return;
          const idx = Number(card.dataset.cfIndex);
          if (idx !== carousel.activeIndex) {
            e.preventDefault();
            e.stopPropagation();
            goToSlide(idx, { clientX: e.clientX, clientY: e.clientY });
          }
        },
        true
      );

      // Keyboard activation on focused side card
      els.gymsGrid.addEventListener("keydown", (e) => {
        if (e.key !== "Enter" && e.key !== " ") return;
        const card = e.target.closest(".gp-gym-card[data-cf-index]");
        if (!card) return;
        const idx = Number(card.dataset.cfIndex);
        if (idx !== carousel.activeIndex) {
          e.preventDefault();
          goToSlide(idx);
        }
      });
    }

    // Double-tap center card -> slide left/right (prevents accidental sliding on light touch/hover)
    if (els.coverflowViewport) {
      let lastCenterTapAt = 0;
      let slideArmed = false;
      let slideStartX = 0;
      let slideArmedTimer = null;
      let activeDragPointerId = null;

      function disarmSlide() {
        slideArmed = false;
        carousel.isDragging = false;
        carousel.dragDeltaX = 0;
        activeDragPointerId = null;
        if (slideArmedTimer) {
          clearTimeout(slideArmedTimer);
          slideArmedTimer = null;
        }
        els.coverflowViewport.classList.remove("is-dragging");
        if (els.gymsGrid) {
          els.gymsGrid.querySelectorAll(".gp-gym-card.is-slide-armed").forEach((c) => {
            c.classList.remove("is-slide-armed");
            c.style.removeProperty("transform");
          });
        }
      }

      function armSlide(clientX, pointerId) {
        slideArmed = true;
        slideStartX = clientX;
        activeDragPointerId = pointerId;
        carousel.isDragging = true;
        carousel.dragDeltaX = 0;
        carousel.dragged = false;
        stopAutoplay();

        if (els.gymsGrid) {
          const activeCard = els.gymsGrid.querySelector(".gp-gym-card.is-active");
          if (activeCard) {
            activeCard.classList.remove("is-tilt-active");
            activeCard.classList.add("is-slide-armed");
          }
        }
        if (slideArmedTimer) clearTimeout(slideArmedTimer);
        slideArmedTimer = setTimeout(() => {
          disarmSlide();
          startAutoplay();
        }, 3500);
      }

      els.coverflowViewport.addEventListener("pointerdown", (e) => {
        if (carousel.total <= 1) return;
        if (e.pointerType === "mouse" && e.button !== 0) return;

        // Ignore buttons/links inside active card and disarm if active
        if (e.target.closest(".gp-gym-card.is-active button, .gp-gym-card.is-active a")) {
          disarmSlide();
          return;
        }

        const activeCard = e.target.closest(".gp-gym-card.is-active");
        if (!activeCard) {
          disarmSlide();
          lastCenterTapAt = 0;
          return;
        }

        const now = Date.now();
        if (now - lastCenterTapAt <= 420) {
          // Second tap on center card -> arm sliding!
          lastCenterTapAt = 0;
          e.preventDefault();
          armSlide(e.clientX, e.pointerId);
        } else {
          // First tap on center card -> wait for possible second tap, do NOT slide
          disarmSlide();
          lastCenterTapAt = now;
        }
      });

      els.coverflowViewport.addEventListener("pointermove", (e) => {
        if (!slideArmed) return;
        const dx = e.clientX - slideStartX;
        carousel.dragDeltaX = dx;

        if (Math.abs(dx) > 6) {
          carousel.dragged = true;
          els.coverflowViewport.classList.add("is-dragging");
        }

        if (els.gymsGrid) {
          const activeCard = els.gymsGrid.querySelector(".gp-gym-card.is-active");
          if (activeCard) {
            const clamped = Math.max(-140, Math.min(140, dx * 0.55));
            activeCard.style.transform = `translate(-50%, -50%) translateX(${clamped}px) translateZ(84px) scale(1.08) rotateY(${clamped * -0.05}deg)`;
          }
        }

        if (dx <= -38) {
          disarmSlide();
          goToSlide(carousel.activeIndex + 1);
          setTimeout(() => {
            carousel.dragged = false;
          }, 0);
        } else if (dx >= 38) {
          disarmSlide();
          goToSlide(carousel.activeIndex - 1);
          setTimeout(() => {
            carousel.dragged = false;
          }, 0);
        }
      });

      const endArmPointer = (e) => {
        if (activeDragPointerId !== null && e.pointerId === activeDragPointerId) {
          activeDragPointerId = null;
          els.coverflowViewport.classList.remove("is-dragging");
          // Keep slideArmed alive briefly so release-then-slide with cursor/finger works too
          if (slideArmed && !carousel.dragged) {
            if (slideArmedTimer) clearTimeout(slideArmedTimer);
            slideArmedTimer = setTimeout(() => {
              disarmSlide();
              startAutoplay();
            }, 3000);
          } else if (slideArmed) {
            disarmSlide();
            updateCoverflowPositions();
            startAutoplay();
          }
        }
      };

      els.coverflowViewport.addEventListener("pointerup", endArmPointer);
      els.coverflowViewport.addEventListener("pointercancel", endArmPointer);
      els.coverflowViewport.addEventListener("pointerleave", () => {
        if (slideArmed) {
          disarmSlide();
          updateCoverflowPositions();
          startAutoplay();
        }
      });

      // Subtle 3D hover tilt & sheen only (NEVER slides on light hover/touch)
      const hasFinePointer =
        window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

      if (hasFinePointer && !carousel.reducedMotion) {
        let hoveredCard = null;

        function clearHoveredTilt() {
          if (!hoveredCard) return;
          hoveredCard.classList.remove("is-tilt-active");
          if (!hoveredCard.classList.contains("is-slide-armed")) {
            hoveredCard.style.removeProperty("transform");
          }
          hoveredCard.style.removeProperty("--cf-mx");
          hoveredCard.style.removeProperty("--cf-my");
          hoveredCard = null;
        }

        els.coverflowViewport.addEventListener("pointermove", (e) => {
          if (e.pointerType !== "mouse" || slideArmed) return;

          const overInteractiveBtn = e.target.closest(".gp-gym-card.is-active button, .gp-gym-card.is-active a");
          if (overInteractiveBtn) {
            clearHoveredTilt();
            return;
          }

          const card = e.target.closest(".gp-gym-card");
          if (hoveredCard && hoveredCard !== card) {
            clearHoveredTilt();
          }

          if (!card) return;
          const cRect = card.getBoundingClientRect();
          const px = (e.clientX - cRect.left) / cRect.width;
          const py = (e.clientY - cRect.top) / cRect.height;
          card.style.setProperty("--cf-mx", `${(px * 100).toFixed(1)}%`);
          card.style.setProperty("--cf-my", `${(py * 100).toFixed(1)}%`);

          if (card.classList.contains("is-active")) {
            hoveredCard = card;
            card.classList.add("is-tilt-active");
            const rx = (0.5 - py) * 5;
            const ry = (px - 0.5) * 6;
            card.style.transform = `translate(-50%, -50%) translateX(0) translateZ(84px) scale(1.08) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
          } else if (card.classList.contains("is-prev") || card.classList.contains("is-prev-2")) {
            hoveredCard = card;
            card.classList.add("is-tilt-active");
            const isOuter = card.classList.contains("is-prev-2");
            const offset = isOuter ? "calc(-1 * var(--cf-offset-2))" : "calc(-1 * var(--cf-offset-1))";
            const baseZ = isOuter ? -135 : -36;
            const baseScale = isOuter ? 0.77 : 0.91;
            const rx = (0.5 - py) * 4;
            const ry = (isOuter ? 24 : 15) + (px - 0.5) * 6;
            card.style.transform = `translate(-50%, -50%) translateX(${offset}) translateZ(${baseZ}px) scale(${baseScale}) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
          } else if (card.classList.contains("is-next") || card.classList.contains("is-next-2")) {
            hoveredCard = card;
            card.classList.add("is-tilt-active");
            const isOuter = card.classList.contains("is-next-2");
            const offset = isOuter ? "var(--cf-offset-2)" : "var(--cf-offset-1)";
            const baseZ = isOuter ? -135 : -36;
            const baseScale = isOuter ? 0.77 : 0.91;
            const rx = (0.5 - py) * 4;
            const ry = (isOuter ? -24 : -15) + (px - 0.5) * 6;
            card.style.transform = `translate(-50%, -50%) translateX(${offset}) translateZ(${baseZ}px) scale(${baseScale}) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
          }
        });

        els.coverflowViewport.addEventListener("pointerleave", clearHoveredTilt);
      }
    }

    window.addEventListener("resize", updateCoverflowHeight);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stopAutoplay();
      else startAutoplay();
    });

    // Observe when #view-gym-partners switches from hidden -> visible to size stage & start autoplay
    if (window.MutationObserver && els.root) {
      const visibilityObserver = new MutationObserver(() => {
        if (!els.root.hidden && !state.activeGymId) {
          requestAnimationFrame(() => {
            updateCoverflowHeight();
            updateCoverflowPositions();
          });
          startAutoplay();
        } else {
          stopAutoplay();
        }
      });
      visibilityObserver.observe(els.root, { attributes: true, attributeFilter: ["hidden"] });
    }

    // Clicking nav "Gym Partners" while inside a gym profile returns to directory
    document.querySelectorAll('[data-view="gym-partners"]').forEach((link) => {
      link.addEventListener("click", () => {
        if (state.activeGymId) closeGymProfile({ updateHash: false });
      });
    });

    [els.lightboxBackdrop, els.enquiryBackdrop, els.reportBackdrop].forEach((bd) => {
      if (!bd) return;
      bd.addEventListener("click", (e) => {
        if (e.target === bd) closeModal(bd);
      });
    });

    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      if (els.lightboxBackdrop && !els.lightboxBackdrop.hidden) closeModal(els.lightboxBackdrop);
      else if (els.enquiryBackdrop && !els.enquiryBackdrop.hidden) closeModal(els.enquiryBackdrop);
      else if (els.reportBackdrop && !els.reportBackdrop.hidden) closeModal(els.reportBackdrop);
    });
  }

  // ---------------- Deep-Link Hash Support (#gym-partners/<gymId>) ----------------
  function syncProfileFromHash() {
    const hash = window.location.hash.replace(/^#/, "");
    if (hash.startsWith("gym-partners/")) {
      const gymId = hash.slice("gym-partners/".length);
      if (state.gyms.some((g) => g.gymId === gymId)) {
        openGymProfile(gymId, { updateHash: false });
      }
    } else if (hash === "gym-partners" && state.activeGymId) {
      closeGymProfile({ updateHash: false });
    }
  }

  // ---------------- Initialization ----------------
  async function init() {
    try {
      state.gyms = await loadGymsData();
    } catch {
      state.gyms = getActiveGymDataset();
    }

    populateFilterDropdowns();
    renderGymCards();
    renderSavedRequests();
    initFaqAccordion();
    bindEvents();
    syncProfileFromHash();
    window.addEventListener("hashchange", syncProfileFromHash);
  }

  init();

  // Expose minimal debug/integration API without polluting globals
  window.FuelBoxGymNetwork = {
    openGymProfile,
    closeGymProfile,
    resetFilters,
    getApiConfig: () => ({ ...API_CONFIG }),
    getGyms: () => state.gyms.slice(),
  };
})();
