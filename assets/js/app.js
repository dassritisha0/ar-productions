(() => {
  const { COMPANY_INFO, CATEGORIES, PAST_FESTIVALS, ARTISTS } = window.AR_DATA;

  const STORAGE_CUSTOM_LINKS = "ar_custom_links_v1";
  const PAGE_SIZE = 18;

  const state = {
    keyword: "",
    category: "all",
    fairProvenOnly: false,
    sort: "featured",
    page: 1,
    showAll: false,
    customLinks: loadJson(STORAGE_CUSTOM_LINKS, {}),
    fairSearch: "",
    fairYear: "all",
    fairLevel: "all",
    activeVibe: "mega-mela",
  };

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage limits gracefully
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeUrl(url) {
    try {
      const trimmed = String(url || "").trim();
      if (!trimmed) return "#";
      const parsed = new URL(trimmed, window.location.href);
      if (parsed.protocol === "http:" || parsed.protocol === "https:") {
        return parsed.href;
      }
      return "#";
    } catch {
      return "#";
    }
  }

  function getInitials(name) {
    const clean = name.replace(/\(.*?\)/g, "").trim();
    const parts = clean.split(/\s+/).filter(Boolean);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function hashString(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  const CATEGORY_PALETTES = {
    "bollywood-singers": ["#e11d48", "#f59e0b", "#4c0519"],
    "punjabi-artists": ["#f59e0b", "#ea580c", "#451a03"],
    "sony-tv": ["#8b5cf6", "#ec4899", "#2e1065"],
    "himachali-singers": ["#10b981", "#06b6d4", "#022c22"],
    "rappers": ["#ec4899", "#6366f1", "#3b0764"],
    "live-bands": ["#06b6d4", "#3b82f6", "#083344"],
    "dj-fusion-bands": ["#6366f1", "#a855f7", "#1e1b4b"],
    "indian-folk-specialty": ["#f97316", "#eab308", "#431407"],
    "international-folk": ["#14b8a6", "#38bdf8", "#042f2e"],
    "carnival-artists": ["#eab308", "#f43f5e", "#422006"],
    "mentalists-magicians": ["#a855f7", "#38bdf8", "#1e1b4b"],
    "sufi-singers": ["#d97706", "#10b981", "#2e1a05"],
  };

  const EXTRA_STAGE_ACCENTS = [
    ["#ff3366", "#f5b041", "#2b0b1a"],
    ["#8b5cf6", "#38bdf8", "#171133"],
    ["#10b981", "#f5b041", "#05261e"],
    ["#f97316", "#ec4899", "#2e1010"],
    ["#06b6d4", "#a855f7", "#0a2233"],
    ["#eab308", "#f43f5e", "#2b1c05"],
    ["#ec4899", "#14b8a6", "#2b0924"],
    ["#3b82f6", "#f59e0b", "#0d1b36"],
  ];

  function getArtistVisual(artist) {
    const h = hashString(artist.id || artist.name);
    const useAlt = (h & 3) === 0;
    const base = CATEGORY_PALETTES[artist.category] || ["#ff3366", "#f5b041", "#2b0b1a"];
    const alt = EXTRA_STAGE_ACCENTS[(h >>> 2) % EXTRA_STAGE_ACCENTS.length];
    const [c1, c2, deep] = useAlt ? [base[0], alt[1], alt[2]] : base;
    const spotX = 12 + (h % 76);
    const spotY = 8 + ((h >>> 7) % 52);
    const angle = 95 + ((h >>> 13) % 140);
    const beamX = 15 + ((h >>> 19) % 70);
    const ringSize = 110 + ((h >>> 23) % 90);
    const orbX = 90 - spotX * 0.7;
    const bars = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => 18 + (((h >>> (i * 3)) & 15) * 5));
    const waveShift = (h >>> 5) % 40;
    return { c1, c2, deep, spotX, spotY, angle, beamX, ringSize, orbX, bars, waveShift };
  }

  function renderArtistBackdrop(artist) {
    const v = getArtistVisual(artist);
    const initials = escapeHtml(getInitials(artist.name));
    const barsHtml = v.bars
      .map((pct) => `<span style="height:${pct}%"></span>`)
      .join("");
    const imgHtml = artist.photo
      ? `<img class="artist-portrait-img" src="${escapeHtml(artist.photo)}" alt="${escapeHtml(artist.name)}" loading="lazy" />`
      : `
        <svg class="artist-stage-bg__art" viewBox="0 0 400 220" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="beam-${escapeHtml(artist.id)}" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="${v.c1}" stop-opacity="0.34" />
              <stop offset="100%" stop-color="${v.c2}" stop-opacity="0" />
            </linearGradient>
          </defs>
          <polygon points="${v.beamX * 4 - 18},0 ${v.beamX * 4 + 18},0 ${v.spotX * 4 + 120},220 ${v.spotX * 4 - 120},220" fill="url(#beam-${escapeHtml(artist.id)})" />
          <circle cx="${v.spotX * 4}" cy="${v.spotY * 2.2}" r="${v.ringSize * 0.55}" fill="none" stroke="${v.c2}" stroke-opacity="0.16" stroke-width="1" />
          <circle cx="${v.spotX * 4}" cy="${v.spotY * 2.2}" r="${v.ringSize * 0.92}" fill="none" stroke="${v.c1}" stroke-opacity="0.1" stroke-width="1" stroke-dasharray="4 6" />
          <path d="M0,${150 + (v.waveShift * 0.4)} Q100,${95 - v.waveShift * 0.6} 200,${145 + v.waveShift * 0.3} T400,${125 - v.waveShift * 0.3}" fill="none" stroke="${v.c1}" stroke-opacity="0.22" stroke-width="1.5" />
          <path d="M0,${172 - (v.waveShift * 0.3)} Q120,${128 + v.waveShift * 0.5} 240,${162 - v.waveShift * 0.4} T400,${152 + v.waveShift * 0.2}" fill="none" stroke="${v.c2}" stroke-opacity="0.18" stroke-width="1.2" />
        </svg>
      `;
    return `
      <div class="artist-stage-bg${artist.photo ? " has-photo" : " is-generative"}" style="--c1:${v.c1}; --c2:${v.c2}; --deep:${v.deep}; --sx:${v.spotX}%; --sy:${v.spotY}%; --ox:${v.orbX}%; --ang:${v.angle}deg;">
        <div class="artist-stage-bg__watermark" aria-hidden="true">${initials}</div>
        <div class="artist-stage-bg__bars" aria-hidden="true">${barsHtml}</div>
        ${imgHtml}
        <div class="artist-stage-bg__grade" aria-hidden="true"></div>
      </div>
    `;
  }

  function showToast(msg) {
    const toast = document.getElementById("toast");
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => toast.classList.remove("show"), 2600);
  }

  // ---------- Ambient Cursor Aura & Scroll Reveal ----------
  function initVisualEffects() {
    const cursor = document.getElementById("ambientCursor");
    if (cursor && window.matchMedia("(pointer: fine)").matches) {
      window.addEventListener("pointermove", (e) => {
        cursor.style.left = e.clientX + "px";
        cursor.style.top = e.clientY + "px";
      });
    }

    const reveals = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08 }
      );
      reveals.forEach((el) => observer.observe(el));
    } else {
      reveals.forEach((el) => el.classList.add("visible"));
    }
  }

  // ---------- Synchronized Morphing Hero Carousel (Headline + Iris Collage + Mood) ----------
  function initRotatingHeadline() {
    const heroEl = document.getElementById("top");
    const wordEl = document.getElementById("rotatingWord");
    const dotsEl = document.getElementById("heroSlideDots");
    const promoTitleEl = document.getElementById("promoStripTitle");
    const tiles = [...document.querySelectorAll("#heroCollage .collage-tile")];
    if (!wordEl || !heroEl || tiles.length === 0) return;

    const slides = [
      {
        label: "Celebrity",
        cat: "bollywood-singers",
        glow: "rgba(255, 255, 255, 0.12)",
        ring: "rgba(255, 255, 255, 0.06)",
        filter: "grayscale(100%) contrast(1.14) brightness(0.88)",
        banner: "Star Nights for State, National & International Fairs",
        images: [
          { src: "assets/images/collage-arch-singer.jpg", cap: "Playback Superstars" },
          { src: "assets/images/slide-vocal.jpg", cap: "Live Stage Icons" },
          { src: "assets/images/hero-stage.jpg", cap: "Arena Productions" },
          { src: "assets/images/collage-mic-closeup.jpg", cap: "Iconic Voices" },
          { src: "assets/images/collage-stadium-back.jpg", cap: "Packed Stadiums" },
          { src: "assets/images/cat-singers.jpg", cap: "Bollywood Headliners" },
        ],
      },
      {
        label: "Singer",
        cat: "sony-tv",
        glow: "rgba(99, 102, 241, 0.22)",
        ring: "rgba(168, 85, 247, 0.11)",
        filter: "saturate(1.18) contrast(1.06) brightness(0.92)",
        banner: "Bollywood, Sony TV & Reality Singers for Mega Cultural Nights",
        images: [
          { src: "assets/images/slide-vocal.jpg", cap: "Indian Idol & Voice Stars" },
          { src: "assets/images/cat-singers.jpg", cap: "Playback Vocalists" },
          { src: "assets/images/hero-stage.jpg", cap: "Festival Concert Stage" },
          { src: "assets/images/collage-mic-closeup.jpg", cap: "Live Studio & Stage" },
          { src: "assets/images/collage-stadium-back.jpg", cap: "Crowd Sing-Alongs" },
          { src: "assets/images/collage-arch-singer.jpg", cap: "Sufi & Melodic Sets" },
        ],
      },
      {
        label: "Punjabi Star",
        cat: "punjabi-artists",
        glow: "rgba(255, 51, 102, 0.22)",
        ring: "rgba(245, 176, 65, 0.11)",
        filter: "saturate(1.16) contrast(1.06) brightness(0.92)",
        banner: "High-Energy Punjabi, Sufi & Himachali Headliners Across India",
        images: [
          { src: "assets/images/slide-punjabi.jpg", cap: "Punjabi & Dhol Stars" },
          { src: "assets/images/collage-arch-singer.jpg", cap: "Sufi & Folk Maestros" },
          { src: "assets/images/hero-stage.jpg", cap: "Kullu & Nalwari Nights" },
          { src: "assets/images/slide-vocal.jpg", cap: "Chartbuster Performers" },
          { src: "assets/images/collage-stadium-back.jpg", cap: "Roaring Mela Crowds" },
          { src: "assets/images/cat-singers.jpg", cap: "Pollywood Live Stars" },
        ],
      },
      {
        label: "Live Band",
        cat: "live-bands",
        glow: "rgba(16, 185, 129, 0.2)",
        ring: "rgba(20, 184, 166, 0.12)",
        filter: "saturate(1.12) contrast(1.08) brightness(0.9)",
        banner: "Live Sufi-Rock Bands, Indie Collectives & DJ Fusion Ensembles",
        images: [
          { src: "assets/images/slide-band.jpg", cap: "Live Rock & Sufi Bands" },
          { src: "assets/images/cat-singers.jpg", cap: "Acoustic & Indie Sets" },
          { src: "assets/images/hero-stage.jpg", cap: "Shimla Carnival Stages" },
          { src: "assets/images/collage-mic-closeup.jpg", cap: "Lead Vocal & Guitar" },
          { src: "assets/images/collage-stadium-back.jpg", cap: "Youth & Campus Fests" },
          { src: "assets/images/slide-punjabi.jpg", cap: "Fusion Percussion" },
        ],
      },
      {
        label: "Folk Troupe",
        cat: "indian-folk-specialty",
        glow: "rgba(245, 176, 65, 0.22)",
        ring: "rgba(245, 176, 65, 0.12)",
        filter: "saturate(1.2) contrast(1.05) brightness(0.92)",
        banner: "Egyptian Tanura, Mallakhamb & 14+ International Cultural Troupes",
        images: [
          { src: "assets/images/slide-tanura.jpg", cap: "Egyptian Tanura LED" },
          { src: "assets/images/cat-folk.jpg", cap: "Rajasthani & Global Folk" },
          { src: "assets/images/cat-acrobats.jpg", cap: "Mallakhamb & Acrobats" },
          { src: "assets/images/hero-stage.jpg", cap: "Mandi & Minjar Melas" },
          { src: "assets/images/collage-stadium-back.jpg", cap: "Grand Fair Openings" },
          { src: "assets/images/slide-punjabi.jpg", cap: "Traditional Dhol & Dance" },
        ],
      },
    ];

    let activeIdx = 0;
    let timer = null;

    function renderDots() {
      if (!dotsEl) return;
      dotsEl.innerHTML = slides
        .map(
          (s, i) =>
            `<button type="button" class="slide-dot ${i === activeIdx ? "active" : ""}" data-slide-idx="${i}">${escapeHtml(s.label)}</button>`
        )
        .join("");

      dotsEl.querySelectorAll(".slide-dot").forEach((btn) => {
        btn.addEventListener("click", () => {
          const targetIdx = Number(btn.dataset.slideIdx);
          if (targetIdx !== activeIdx) {
            applySlide(targetIdx, true);
            restartTimer();
          }
        });
      });
    }

    function applySlide(nextIdx, animate = true) {
      activeIdx = nextIdx;
      const slide = slides[activeIdx];

      heroEl.style.setProperty("--slide-glow", slide.glow);
      heroEl.style.setProperty("--slide-ring", slide.ring);
      heroEl.style.setProperty("--tile-filter", slide.filter);

      if (animate) {
        wordEl.classList.add("fade-swap");
        setTimeout(() => {
          wordEl.textContent = slide.label;
          wordEl.classList.remove("fade-swap");
        }, 220);
      } else {
        wordEl.textContent = slide.label;
      }

      if (promoTitleEl) promoTitleEl.textContent = slide.banner;

      tiles.forEach((tile, i) => {
        const item = slide.images[i] || slide.images[0];
        const baseImg = tile.querySelector(".tile-img-base");
        const revealImg = tile.querySelector(".tile-img-reveal");
        const capEl = tile.querySelector(".collage-tile__caption");

        tile.dataset.quickCat = slide.cat;
        if (capEl) capEl.textContent = item.cap;

        if (!animate || !baseImg || !revealImg) {
          if (baseImg) baseImg.src = item.src;
          if (revealImg) revealImg.src = item.src;
          return;
        }

        tile.classList.remove("is-revealing");
        tile.style.setProperty("--reveal-delay", `${i * 65}ms`);
        revealImg.src = item.src;

        // Force reflow so the circular iris animation replays cleanly every cycle
        void revealImg.offsetWidth;
        tile.classList.add("is-revealing");

        clearTimeout(tile._commitTimer);
        tile._commitTimer = setTimeout(() => {
          baseImg.src = item.src;
          tile.classList.remove("is-revealing");
        }, 950 + i * 65);
      });

      renderDots();
    }

    function restartTimer() {
      clearInterval(timer);
      timer = setInterval(() => {
        applySlide((activeIdx + 1) % slides.length, true);
      }, 3800);
    }

    wordEl.style.cursor = "pointer";
    wordEl.addEventListener("click", () => {
      jumpToCategory(slides[activeIdx].cat);
    });

    applySlide(0, false);
    restartTimer();
  }

  // ---------- Top-Right 3-Line Menu Drawer ----------
  function initMenuDrawer() {
    const backdrop = document.getElementById("menuBackdrop");
    const openBtn = document.getElementById("openMenuBtn");
    const closeBtn = document.getElementById("closeMenuBtn");
    const catGrid = document.getElementById("menuCatGrid");

    catGrid.innerHTML = CATEGORIES.map(
      (cat) => `
      <button type="button" class="menu-cat-chip" data-menu-cat="${cat.id}">${escapeHtml(cat.shortTitle)}</button>
    `
    ).join("");

    function openMenu() {
      backdrop.classList.add("open");
      openBtn.setAttribute("aria-expanded", "true");
    }
    function closeMenu() {
      backdrop.classList.remove("open");
      openBtn.setAttribute("aria-expanded", "false");
    }

    openBtn.addEventListener("click", openMenu);
    closeBtn.addEventListener("click", closeMenu);
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closeMenu();
    });

    backdrop.querySelectorAll("[data-nav]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = document.querySelector(btn.dataset.nav);
        closeMenu();
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });

    catGrid.querySelectorAll("[data-menu-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        closeMenu();
        jumpToCategory(btn.dataset.menuCat);
      });
    });

    document.getElementById("menuOpenQuoteBtn").addEventListener("click", () => {
      closeMenu();
      openQuoteModal();
    });
  }

  function jumpToCategory(catId) {
    state.category = catId;
    state.page = 1;
    renderCategoryPills();
    renderDirectory();
    document.getElementById("directory").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // ---------- Interactive Star-Night Vibe Curator ----------
  const VIBES = {
    "mega-mela": {
      title: "Mega Mela Star Night",
      desc: "High-capacity crowd puller pairing a national playback/Punjabi headliner with high-visual international dance & specialty acrobatics.",
      artistIds: ["kaka", "tanoora-dance-egypt-gagan-deep-sharma", "incredible-malkhamb-3-artists"],
    },
    "pahadi-cultural": {
      title: "Himachali Cultural Evening",
      desc: "Authentic Pahadi Nati energy blended with Sufi heritage and vibrant folk ensembles loved across Bilaspur, Shimla, Mandi & Kullu.",
      artistIds: ["kuldeep-sharma", "harmony-of-pines", "lakhwinder-wadali"],
    },
    "international-gala": {
      title: "International Folk & Stunt Night",
      desc: "A global cultural showcase uniting international dance troupes with jaw-dropping acrobatic & sand-storytelling acts.",
      artistIds: ["korean-fan-dance", "spanish-flamenco-dance", "african-acrobats"],
    },
    "youth-concert": {
      title: "Youth & Campus Concert",
      desc: "Chart-topping rap, Bollywood live band energy, and illuminated LED dance crews built for packed stadium nights.",
      artistIds: ["paradox", "filmee-band", "crazy-hoppers"],
    },
    "carnival-fair": {
      title: "Family Carnival & Visual Acts",
      desc: "Budget-friendly roaming walkabout characters, living statues, and dazzling visual illusion performers for multi-day fairs.",
      artistIds: ["mirror-man", "double-face", "sand-artist"],
    },
  };

  function renderVibeStage() {
    const vibe = VIBES[state.activeVibe];
    if (!vibe) return;
    const lineup = vibe.artistIds.map((id) => ARTISTS.find((a) => a.id === id)).filter(Boolean);

    const card = document.getElementById("vibeStageCard");
    card.innerHTML = `
      <div>
        <span class="pill-gold" style="display:inline-block; margin-bottom:12px;">Curated Star Package</span>
        <h3 style="font-size:1.45rem; font-weight:700; color:#fff; margin-bottom:8px;">${escapeHtml(vibe.title)}</h3>
        <p style="font-size:0.88rem; color:#a1a7b8; margin-bottom:18px;">${escapeHtml(vibe.desc)}</p>
        <div style="display:flex; flex-wrap:wrap; align-items:center; gap:12px; margin-bottom:16px;">
          <div>
            <div style="font-size:0.7rem; text-transform:uppercase; color:#6b7280; letter-spacing:0.06em;">Quotation</div>
            <div style="font-size:1.08rem; font-weight:700; color:#f5b041;">Direct Quote by Mr. Atul Dass</div>
          </div>
        </div>
        <div style="display:flex; flex-wrap:wrap; gap:10px;">
          <button type="button" class="btn btn--primary btn--sm" id="vibeBookBtn">Book This Lineup</button>
        </div>
      </div>

      <div class="vibe-lineup">
        ${lineup
          .map((a) => {
            const v = getArtistVisual(a);
            const avatar = a.photo
              ? `<div class="vibe-artist-avatar"><img src="${escapeHtml(a.photo)}" alt="${escapeHtml(a.name)}" loading="lazy" /></div>`
              : `<div class="artist-monogram" style="width:42px; height:42px; font-size:0.84rem; background:linear-gradient(135deg, ${v.c1}, ${v.c2});">${escapeHtml(getInitials(a.name))}</div>`;
            return `
          <div class="vibe-artist-mini" data-open-artist="${escapeHtml(a.id)}">
            <div style="display:flex; align-items:center; gap:10px; margin-bottom:10px; min-width:0;">
              ${avatar}
              <div style="min-width:0; flex:1;">
                <div style="font-size:0.88rem; font-weight:700; color:#fff; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;" title="${escapeHtml(a.name)}">${escapeHtml(a.name)}</div>
                <div style="font-size:0.72rem; color:#94a3b8; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${escapeHtml(a.categoryTitle)}</div>
              </div>
            </div>
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; font-size:0.76rem; min-width:0;">
              <span style="color:#f5b041; font-weight:600; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${escapeHtml(a.tags[0] || "Featured")}</span>
              <span style="color:#fda4af; white-space:nowrap; flex-shrink:0;">Profile ↗</span>
            </div>
          </div>
        `;
          })
          .join("")}
      </div>
    `;

    document.getElementById("vibeBookBtn").addEventListener("click", () => {
      const summary = lineup.map((a) => `• ${a.name}`).join("\n");
      openQuoteModal(`${vibe.title}:\n${summary}`);
    });
  }

  // ---------- Minimal Category Pills ----------
  function renderCategoryPills() {
    const container = document.getElementById("categoryPills");
    const allPill = `
      <button type="button" class="cat-pill ${state.category === "all" ? "active" : ""}" data-cat="all">
        All Artists <span class="cat-pill__count">${ARTISTS.length}</span>
      </button>
    `;
    const catPills = CATEGORIES.map((cat) => {
      const count = ARTISTS.filter((a) => (a.categories || [a.category]).includes(cat.id)).length;
      return `
        <button type="button" class="cat-pill ${state.category === cat.id ? "active" : ""}" data-cat="${cat.id}">
          ${escapeHtml(cat.shortTitle)} <span class="cat-pill__count">${count}</span>
        </button>
      `;
    }).join("");

    container.innerHTML = allPill + catPills;
    container.querySelectorAll(".cat-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.category = btn.dataset.cat;
        state.page = 1;
        renderCategoryPills();
        renderDirectory();
      });
    });
  }

  // ---------- Spotlight Fair-Proven Stars ----------
  function renderSpotlight() {
    const spotlightIds = [
      "kunal-ganjawala",
      "lakhwinder-wadali",
      "akhil",
      "kaka",
      "tanoora-dance-egypt-gagan-deep-sharma",
      "incredible-malkhamb-3-artists",
      "crazy-hoppers",
      "filmee-band",
    ];
    const items = spotlightIds.map((id) => ARTISTS.find((a) => a.id === id)).filter(Boolean);

    document.getElementById("spotlightGrid").innerHTML = items
      .map((artist) => {
        const fairCount = artist.pastFairs.length;
        const latest = fairCount ? artist.pastFairs[fairCount - 1] : null;
        const v = getArtistVisual(artist);
        const primaryLink = artist.performanceLinks && artist.performanceLinks[0] ? safeUrl(artist.performanceLinks[0].url) : "";
        const identityBadge = artist.photo
          ? ""
          : `<div class="artist-monogram" style="width:40px; height:40px; font-size:0.84rem; background:linear-gradient(135deg, ${v.c1}, ${v.c2});">${escapeHtml(getInitials(artist.name))}</div>`;
        return `
          <article class="spot-card">
            <div class="spot-card__media">
              ${renderArtistBackdrop(artist)}
              <div class="spot-card__overlay">
                <span class="pill-gold">${fairCount > 1 ? `${fairCount}x Fair Proven` : "Fair Proven"}</span>
                <div style="display:flex; align-items:center; gap:11px;">
                  ${identityBadge}
                  <div style="min-width:0;">
                    <div class="spot-card__name">${escapeHtml(artist.name)}</div>
                    <div class="spot-card__fair">${latest ? escapeHtml(`${latest.venue} • ${latest.year}`) : escapeHtml(artist.categoryTitle)}</div>
                  </div>
                </div>
              </div>
            </div>
            <div class="spot-card__body">
              <p style="font-size:0.82rem; color:#a1a7b8; margin-bottom:12px;">${escapeHtml(artist.bio)}</p>
              <div class="spot-card__footer">
                <span style="color:#94a3b8; font-size:0.8rem; font-weight:600;">Quote on Request</span>
                <div style="display:flex; gap:6px;">
                  ${primaryLink ? `<a href="${escapeHtml(primaryLink)}" target="_blank" rel="noopener" class="btn btn--ghost btn--sm">Watch</a>` : ""}
                  <button type="button" class="btn btn--primary btn--sm" data-open-artist="${escapeHtml(artist.id)}">Profile</button>
                </div>
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  // ---------- Filtering & 3-Column Uncrowded Directory ----------
  function getFilteredArtists() {
    const q = state.keyword.trim().toLowerCase();
    let list = ARTISTS.filter((a) => {
      const cats = a.categories || [a.category];
      if (state.category !== "all" && !cats.includes(state.category)) return false;
      if (state.fairProvenOnly && a.pastFairs.length === 0) return false;
      if (q) {
        const hay = [
          a.name,
          ...(a.categoryTitles || [a.categoryTitle]),
          a.bio,
          ...a.tags,
          ...a.pastFairs.map((f) => `${f.venue} ${f.year}`),
        ].join(" ").toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    list = [...list];
    if (state.sort === "featured") {
      list.sort((a, b) => {
        const aScore = (a.pastFairs.length > 0 ? 2 : 0) + (a.featured ? 1 : 0);
        const bScore = (b.pastFairs.length > 0 ? 2 : 0) + (b.featured ? 1 : 0);
        if (bScore !== aScore) return bScore - aScore;
        return a.index - b.index;
      });
    } else if (state.sort === "name-asc") {
      list.sort((a, b) => a.name.localeCompare(b.name));
    }
    return list;
  }

  function renderDirectory() {
    const filtered = getFilteredArtists();
    const total = filtered.length;
    const grid = document.getElementById("artistGrid");
    const paginationBar = document.getElementById("paginationBar");
    const resultsText = document.getElementById("resultsCountText");
    const activeSummary = document.getElementById("activeFilterSummary");

    const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    if (state.page > totalPages) state.page = totalPages;

    const visible = state.showAll
      ? filtered
      : filtered.slice((state.page - 1) * PAGE_SIZE, state.page * PAGE_SIZE);

    resultsText.textContent = `Showing ${visible.length} of ${total} artists`;
    const parts = [];
    if (state.category !== "all") {
      const c = CATEGORIES.find((x) => x.id === state.category);
      if (c) parts.push(c.shortTitle);
    }
    if (state.fairProvenOnly) parts.push("Past Fair Performers");
    if (state.keyword.trim()) parts.push(`"${state.keyword.trim()}"`);
    activeSummary.textContent = parts.join(" • ");

    if (visible.length === 0) {
      grid.innerHTML = `
        <div style="grid-column:1 / -1; text-align:center; padding:56px 20px; background:var(--bg-card); border-radius:18px; border:1px solid var(--border-subtle);">
          <h3 style="font-size:1.15rem; font-weight:700; margin-bottom:6px;">No matching artists found</h3>
          <p style="color:#a1a7b8; font-size:0.9rem; margin-bottom:18px;">Clear filters to explore all ${ARTISTS.length} artists in Mr. Atul Dass's roster.</p>
          <button type="button" class="btn btn--primary" id="emptyResetBtn">Reset Filters</button>
        </div>
      `;
      const btn = document.getElementById("emptyResetBtn");
      if (btn) btn.addEventListener("click", resetFilters);
      paginationBar.innerHTML = "";
      return;
    }

    grid.innerHTML = visible
      .map((artist) => {
        const fairCount = artist.pastFairs.length;
        const v = getArtistVisual(artist);

        return `
          <article class="artist-card">
            <div class="artist-card__top">
              ${renderArtistBackdrop(artist)}
              <div class="artist-card__shade">
                <div class="artist-card__head-row">
                  <div class="artist-card__cats">
                    ${(artist.categoryTitles || [artist.categoryTitle])
                      .map((title) => `<span class="artist-card__cat">${escapeHtml(title)}</span>`)
                      .join("")}
                  </div>
                </div>
                <div class="artist-card__identity">
                  ${artist.photo ? "" : `<div class="artist-monogram" style="background:linear-gradient(135deg, ${v.c1}, ${v.c2});">${escapeHtml(getInitials(artist.name))}</div>`}
                  <div style="min-width:0;">
                    <h3 class="artist-card__name" title="${escapeHtml(artist.name)}">${escapeHtml(artist.name)}</h3>
                    <div class="artist-card__sub">${fairCount > 0 ? `★ ${fairCount} Fair${fairCount > 1 ? "s" : ""} with A.R.` : escapeHtml(artist.tags[0] || "Verified Roster")}</div>
                  </div>
                </div>
              </div>
            </div>
            <div class="artist-card__body">
              <p class="artist-card__bio">${escapeHtml(artist.bio)}</p>
              <div class="artist-card__bottom">
                <span class="artist-card__fee" style="font-size:0.8rem; color:#94a3b8; font-weight:600;">Quote on Request</span>
                <div class="artist-card__btns">
                  <button type="button" class="btn btn--ghost btn--sm" data-open-artist="${escapeHtml(artist.id)}">Profile</button>
                  <button type="button" class="btn btn--primary btn--sm" data-book-artist="${escapeHtml(artist.id)}">Quote</button>
                </div>
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    renderPagination(paginationBar, total, totalPages);
  }

  function renderPagination(container, total, totalPages) {
    if (total <= PAGE_SIZE) {
      container.innerHTML = "";
      return;
    }

    if (state.showAll) {
      container.innerHTML = `<button type="button" class="btn btn--ghost btn--sm" id="toggleShowAllBtn">Paged View (${PAGE_SIZE}/page)</button>`;
    } else {
      let html = `<button type="button" class="btn btn--ghost btn--sm" data-page="${Math.max(1, state.page - 1)}" ${state.page === 1 ? "disabled" : ""}>Prev</button>`;
      for (let p = 1; p <= totalPages; p++) {
        html += `<button type="button" class="btn ${p === state.page ? "btn--primary" : "btn--ghost"} btn--sm" data-page="${p}">${p}</button>`;
      }
      html += `<button type="button" class="btn btn--ghost btn--sm" data-page="${Math.min(totalPages, state.page + 1)}" ${state.page === totalPages ? "disabled" : ""}>Next</button>`;
      html += `<button type="button" class="btn btn--gold btn--sm" id="toggleShowAllBtn">Show All ${total}</button>`;
      container.innerHTML = html;
    }

    container.querySelectorAll("[data-page]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.page = Number(btn.dataset.page);
        renderDirectory();
        document.getElementById("directory").scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });

    const toggleAllBtn = document.getElementById("toggleShowAllBtn");
    if (toggleAllBtn) {
      toggleAllBtn.addEventListener("click", () => {
        state.showAll = !state.showAll;
        state.page = 1;
        renderDirectory();
      });
    }
  }

  function syncFilterInputs() {
    document.getElementById("heroKeyword").value = state.keyword;
    document.getElementById("dirSearchInput").value = state.keyword;
    document.getElementById("dirSortSelect").value = state.sort;
    document.getElementById("fairProvenToggle").classList.toggle("active", state.fairProvenOnly);
  }

  function resetFilters() {
    state.keyword = "";
    state.category = "all";
    state.fairProvenOnly = false;
    state.sort = "featured";
    state.page = 1;
    state.showAll = false;
    syncFilterInputs();
    renderCategoryPills();
    renderDirectory();
  }

  // ---------- Past Festivals Ledger ----------
  function initFairLedger() {
    const yearSelect = document.getElementById("fairYearSelect");
    const years = [...new Set(PAST_FESTIVALS.map((f) => f.year))].sort((a, b) => b - a);
    years.forEach((y) => yearSelect.add(new Option(String(y), String(y))));
    renderFairTable();
  }

  function renderFairTable() {
    const q = state.fairSearch.trim().toLowerCase();
    const rows = PAST_FESTIVALS.filter((f) => {
      if (state.fairYear !== "all" && String(f.year) !== state.fairYear) return false;
      if (state.fairLevel !== "all" && !f.level.toLowerCase().includes(state.fairLevel.split(" ")[0].toLowerCase())) return false;
      if (q) {
        const hay = `${f.artist} ${f.origin} ${f.venue} ${f.year} ${f.level}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const tbody = document.getElementById("festivalTableBody");
    if (rows.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:28px; color:#94a3b8;">No matching fair records found.</td></tr>`;
      return;
    }

    tbody.innerHTML = rows
      .map((f) => {
        const ytUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(`${f.artist} ${f.venue} ${f.year}`)}`;
        return `
          <tr>
            <td><strong>#${f.id}</strong></td>
            <td><strong>${escapeHtml(f.artist)}</strong></td>
            <td>${escapeHtml(f.origin)}</td>
            <td>${escapeHtml(f.venue)}</td>
            <td><span class="pill-gold">${escapeHtml(f.level)}</span></td>
            <td><span class="year-pill">${f.year}</span></td>
            <td><a href="${ytUrl}" target="_blank" rel="noopener" class="btn btn--ghost btn--sm">Watch ↗</a></td>
          </tr>
        `;
      })
      .join("");
  }

  // ---------- Artist Profile Modal ----------
  function openArtistModal(artistId) {
    const artist = ARTISTS.find((a) => a.id === artistId);
    if (!artist) return;
    window.history.replaceState(null, "", `#artist=${artistId}`);

    const customLinks = state.customLinks[artist.id] || [];
    const v = getArtistVisual(artist);

    document.getElementById("modalHeroContent").innerHTML = `
      <div style="display:flex; flex-wrap:wrap; align-items:center; gap:16px; padding-right:42px;">
        ${
          artist.photo
            ? `<div class="modal-artist-avatar" id="modalAvatarWrap"><img id="modalAvatarImg" src="${escapeHtml(artist.photo)}" alt="${escapeHtml(artist.name)}" /></div>`
            : `<div class="artist-monogram" style="width:68px; height:68px; font-size:1.3rem; background:linear-gradient(135deg, ${v.c1}, ${v.c2});">${escapeHtml(getInitials(artist.name))}</div>`
        }
        <div style="flex:1; min-width:220px;">
          <div style="display:flex; flex-wrap:wrap; gap:8px; margin-bottom:6px;">
            ${(artist.categoryTitles || [artist.categoryTitle])
              .map((title) => `<span class="pill-gold">${escapeHtml(title)}</span>`)
              .join("")}
            ${artist.pastFairs.length ? `<span class="pill-gold" style="border-color:rgba(16,185,129,0.5); color:#6ee7b7; background:rgba(16,185,129,0.14);">Performed at ${artist.pastFairs.length} Fair${artist.pastFairs.length > 1 ? "s" : ""}</span>` : ""}
          </div>
          <h2 id="modalArtistName" style="font-size:1.6rem; font-weight:700; line-height:1.2;">${escapeHtml(artist.name)}</h2>
          <p style="font-size:0.88rem; color:#94a3b8; margin-top:4px;">Direct Quotation • Managed by <strong style="color:#f5b041;">Mr. Atul Dass</strong></p>
        </div>
      </div>
    `;

    const allLinks = [
      ...customLinks.map((cl, idx) => ({ ...cl, isCustom: true, customIdx: idx })),
      ...artist.performanceLinks,
    ];

    document.getElementById("modalBodyContent").innerHTML = `
      <div class="modal-section">
        <div class="modal-section__title">Artist Overview</div>
        <p style="font-size:0.94rem; color:#cbd5e1; margin-bottom:12px;">${escapeHtml(artist.bio)}</p>
        <div style="display:flex; flex-wrap:wrap; gap:6px;">
          ${artist.tags.map((t) => `<span class="tag-pill">${escapeHtml(t)}</span>`).join("")}
        </div>
      </div>

      ${
        artist.pastFairs.length > 0
          ? `
        <div class="modal-section">
          <div class="modal-section__title">Documented A.R. Productions Fair Credits</div>
          <div style="display:flex; flex-wrap:wrap; gap:8px;">
            ${artist.pastFairs.map((f) => `<span class="tag-pill tag-pill--fair">★ ${escapeHtml(f.venue)} (${f.year})</span>`).join("")}
          </div>
        </div>
      `
          : ""
      }

      <div class="modal-section">
        <div class="modal-section__title">Performance &amp; Live Video Links</div>
        <div class="perf-links-list">
          ${allLinks
            .map(
              (link) => `
            <div class="perf-link-item">
              <div class="perf-link-item__left">
                <span class="perf-link-item__platform">${escapeHtml(link.platform)}</span>
                <span class="perf-link-item__label">${escapeHtml(link.label)}</span>
              </div>
              <div style="display:flex; gap:6px; flex-shrink:0;">
                <a href="${escapeHtml(safeUrl(link.url))}" target="_blank" rel="noopener" class="btn btn--primary btn--sm">Watch ↗</a>
                ${link.isCustom ? `<button type="button" class="btn btn--ghost btn--sm" data-remove-link="${link.customIdx}">✕</button>` : ""}
              </div>
            </div>
          `
            )
            .join("")}
        </div>

        <form class="custom-link-form" id="addCustomLinkForm">
          <input type="text" id="customLinkLabel" class="dark-input" style="flex:1; min-width:150px;" placeholder="Custom clip title..." required />
          <input type="url" id="customLinkUrl" class="dark-input" style="flex:1.4; min-width:190px;" placeholder="Paste YouTube / Instagram URL..." required />
          <button type="submit" class="btn btn--ghost btn--sm">+ Save Link</button>
        </form>
      </div>

      <div style="display:flex; flex-wrap:wrap; gap:10px; padding-top:14px; border-top:1px solid var(--border-subtle);">
        <button type="button" class="btn btn--primary" id="modalBookBtn" style="flex:1;">Request Quote for ${escapeHtml(artist.name)}</button>
      </div>
    `;

    const modalAvatarImg = document.getElementById("modalAvatarImg");
    if (modalAvatarImg) {
      modalAvatarImg.addEventListener("error", () => {
        const wrap = document.getElementById("modalAvatarWrap");
        if (wrap) {
          const fallback = document.createElement("div");
          fallback.className = "artist-monogram";
          fallback.style.width = "68px";
          fallback.style.height = "68px";
          fallback.style.fontSize = "1.3rem";
          fallback.style.background = `linear-gradient(135deg, ${v.c1}, ${v.c2})`;
          fallback.textContent = getInitials(artist.name);
          wrap.replaceWith(fallback);
        }
      }, { once: true });
    }

    document.getElementById("artistModalBackdrop").classList.add("open");

    document.getElementById("modalBookBtn").addEventListener("click", () => {
      closeArtistModal();
      openQuoteModal(artist.name);
    });

    document.getElementById("addCustomLinkForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const label = document.getElementById("customLinkLabel").value.trim();
      const rawUrl = document.getElementById("customLinkUrl").value.trim();
      const url = safeUrl(rawUrl);
      if (!label || url === "#") {
        showToast("Please enter a valid http(s) URL.");
        return;
      }
      if (!state.customLinks[artist.id]) state.customLinks[artist.id] = [];
      state.customLinks[artist.id].push({ label, url, platform: "A.R. Clip" });
      saveJson(STORAGE_CUSTOM_LINKS, state.customLinks);
      showToast("Performance link saved!");
      openArtistModal(artist.id);
    });

    document.querySelectorAll("[data-remove-link]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.removeLink);
        if (state.customLinks[artist.id]) {
          state.customLinks[artist.id].splice(idx, 1);
          saveJson(STORAGE_CUSTOM_LINKS, state.customLinks);
          openArtistModal(artist.id);
        }
      });
    });
  }

  function closeArtistModal() {
    document.getElementById("artistModalBackdrop").classList.remove("open");
    if (window.location.hash.startsWith("#artist=")) {
      window.history.replaceState(null, "", "#directory");
    }
  }

  // ---------- Quote Modal ----------
  function openQuoteModal(prefill = "") {
    if (prefill) document.getElementById("qArtists").value = prefill;
    document.getElementById("quoteModalBackdrop").classList.add("open");
  }

  function closeQuoteModal() {
    document.getElementById("quoteModalBackdrop").classList.remove("open");
  }

  function buildQuoteText() {
    const organizer = document.getElementById("qOrganizer").value.trim() || "Event Organizer";
    const phone = document.getElementById("qPhone").value.trim() || "Not provided";
    const eventType = document.getElementById("qEventType").value;
    const dateVenue = document.getElementById("qDate").value.trim() || "TBD";
    const artists = document.getElementById("qArtists").value.trim() || "General Inquiry";
    const notes = document.getElementById("qNotes").value.trim();

    return [
      `*QUOTATION INQUIRY — A.R. PRODUCTIONS*`,
      `To: Mr. Atul Dass (Bilaspur, H.P.) | GST: ${COMPANY_INFO.gstNo}`,
      `Organizer: ${organizer}`,
      `Phone: ${phone}`,
      `Event Type: ${eventType}`,
      `Date & Venue: ${dateVenue}`,
      `Artists:\n${artists}`,
      notes ? `Notes: ${notes}` : "",
      `Terms: 50% advance at finalization, full payment before the show.`,
    ].filter(Boolean).join("\n\n");
  }

  // ---------- Bind Events ----------
  function bindEvents() {
    // Segmented Mode Pill
    document.querySelectorAll(".mode-switch__btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".mode-switch__btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const target = btn.dataset.mode === "fairs" ? "#past-fairs" : "#directory";
        document.querySelector(target).scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });

    // Hero Search Pill
    document.getElementById("heroSearchForm").addEventListener("submit", (e) => {
      e.preventDefault();
      state.keyword = document.getElementById("heroKeyword").value;
      state.page = 1;
      syncFilterInputs();
      renderDirectory();
      document.getElementById("directory").scrollIntoView({ behavior: "smooth", block: "start" });
    });

    // Collage Tile Clicks
    document.querySelectorAll("[data-quick-cat]").forEach((tile) => {
      tile.addEventListener("click", () => jumpToCategory(tile.dataset.quickCat));
    });

    // Vibe Curator Tabs
    document.querySelectorAll("[data-vibe]").forEach((tab) => {
      tab.addEventListener("click", () => {
        document.querySelectorAll("[data-vibe]").forEach((t) => t.classList.remove("active"));
        tab.classList.add("active");
        state.activeVibe = tab.dataset.vibe;
        renderVibeStage();
      });
    });

    // Directory Toolbar
    document.getElementById("dirSearchInput").addEventListener("input", (e) => {
      state.keyword = e.target.value;
      state.page = 1;
      document.getElementById("heroKeyword").value = state.keyword;
      renderDirectory();
    });
    document.getElementById("dirSortSelect").addEventListener("change", (e) => {
      state.sort = e.target.value;
      state.page = 1;
      renderDirectory();
    });
    document.getElementById("fairProvenToggle").addEventListener("click", () => {
      state.fairProvenOnly = !state.fairProvenOnly;
      state.page = 1;
      syncFilterInputs();
      renderDirectory();
    });
    document.getElementById("resetAllFiltersBtn").addEventListener("click", resetFilters);

    // Fair Ledger Filters
    document.getElementById("fairSearchInput").addEventListener("input", (e) => {
      state.fairSearch = e.target.value;
      renderFairTable();
    });
    document.getElementById("fairYearSelect").addEventListener("change", (e) => {
      state.fairYear = e.target.value;
      renderFairTable();
    });
    document.getElementById("fairLevelSelect").addEventListener("change", (e) => {
      state.fairLevel = e.target.value;
      renderFairTable();
    });

    // Card Delegations
    document.addEventListener("click", (e) => {
      const openBtn = e.target.closest("[data-open-artist]");
      if (openBtn) {
        openArtistModal(openBtn.dataset.openArtist);
        return;
      }
      const bookBtn = e.target.closest("[data-book-artist]");
      if (bookBtn) {
        const a = ARTISTS.find((x) => x.id === bookBtn.dataset.bookArtist);
        if (a) openQuoteModal(a.name);
      }
    });

    // Global graceful image fallback for artist card portraits
    document.addEventListener(
      "error",
      (e) => {
        const img = e.target;
        if (img && img.tagName === "IMG" && img.classList.contains("artist-portrait-img")) {
          const stage = img.closest(".artist-stage-bg");
          if (stage) stage.classList.remove("has-photo");
          img.remove();
        }
      },
      true
    );

    // Modals
    document.getElementById("closeArtistModal").addEventListener("click", closeArtistModal);
    document.getElementById("artistModalBackdrop").addEventListener("click", (e) => {
      if (e.target.id === "artistModalBackdrop") closeArtistModal();
    });

    document.getElementById("topQuoteBtn").addEventListener("click", () => openQuoteModal());
    document.getElementById("openPromoQuoteBtn").addEventListener("click", () => openQuoteModal());
    document.getElementById("closeQuoteModal").addEventListener("click", closeQuoteModal);
    document.getElementById("quoteModalBackdrop").addEventListener("click", (e) => {
      if (e.target.id === "quoteModalBackdrop") closeQuoteModal();
    });

    document.getElementById("quoteForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const text = buildQuoteText();
      window.open(`https://wa.me/${COMPANY_INFO.whatsappNumber}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
      showToast("Opening WhatsApp quotation desk...");
    });

    document.getElementById("copyQuoteBtn").addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(buildQuoteText());
        showToast("Official quotation text copied!");
      } catch {
        showToast("Use WhatsApp button to send.");
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        document.getElementById("menuBackdrop").classList.remove("open");
        closeArtistModal();
        closeQuoteModal();
      }
    });
  }

  function syncArtistCounts() {
    document.querySelectorAll("[data-artist-count]").forEach((el) => {
      el.textContent = String(ARTISTS.length);
    });
  }

  function init() {
    syncArtistCounts();
    initVisualEffects();
    initRotatingHeadline();
    initMenuDrawer();
    renderVibeStage();
    renderCategoryPills();
    renderSpotlight();
    renderDirectory();
    initFairLedger();
    bindEvents();

    if (window.location.hash.startsWith("#artist=")) {
      openArtistModal(window.location.hash.replace("#artist=", ""));
    }
  }

  init();
})();
