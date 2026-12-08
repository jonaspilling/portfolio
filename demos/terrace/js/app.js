/* Terrace — zentrale Logik: Reveals, Cursor, Magnet, Filter, Suche, Karte, Count-up, Lightbox */
document.addEventListener("DOMContentLoaded", () => {
  const root = document.documentElement;
  root.classList.add("js-ready");

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const numberFormat = new Intl.NumberFormat("de-DE");

  // Stadien mit Koordinaten (Quelle der Karten auf der Startseite: data-lat/data-lng).
  // Wird fuer die Mini-Karte der Detailseiten gebraucht, die den Index nicht laden.
  const STADIUMS = [
    {
      "slug": "waldstadion",
      "name": "Waldstadion Frankfurt",
      "city": "Frankfurt",
      "lat": 50.0686,
      "lng": 8.6455
    },
    {
      "slug": "tivoli",
      "name": "Tivoli Stadion Innsbruck",
      "city": "Innsbruck",
      "lat": 47.256008,
      "lng": 11.411177
    },
    {
      "slug": "alfred-kunze-sportpark",
      "name": "Alfred-Kunze-Sportpark",
      "city": "Leipzig",
      "lat": 51.358256,
      "lng": 12.307665
    },
    {
      "slug": "andreas-wimmer-arena",
      "name": "Andreas Wimmer Arena",
      "city": "Kuchl",
      "lat": 47.6297,
      "lng": 13.1536
    },
    {
      "slug": "veltins-arena",
      "name": "Veltins-Arena",
      "city": "Gelsenkirchen",
      "lat": 51.5546,
      "lng": 7.0679
    },
    {
      "slug": "allianz-arena",
      "name": "Allianz Arena",
      "city": "München",
      "lat": 48.2188,
      "lng": 11.6247
    },
    {
      "slug": "hans-ludwig-stadion",
      "name": "Hans-Ludwig-Stadion",
      "city": "Wals",
      "lat": 47.789698,
      "lng": 12.955453
    },
    {
      "slug": "wwk-arena",
      "name": "WWK-Arena",
      "city": "Augsburg",
      "lat": 48.3231,
      "lng": 10.8861
    },
    {
      "slug": "sportpark-höhenberg",
      "name": "Sportpark Höhenberg",
      "city": "Köln",
      "lat": 50.9378,
      "lng": 7.0386
    },
    {
      "slug": "olympiastadion-berlin",
      "name": "Olympiastadion Berlin",
      "city": "Berlin",
      "lat": 52.5146,
      "lng": 13.2398
    },
    {
      "slug": "mewa-arena-mainz",
      "name": "MEWA Arena Mainz",
      "city": "Mainz",
      "lat": 49.9839,
      "lng": 8.2245
    },
    {
      "slug": "stadion-boellenfalltor",
      "name": "Stadion am Böllenfalltor (vor dem Umbau)",
      "city": "Darmstadt",
      "lat": 49.8577,
      "lng": 8.6724
    }
  ];

  // Luftlinie in km (Haversine)
  const toRad = (deg) => (deg * Math.PI) / 180;
  const haversine = (a, b) => {
    const dLat = toRad(b.lat - a.lat);
    const dLng = toRad(b.lng - a.lng);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
    return 2 * 6371 * Math.asin(Math.sqrt(h));
  };

  /* ------------------------------------------------------------------
     Scroll-Reveals (IntersectionObserver setzt .is-in, CSS animiert)
     ------------------------------------------------------------------ */
  const revealSelector =
    ".rise, .card, .collection-heading, .collection-tools, .detail-image, .detail-facts, .detail-description, .footer-inner";
  let revealObserver = null;

  if ("IntersectionObserver" in window && !reduceMotion) {
    revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -5% 0px" });
  }

  // Startet das Reveal eines Elements (erneut) von vorn
  const watchReveal = (el, instant = false) => {
    if (!revealObserver) {
      el.classList.add("is-in");
      return;
    }
    revealObserver.unobserve(el);
    if (instant) {
      el.classList.add("no-tr");
      el.classList.remove("is-in");
      void el.offsetWidth;
      el.classList.remove("no-tr");
    }
    revealObserver.observe(el);
  };

  document.querySelectorAll(revealSelector).forEach((el) => watchReveal(el));

  /* ------------------------------------------------------------------
     Magnetischer Hover (Buttons, Pins) — setzt --mx/--my, CSS bewegt
     ------------------------------------------------------------------ */
  const magnet = (el, target = el, strength = 0.32) => {
    if (!finePointer || reduceMotion) return;
    el.addEventListener("pointermove", (event) => {
      if (event.pointerType !== "mouse") return;
      const rect = el.getBoundingClientRect();
      const x = (event.clientX - (rect.left + rect.width / 2)) * strength;
      const y = (event.clientY - (rect.top + rect.height / 2)) * strength;
      target.style.setProperty("--mx", `${x.toFixed(1)}px`);
      target.style.setProperty("--my", `${y.toFixed(1)}px`);
    });
    el.addEventListener("pointerleave", () => {
      target.style.setProperty("--mx", "0px");
      target.style.setProperty("--my", "0px");
    });
  };

  document
    .querySelectorAll(".hero-link, .btn, .theme-toggle, .fullscreen-btn, .lightbox-close, .filter-chip")
    .forEach((el) => magnet(el));

  /* ------------------------------------------------------------------
     Custom-Cursor-Follower (nur Geraete mit Maus)
     ------------------------------------------------------------------ */
  if (finePointer && !reduceMotion) {
    const cursor = document.createElement("div");
    cursor.className = "cursor";
    cursor.setAttribute("aria-hidden", "true");
    cursor.append(document.createElement("span"));
    document.body.append(cursor);

    let targetX = 0;
    let targetY = 0;
    let x = 0;
    let y = 0;
    let shown = false;

    window.addEventListener("pointermove", (event) => {
      if (event.pointerType !== "mouse") return;
      targetX = event.clientX;
      targetY = event.clientY;
      if (!shown) {
        shown = true;
        x = targetX;
        y = targetY;
        cursor.classList.add("is-on");
      }
    }, { passive: true });

    document.addEventListener("pointerover", (event) => {
      const interactive = event.target.closest && event.target.closest(
        "a, button, input, textarea, label, .card-image, .leaflet-marker-icon, .detail-image img"
      );
      cursor.classList.toggle("is-link", Boolean(interactive));
    });

    document.documentElement.addEventListener("pointerleave", () => {
      shown = false;
      cursor.classList.remove("is-on");
    });

    const follow = () => {
      x += (targetX - x) * 0.18;
      y += (targetY - y) * 0.18;
      cursor.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      window.requestAnimationFrame(follow);
    };
    follow();
  }

  /* ------------------------------------------------------------------
     Count-up der Hero-Statistik
     ------------------------------------------------------------------ */
  const countEls = [...document.querySelectorAll("[data-count-to]")];

  const renderCount = (el, value) => {
    const decimals = Number(el.dataset.decimals || 0);
    const pad = Number(el.dataset.pad || 0);
    if (decimals > 0) {
      el.textContent = value.toLocaleString("de-DE", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      });
    } else {
      const text = numberFormat.format(Math.round(value));
      el.textContent = pad ? text.padStart(pad, "0") : text;
    }
  };

  const animateCount = (el) => {
    const target = Number(el.dataset.countTo);
    if (!Number.isFinite(target)) return;
    if (reduceMotion) {
      renderCount(el, target);
      return;
    }
    const duration = 1800;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(Math.max((now - start) / duration, 0), 1);
      const eased = 1 - Math.pow(1 - t, 4);
      renderCount(el, target * eased);
      if (t < 1) requestAnimationFrame(tick);
    };
    renderCount(el, 0);
    requestAnimationFrame(tick);
  };

  /* ------------------------------------------------------------------
     Spielfeld-Linien zeichnen sich selbst (stroke-dashoffset)
     ------------------------------------------------------------------ */
  const drawPitch = (svg) => {
    if (reduceMotion || !svg) return;
    svg.classList.remove("draw");
    svg.querySelectorAll("g > *").forEach((el, i) => {
      if (typeof el.getTotalLength !== "function") return;
      el.style.setProperty("--len", el.getTotalLength().toFixed(1));
      el.style.setProperty("--d", String(i));
    });
    void svg.getBoundingClientRect();
    svg.classList.add("draw");
  };
  document.querySelectorAll(".contact-section .pitch-art").forEach(drawPitch);

  /* ------------------------------------------------------------------
     Kontakt: "Abpfiff!"-Ansicht (Prototyp ohne Server, es wird nichts gesendet)
     ------------------------------------------------------------------ */
  const contactForm = document.getElementById("contact-form");
  const abpfiff = document.getElementById("abpfiff");
  if (contactForm && abpfiff) {
    const confetti = document.getElementById("confetti");
    const css = getComputedStyle(root);
    const pick = (name) => css.getPropertyValue(name).trim();
    const colors = [pick("--accent"), pick("--accent-2"), pick("--ink"), pick("--muted"), pick("--accent-2")];

    const burst = () => {
      if (reduceMotion || !confetti) return;
      confetti.textContent = "";
      for (let i = 0; i < 36; i += 1) {
        const piece = document.createElement("i");
        piece.style.background = colors[i % colors.length];
        confetti.append(piece);
        const angle = (Math.PI * 2 * i) / 36 + Math.random() * 0.4;
        const dist = 120 + Math.random() * 160;
        piece.animate([
          { transform: "translate(0, 0) rotate(0deg)", opacity: 1 },
          { transform: `translate(${Math.cos(angle) * dist}px, ${Math.sin(angle) * dist + 90}px) rotate(${Math.random() * 720 - 360}deg)`, opacity: 0 },
        ], { duration: 1400 + Math.random() * 900, delay: 700, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "both" });
      }
    };

    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const name = contactForm.elements.name.value.trim();
      document.getElementById("abpfiff-text").textContent =
        `Danke${name ? `, ${name}` : ""}! Deine Karte ist eingelöst.`;
      contactForm.hidden = true;
      abpfiff.hidden = false;
      drawPitch(document.getElementById("abpfiff-pitch"));
      burst();
      abpfiff.focus({ preventScroll: true });
    });

    document.getElementById("abpfiff-reset").addEventListener("click", () => {
      contactForm.reset();
      abpfiff.hidden = true;
      contactForm.hidden = false;
      contactForm.elements.name.focus();
    });
  }

  /* ------------------------------------------------------------------
     Scroll-Effekte: Header-Zustand, Hero-Fortschritt, Detail-Parallax
     ------------------------------------------------------------------ */
  const scrollLine = document.createElement("div");
  scrollLine.className = "scroll-line";
  scrollLine.setAttribute("aria-hidden", "true");
  scrollLine.innerHTML = "<i></i><b></b>";
  document.body.append(scrollLine);

  const siteHeader = document.querySelector(".site-header");
  const mapHero = document.querySelector(".map-hero");
  const parallaxImg = document.querySelector(".detail-image img");
  let scrollTicking = false;

  const onScroll = () => {
    scrollTicking = false;
    const y = window.scrollY;
    if (siteHeader) siteHeader.classList.toggle("is-scrolled", y > 24);
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    scrollLine.style.setProperty("--sp", (maxScroll > 0 ? Math.min(1, y / maxScroll) : 0).toFixed(4));
    if (mapHero) {
      const p = Math.min(1, y / (window.innerHeight * 0.9));
      mapHero.style.setProperty("--p", p.toFixed(3));
      mapHero.classList.toggle("is-covered", p >= 0.98);
    }
    if (parallaxImg && !reduceMotion) {
      const rect = parallaxImg.parentElement.getBoundingClientRect();
      const offset = (rect.top + rect.height / 2 - window.innerHeight / 2) * -0.06;
      parallaxImg.style.setProperty("--py", `${offset.toFixed(1)}px`);
    }
  };
  window.addEventListener("scroll", () => {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(onScroll);
  }, { passive: true });
  window.addEventListener("resize", () => window.requestAnimationFrame(onScroll), { passive: true });
  onScroll();

  /* ------------------------------------------------------------------
     Sterne: leuchten nacheinander auf (CSS), 5 Sterne funkeln
     ------------------------------------------------------------------ */
  document.querySelectorAll(".rating").forEach((rating) => {
    const text = rating.textContent.trim();
    if (!/^[★☆]+$/.test(text)) return;
    rating.textContent = "";
    [...text].forEach((ch, k) => {
      const star = document.createElement("i");
      star.className = ch === "★" ? "star is-on" : "star";
      star.textContent = ch;
      star.setAttribute("aria-hidden", "true");
      star.style.setProperty("--k", String(k));
      rating.append(star);
    });
    if (text === "★★★★★") rating.classList.add("is-perfect");
  });

  /* ------------------------------------------------------------------
     Detailseite: Mini-Karte mit den naechsten Stadien
     ------------------------------------------------------------------ */
  const geo = document.querySelector(".detail-geo");
  if (geo && typeof window.L !== "undefined") {
    const L = window.L;
    const here = STADIUMS.find((st) => st.slug === geo.dataset.slug);
    const gmapEl = document.getElementById("geo-map");
    if (here && gmapEl) {
      const others = STADIUMS.filter((st) => st !== here)
        .map((st) => ({ ...st, km: haversine(here, st) }))
        .sort((a, b) => a.km - b.km);
      const near = others.slice(0, 3);
      const far = others[others.length - 1];
      const fmt = (km) => `${numberFormat.format(Math.round(km))} km`;

      const list = document.getElementById("geo-list");
      const addItem = (label, st) => {
        const li = document.createElement("li");
        const kicker = document.createElement("span");
        kicker.textContent = label;
        const link = document.createElement("a");
        link.href = `${st.slug}.html`;
        link.textContent = st.name;
        const dist = document.createElement("em");
        dist.textContent = `${fmt(st.km)} Luftlinie`;
        li.append(kicker, link, dist);
        list.append(li);
      };
      near.forEach((st, i) => addItem(i === 0 ? "Nächstes Stadion" : `Nr. ${i + 1} in der Nähe`, st));
      addItem("Weitester Weg", far);

      const gmap = L.map(gmapEl, {
        scrollWheelZoom: false,
        dragging: !L.Browser.mobile,
        zoomControl: false,
        attributionControl: false,
        zoomSnap: 0.1,
        zoomDelta: 0.5,
      });
      L.control.zoom({ position: "topright" }).addTo(gmap);
      L.control.attribution({ position: "bottomright", prefix: false })
        .addAttribution("&copy; Esri, HERE, Garmin, OSM contributors").addTo(gmap);

      const esriGeo = (name) =>
        L.tileLayer(`https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/${name}/MapServer/tile/{z}/{y}/{x}`, { maxZoom: 16 });
      const lightGeo = esriGeo("World_Light_Gray_Base");
      const darkGeo = esriGeo("World_Dark_Gray_Base");
      const applyGeoTiles = () => {
        const dark = root.classList.contains("dark-mode");
        if (dark) {
          if (gmap.hasLayer(lightGeo)) gmap.removeLayer(lightGeo);
          if (!gmap.hasLayer(darkGeo)) darkGeo.addTo(gmap);
        } else {
          if (gmap.hasLayer(darkGeo)) gmap.removeLayer(darkGeo);
          if (!gmap.hasLayer(lightGeo)) lightGeo.addTo(gmap);
        }
      };
      applyGeoTiles();
      new MutationObserver(applyGeoTiles).observe(root, { attributes: true, attributeFilter: ["class"] });

      gmap.fitBounds(L.latLngBounds([[here.lat, here.lng], ...near.map((st) => [st.lat, st.lng])]), {
        padding: [60, 60], maxZoom: 10, animate: false,
      });
      // Alle anderen Stadien als kleine Punkte, die drei naechsten mit Linie, Name und Entfernung
      others.forEach((st) => {
        const isNear = near.includes(st);
        L.circleMarker([st.lat, st.lng], {
          radius: isNear ? 6 : 4,
          weight: 2,
          className: isNear ? "geo-near" : "geo-far",
          fillOpacity: 1,
        }).addTo(gmap);
      });
      near.forEach((st) => {
        const line = L.polyline([[here.lat, here.lng], [st.lat, st.lng]], {
          className: "geo-line", weight: 1.6,
        }).addTo(gmap);
        // Entfernungs-Pille nur, wenn die Linie lang genug ist (sonst ueberdeckt sie die Namen)
        const px = gmap.latLngToContainerPoint([here.lat, here.lng]).distanceTo(gmap.latLngToContainerPoint([st.lat, st.lng]));
        if (px > 110) {
          L.marker(line.getBounds().getCenter(), {
            interactive: false,
            icon: L.divIcon({ className: "geo-km", html: `<span>${fmt(st.km)}</span>`, iconSize: [0, 0] }),
          }).addTo(gmap);
        }
        L.marker([st.lat, st.lng], { interactive: false, opacity: 0 })
          .bindTooltip(st.city, { permanent: true, direction: "bottom", offset: [0, 8], className: "city-label" })
          .addTo(gmap);
      });

      const hereIcon = L.divIcon({
        className: "pin",
        html: '<span class="pin-inner" style="--n:0"><svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">' +
          '<circle class="pin-ring" cx="24" cy="24" r="9"/><circle class="pin-ring pin-ring-2" cx="24" cy="24" r="9"/>' +
          '<path class="pin-cross" d="M24 3v10M24 35v10M3 24h10M35 24h10"/><circle class="pin-core" cx="24" cy="24" r="6"/></svg></span>',
        iconSize: [48, 48],
        iconAnchor: [24, 24],
      });
      L.marker([here.lat, here.lng], { icon: hereIcon, interactive: false, zIndexOffset: 500 })
        .bindTooltip(here.city, { permanent: true, direction: "top", offset: [0, -14], className: "city-label" })
        .addTo(gmap);

      gmap.on("click", () => gmap.scrollWheelZoom.enable());
      gmapEl.addEventListener("mouseleave", () => gmap.scrollWheelZoom.disable());
      if ("ResizeObserver" in window) new ResizeObserver(() => gmap.invalidateSize()).observe(gmapEl);
    }
  }

  /* ------------------------------------------------------------------
     Detailseite: Kapazitaet als Sitzreihen in 3D-Perspektive
     ------------------------------------------------------------------ */
  document.querySelectorAll(".detail-facts .cap-bar").forEach((bar) => {
    const ratio = parseFloat(bar.style.getPropertyValue("--cap"));
    if (!Number.isFinite(ratio)) return;
    const total = 200;
    const filled = Math.round(ratio * total);
    const grid = document.createElement("div");
    grid.className = "seat-grid";
    grid.setAttribute("role", "img");
    grid.setAttribute("aria-label", bar.getAttribute("aria-label") || "");
    const stage = document.createElement("div");
    stage.className = "seat-stage";
    for (let k = 0; k < total; k += 1) {
      const seat = document.createElement("i");
      seat.className = k < filled ? "seat is-on" : "seat";
      seat.style.setProperty("--k", String(k));
      stage.append(seat);
    }
    grid.append(stage);
    bar.after(grid);
    const note = document.createElement("small");
    note.className = "cap-note";
    note.textContent = "1 Sitz ≈ 375 Plätze";
    grid.after(note);
  });

  /* ------------------------------------------------------------------
     Detailseite: Lightbox
     ------------------------------------------------------------------ */
  const lightbox = document.getElementById("imageLightbox");
  if (lightbox) {
    const openBtn = document.getElementById("fullscreenBtn");
    const mainImage = document.getElementById("mainImage");
    const closeBtn = document.getElementById("lightboxClose");
    let lastFocus = null;

    const openLightbox = (event) => {
      event.stopPropagation();
      lastFocus = document.activeElement;
      lightbox.classList.add("active");
      lightbox.setAttribute("aria-hidden", "false");
      document.body.classList.add("lightbox-open");
      closeBtn.focus({ preventScroll: true });
    };

    const closeLightbox = () => {
      lightbox.classList.remove("active");
      lightbox.setAttribute("aria-hidden", "true");
      document.body.classList.remove("lightbox-open");
      if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus({ preventScroll: true });
    };

    openBtn.addEventListener("click", openLightbox);
    mainImage.addEventListener("click", openLightbox);
    closeBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      closeLightbox();
    });
    lightbox.addEventListener("click", closeLightbox);
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && lightbox.classList.contains("active")) closeLightbox();
    });
  }

  /* ------------------------------------------------------------------
     Startseite: Filter, Suche, Karte
     ------------------------------------------------------------------ */
  const cards = [...document.querySelectorAll(".card[data-category]")];
  const filterButtons = [...document.querySelectorAll(".filter-chip[data-filter]")];
  const searchInput = document.getElementById("stadium-search");
  const resultCount = document.getElementById("result-count");
  const emptyState = document.getElementById("empty-state");

  if (!cards.length || !searchInput || !resultCount || !emptyState) {
    countEls.forEach(animateCount);
    return;
  }

  // Index-Nummer und Koordinaten als Mono-Metadaten in jede Karte
  const countryCodes = { Deutschland: "DE", "Österreich": "AT" };
  const coord = (value, pos, neg) => `${Math.abs(value).toFixed(2)}° ${value >= 0 ? pos : neg}`;
  const pad2 = (n) => String(n).padStart(2, "0");

  cards.forEach((card, i) => {
    const content = card.querySelector(".card-content");
    if (!content) return;
    card.dataset.index = pad2(i + 1);

    const lat = parseFloat(card.dataset.lat);
    const lng = parseFloat(card.dataset.lng);
    const code = countryCodes[card.dataset.country] || (card.dataset.country || "").slice(0, 2).toUpperCase();
    const meta = document.createElement("p");
    meta.className = "card-meta";
    meta.setAttribute("aria-hidden", "true");
    [
      pad2(i + 1),
      `${card.dataset.city || ""}, ${code}`,
      `${coord(lat, "N", "S")} ${coord(lng, "E", "W")}`,
    ].forEach((text) => {
      const span = document.createElement("span");
      span.textContent = text;
      meta.append(span);
    });
    content.prepend(meta);
  });

  // Statistik aus den Karten ableiten (eine Datenquelle: die Karten im HTML)
  const stat = (id, value) => {
    const el = document.getElementById(id);
    if (el) el.dataset.countTo = String(value);
  };
  const capacities = cards.map((c) => Number(c.dataset.capacity) || 0);
  stat("stadium-count", cards.length);
  stat("stat-capacity", capacities.reduce((a, b) => a + b, 0));
  stat("stat-countries", new Set(cards.map((c) => c.dataset.country)).size);
  stat("stat-rating", (cards.reduce((a, c) => a + Number(c.dataset.rating || 0), 0) / cards.length).toFixed(2));

  // Weitester Weg: groesste Luftlinie zwischen zwei Stadien
  let farthest = { km: 0, a: null, b: null };
  cards.forEach((a, i) => {
    cards.slice(i + 1).forEach((b) => {
      const km = haversine(
        { lat: parseFloat(a.dataset.lat), lng: parseFloat(a.dataset.lng) },
        { lat: parseFloat(b.dataset.lat), lng: parseFloat(b.dataset.lng) }
      );
      if (km > farthest.km) farthest = { km, a, b };
    });
  });
  if (farthest.a) {
    stat("stat-distance", Math.round(farthest.km));
    const pair = document.getElementById("stat-distance-pair");
    if (pair) pair.textContent = `${farthest.a.dataset.city} ↔ ${farthest.b.dataset.city}`;
  }

  // Count-up erst starten, wenn die Statistik sichtbar ist
  if ("IntersectionObserver" in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const target = entry.target;
        window.setTimeout(() => animateCount(target), 700); // erst nach dem Einfahren des Overlays
        io.unobserve(target);
      });
    }, { threshold: 0.4 });
    countEls.forEach((el) => io.observe(el));
  } else {
    countEls.forEach(animateCount);
  }

  let activeFilter = "all";
  let isFirstRender = true;

  const normalize = (value) =>
    value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLocaleLowerCase("de");

  const isVisible = (card) => !card.hidden;
  const docPos = (el) => {
    const r = el.getBoundingClientRect();
    return { left: r.left + window.scrollX, top: r.top + window.scrollY };
  };

  let syncMapFilter = () => {};
  let leaveTimer = 0;

  const matchesCard = (card, query) => {
    const categories = card.dataset.category.split(/\s+/);
    const matchesCategory = activeFilter === "all" || categories.includes(activeFilter);
    const searchableText = `${card.dataset.search || ""} ${card.textContent}`;
    return matchesCategory && (!query || normalize(searchableText).includes(query));
  };

  // Filter: Karten blenden sanft aus, der Rest ordnet sich per FLIP neu an
  const updateResults = ({ instant = false } = {}) => {
    window.clearTimeout(leaveTimer);
    cards.forEach((card) => card.classList.remove("is-leaving"));

    const query = normalize(searchInput.value.trim());
    const next = new Map(cards.map((card) => [card, matchesCard(card, query)]));
    const leaving = cards.filter((card) => isVisible(card) && !next.get(card));
    const animate = !instant && !reduceMotion && !isFirstRender;

    const commit = () => {
      const first = new Map();
      if (animate) cards.filter(isVisible).forEach((card) => first.set(card, docPos(card)));

      const entering = [];
      let visibleCount = 0;
      cards.forEach((card) => {
        const show = next.get(card);
        const wasVisible = isVisible(card);
        card.classList.remove("is-leaving");
        card.hidden = !show;
        if (show) {
          visibleCount += 1;
          if (!wasVisible) entering.push(card);
        }
      });

      // Asymmetrisches Raster: sichtbare Karten bekommen Slots 0-5 (CSS versetzt sie)
      cards.filter(isVisible).forEach((card, index) => {
        card.dataset.slot = String(index % 6);
        card.style.setProperty("--i", String(index % 3));
      });

      resultCount.textContent = `${visibleCount} ${visibleCount === 1 ? "Stadion gefunden" : "Stadien gefunden"}`;
      emptyState.hidden = visibleCount > 0;
      syncMapFilter();

      if (!isFirstRender) entering.forEach((card) => watchReveal(card, true));

      if (animate) {
        const moved = [];
        first.forEach((from, card) => {
          if (card.hidden) return;
          const to = docPos(card);
          const dx = from.left - to.left;
          const dy = from.top - to.top;
          if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
          card.style.transition = "none";
          card.style.transform = `translate(${dx}px, ${dy}px)`;
          moved.push(card);
        });
        if (moved.length) {
          void document.body.offsetWidth;
          moved.forEach((card) => {
            card.style.transition = "transform 800ms cubic-bezier(0.16, 1, 0.3, 1)";
            card.style.transform = "";
          });
          window.setTimeout(() => moved.forEach((card) => { card.style.transition = ""; }), 850);
        }
      }
      isFirstRender = false;
    };

    if (animate && leaving.length) {
      leaving.forEach((card) => card.classList.add("is-leaving"));
      leaveTimer = window.setTimeout(commit, 280);
    } else {
      commit();
    }
  };

  const setFilter = (category) => {
    activeFilter = category;
    filterButtons.forEach((button) => {
      const active = button.dataset.filter === category;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
  };

  filterButtons.forEach((button) => {
    const category = button.dataset.filter;
    const categoryCount = category === "all"
      ? cards.length
      : cards.filter((card) => card.dataset.category.split(/\s+/).includes(category)).length;
    const countLabel = button.querySelector("span");

    if (countLabel) countLabel.textContent = categoryCount;

    button.addEventListener("click", () => {
      setFilter(category);
      updateResults();
    });
  });

  searchInput.addEventListener("input", () => updateResults());
  updateResults();

  /* ---- 3D-Tilt + Glanz auf den Stadion-Karten (nur Maus) ---- */
  if (finePointer && !reduceMotion) {
    cards.forEach((card) => {
      const image = card.querySelector(".card-image");
      if (!image) return;
      card.addEventListener("pointermove", (event) => {
        if (event.pointerType !== "mouse") return;
        const rect = image.getBoundingClientRect();
        const px = (event.clientX - rect.left) / rect.width;
        const py = (event.clientY - rect.top) / rect.height;
        image.style.setProperty("--rx", `${((0.5 - py) * 9).toFixed(2)}deg`);
        image.style.setProperty("--ry", `${((px - 0.5) * 11).toFixed(2)}deg`);
        image.style.setProperty("--gx", `${(px * 100).toFixed(1)}%`);
        image.style.setProperty("--gy", `${(py * 100).toFixed(1)}%`);
      });
      card.addEventListener("pointerleave", () => {
        image.style.setProperty("--rx", "0deg");
        image.style.setProperty("--ry", "0deg");
      });
    });
  }

  /* ---- Karte springt zur Stadion-Karte und hebt sie hervor ---- */
  const goToCard = (card) => {
    // Falls Filter/Suche die Karte ausblenden: zuruecksetzen
    if (card.hidden) {
      searchInput.value = "";
      setFilter("all");
      updateResults({ instant: true });
    }
    card.classList.add("is-in"); // Reveal sofort abschliessen, damit das Ziel sichtbar ist
    card.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
    card.classList.remove("is-highlight");
    void card.offsetWidth;
    card.classList.add("is-highlight");
    window.setTimeout(() => card.classList.remove("is-highlight"), 3400);
  };

  /* ---- Fullscreen-Leaflet-Karte ---- */
  const mapEl = document.getElementById("stadium-map");
  if (!mapEl || typeof window.L === "undefined") return;

  const L = window.L;
  const hero = document.querySelector(".map-hero");
  mapEl.textContent = "";

  const map = L.map(mapEl, {
    scrollWheelZoom: false, // erst nach Klick auf die Karte aktiv, damit die Seite scrollbar bleibt
    dragging: !L.Browser.mobile,
    zoomControl: false,
    attributionControl: false,
    zoomSnap: 0.1,
    zoomDelta: 0.5, // +/- Buttons zoomen in halben Stufen
    wheelPxPerZoomLevel: 150, // sanfteres Mausrad
    wheelDebounceTime: 30,
    zoomAnimationThreshold: 8,
    worldCopyJump: false,
  });
  L.control.zoom({ position: "topright", zoomInTitle: "Hineinzoomen", zoomOutTitle: "Herauszoomen" }).addTo(map);
  L.control.attribution({ position: "topleft", prefix: false })
    .addAttribution("&copy; Esri, HERE, Garmin, OSM contributors")
    .addTo(map);

  // Keyfreie Esri-Basiskacheln ohne Beschriftung (kein Reference-Layer):
  // Ortsnamen setzen wir selbst in Display-Schrift
  const esri = (name) =>
    L.tileLayer(`https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/${name}/MapServer/tile/{z}/{y}/{x}`, {
      maxZoom: 16,
      keepBuffer: 4, // mehr Kacheln im Voraus laden, weniger Aufblitzen beim Zoomen
      updateWhenZooming: false,
    });
  const lightTiles = L.layerGroup([esri("World_Light_Gray_Base")]);
  const darkTiles = L.layerGroup([esri("World_Dark_Gray_Base")]);

  const applyTiles = () => {
    const dark = root.classList.contains("dark-mode");
    if (dark) {
      if (map.hasLayer(lightTiles)) map.removeLayer(lightTiles);
      if (!map.hasLayer(darkTiles)) darkTiles.addTo(map);
    } else {
      if (map.hasLayer(darkTiles)) map.removeLayer(darkTiles);
      if (!map.hasLayer(lightTiles)) lightTiles.addTo(map);
    }
  };
  applyTiles();
  new MutationObserver(applyTiles).observe(root, { attributes: true, attributeFilter: ["class"] });

  // Mausrad-Zoom: nach Klick aktiv, beim Verlassen der Karte wieder aus
  const hint = document.getElementById("map-hint");
  let hintTimer = 0;
  const wheelOn = () => map.scrollWheelZoom.enable();
  const wheelOff = () => map.scrollWheelZoom.disable();
  mapEl.addEventListener("mouseleave", wheelOff);
  mapEl.addEventListener("wheel", () => {
    if (!hint || map.scrollWheelZoom.enabled() || !finePointer) return;
    hint.classList.add("is-on");
    window.clearTimeout(hintTimer);
    hintTimer = window.setTimeout(() => hint.classList.remove("is-on"), 1600);
  }, { passive: true });

  // Pulsierender SVG-Pin: zwei Wellen, Kern und Fadenkreuz
  const pinHtml = (card, n) =>
    `<span class="pin-inner" style="--n:${n}">` +
    '<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">' +
    '<circle class="pin-ring" cx="24" cy="24" r="9"/>' +
    '<circle class="pin-ring pin-ring-2" cx="24" cy="24" r="9"/>' +
    '<path class="pin-cross" d="M24 3v10M24 35v10M3 24h10M35 24h10"/>' +
    '<circle class="pin-core" cx="24" cy="24" r="6"/></svg>' +
    '</span>';

  /* ---- Live-Vorschau-Karte (Hover: kurz, Klick/Tipp: fixiert) ---- */
  const preview = document.getElementById("map-preview");
  const pv = (id) => document.getElementById(id);
  let pinned = null;
  let shown = null;
  let restoreTimer = 0;
  let markers = [];

  const markActive = (card) => {
    markers.forEach((m) => {
      const el = m.marker.getElement();
      if (el) el.classList.toggle("is-active", m.card === card);
    });
  };

  // Kamerafahrt zum Stadion, danach weicher Uebergang zur Detailseite
  let leaving = false;
  const openDetail = (card) => {
    if (leaving) return;
    leaving = true;
    const href = card.querySelector(".card-link").href;
    const entry = markers.find((m) => m.card === card);
    if (reduceMotion || !entry) {
      window.location.href = href;
      return;
    }
    hero.classList.add("is-flying");
    let done = false;
    const go = () => {
      if (done) return;
      done = true;
      document.body.classList.add("is-leaving-page");
      window.setTimeout(() => { window.location.href = href; }, 380);
    };
    map.once("moveend", go);
    window.setTimeout(go, 3800); // Sicherheitsnetz
    map.flyTo(entry.marker.getLatLng(), 13, { duration: 2.2, easeLinearity: 0.12 });
  };

  const showPreview = (card, { pin = false } = {}) => {
    if (!preview) return;
    window.clearTimeout(restoreTimer);
    const img = card.querySelector(".card-image img");
    pv("preview-img").src = img ? img.currentSrc || img.src : "";
    pv("preview-img").alt = img ? img.alt : "";
    pv("preview-meta").textContent = `${card.dataset.index} — ${card.dataset.city}, ${card.dataset.country}`;
    pv("preview-title").textContent = card.querySelector("h3").textContent;
    pv("preview-club").textContent = card.querySelector(".club").textContent;
    pv("preview-cap").textContent = numberFormat.format(Number(card.dataset.capacity));
    pv("preview-link").href = card.querySelector(".card-link").getAttribute("href");
    shown = card;
    if (pin) pinned = card;
    preview.inert = false;
    preview.classList.add("is-open");
    hero.classList.add("has-preview");
    markActive(card);
  };

  const hidePreview = () => {
    window.clearTimeout(restoreTimer);
    pinned = null;
    shown = null;
    if (!preview) return;
    preview.classList.remove("is-open");
    preview.inert = true;
    hero.classList.remove("has-preview");
    markActive(null);
  };

  // Hover verlassen: zur fixierten Karte zurueck oder schliessen
  const scheduleRestore = () => {
    window.clearTimeout(restoreTimer);
    restoreTimer = window.setTimeout(() => (pinned ? showPreview(pinned) : hidePreview()), 450);
  };

  if (preview) {
    preview.addEventListener("pointerenter", () => window.clearTimeout(restoreTimer));
    preview.addEventListener("pointerleave", scheduleRestore);
    pv("preview-close").addEventListener("click", hidePreview);
    pv("preview-jump").addEventListener("click", () => { if (shown) goToCard(shown); });
    pv("preview-link").addEventListener("click", (event) => {
      if (!shown || event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      openDetail(shown);
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && preview.classList.contains("is-open")) hidePreview();
    });
  }

  map.on("click", () => {
    wheelOn();
    hidePreview();
  });

  markers = cards.map((card, i) => {
    const lat = parseFloat(card.dataset.lat);
    const lng = parseFloat(card.dataset.lng);
    const title = card.querySelector("h3").textContent;
    const marker = L.marker([lat, lng], {
      title,
      alt: `${title} auf der Karte`,
      keyboard: true,
      icon: L.divIcon({
        className: "pin",
        html: pinHtml(card, i),
        iconSize: [48, 48],
        iconAnchor: [24, 24],
      }),
    }).addTo(map);

    // Ortsname in Display-Schrift; Richtung je Stadt, damit nahe Pins nicht kollidieren
    const dirs = { Leipzig: "left", "München": "bottom", Wals: "top", Augsburg: "left", Innsbruck: "bottom", Kuchl: "bottom", Mainz: "left", Darmstadt: "bottom" };
    const dir = dirs[card.dataset.city] || "right";
    const off = { top: [0, -12], bottom: [0, 12], left: [-12, 0], right: [12, 0] }[dir];
    marker.bindTooltip(card.dataset.city, {
      permanent: true, direction: dir, offset: off, className: "city-label", interactive: false,
    });

    // Maus: Klick oeffnet die Detailseite. Touch: erst Vorschau (mit Link), da kein Hover moeglich.
    const canHover = !window.matchMedia("(hover: none)").matches;
    marker.on("click", () => {
      if (canHover) openDetail(card);
      else showPreview(card, { pin: true });
    });
    if (canHover) {
      marker.on("mouseover", () => showPreview(card));
      marker.on("mouseout", scheduleRestore);
    }

    const el = marker.getElement();
    if (el) magnet(el, el.querySelector(".pin-inner"), 0.35);

    // Karte hovern hebt den passenden Pin hervor
    card.addEventListener("pointerenter", () => {
      const pin = marker.getElement();
      if (pin) pin.classList.add("is-hot");
    });
    card.addEventListener("pointerleave", () => {
      const pin = marker.getElement();
      if (pin) pin.classList.remove("is-hot");
    });
    return { card, marker };
  });

  let mapReady = false;
  let lastVisibleKey = "";

  // Pins, die sich ueberlappen, fallen zu einem Cluster mit Zahl zusammen
  const clusterLayer = L.layerGroup().addTo(map);
  const CLUSTER_PX = 56;
  const setClustered = (m, on) => {
    const el = m.marker.getElement();
    if (el) el.classList.toggle("is-clustered", on);
    const tip = m.marker.getTooltip() && m.marker.getTooltip().getElement();
    if (tip) tip.classList.toggle("is-clustered", on);
  };
  const recluster = () => {
    clusterLayer.clearLayers();
    markers.forEach((m) => setClustered(m, false));
    const visible = markers.filter((m) => !m.card.hidden);
    const used = new Set();
    visible.forEach((m) => {
      if (used.has(m)) return;
      const origin = map.latLngToContainerPoint(m.marker.getLatLng());
      const group = [m];
      used.add(m);
      visible.forEach((o) => {
        if (used.has(o)) return;
        if (origin.distanceTo(map.latLngToContainerPoint(o.marker.getLatLng())) < CLUSTER_PX) {
          group.push(o);
          used.add(o);
        }
      });
      if (group.length < 2) return;
      group.forEach((g) => setClustered(g, true));
      const points = group.map((g) => g.marker.getLatLng());
      const names = group.map((g) => g.card.dataset.city).join(", ");
      const cluster = L.marker(L.latLngBounds(points).getCenter(), {
        title: `${group.length} Stadien: ${names}`,
        alt: `${group.length} Stadien: ${names}. Zum Hineinzoomen aktivieren`,
        keyboard: true,
        icon: L.divIcon({
          className: "cluster",
          html: `<span class="cluster-inner"><b>${group.length}</b></span>`,
          iconSize: [48, 48],
          iconAnchor: [24, 24],
        }),
      }).addTo(clusterLayer);
      cluster.bindTooltip(names, {
        permanent: true, direction: "bottom", offset: [0, 12], className: "city-label cluster-label", interactive: false,
      });
      cluster.on("click", () => {
        hidePreview();
        map.flyToBounds(L.latLngBounds(points), { padding: [90, 90], maxZoom: 13, duration: reduceMotion ? 0 : 1.2 });
      });
    });
  };
  syncMapFilter = () => {
    markers.forEach(({ card, marker }) => {
      const el = marker.getElement();
      if (el) el.classList.toggle("is-dim", card.hidden);
      const tip = marker.getTooltip() && marker.getTooltip().getElement();
      if (tip) tip.classList.toggle("is-dim", card.hidden);
    });
    if (shown && shown.hidden) hidePreview();

    // Ausschnitt auf die gefilterten Pins zuschneiden (nur bei echter Aenderung)
    const visible = markers.filter(({ card }) => !card.hidden);
    const key = visible.map(({ card }) => card.id).join("|");
    if (mapReady && key !== lastVisibleKey && visible.length) {
      const pts = L.latLngBounds(visible.map(({ marker }) => marker.getLatLng()));
      flyToVisible(pts, visible.length === 1);
    }
    lastVisibleKey = key;
    if (mapReady) recluster();
  };
  syncMapFilter();

  // Ausschnitt so waehlen, dass Pins nicht unter den HUD-Panels landen
  const bounds = L.latLngBounds(markers.map(({ marker }) => marker.getLatLng()));
  const fit = () => {
    const wide = mapEl.clientWidth >= 1100;
    map.invalidateSize();
    map.fitBounds(bounds, {
      paddingTopLeft: [wide ? 90 : 30, 100],
      paddingBottomRight: [wide ? 400 : 30, wide ? 220 : 330],
      maxZoom: 7,
      animate: false,
    });
  };
  fit();

  const flyToVisible = (pts, single) => {
    const wide = mapEl.clientWidth >= 1100;
    const opts = {
      paddingTopLeft: [wide ? 90 : 30, 100],
      paddingBottomRight: [wide ? 400 : 30, wide ? 220 : 330],
      maxZoom: single ? 9 : 7,
      duration: reduceMotion ? 0 : 1.4,
      easeLinearity: 0.15,
    };
    if (reduceMotion) map.fitBounds(pts, { ...opts, animate: false });
    else map.flyToBounds(pts, opts);
  };
  mapReady = true;
  recluster();
  map.on("zoomend", recluster);

  /* ---- Filter-Icon auf der Karte ---- */
  const filterWrap = document.getElementById("map-filter");
  const filterBtn = document.getElementById("map-filter-btn");
  const filterPanel = document.getElementById("map-filter-panel");
  if (filterWrap && filterBtn && filterPanel) {
    const setPanel = (open) => {
      filterWrap.classList.toggle("is-open", open);
      filterBtn.setAttribute("aria-expanded", String(open));
      filterPanel.inert = !open;
    };
    filterBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      setPanel(!filterWrap.classList.contains("is-open"));
    });
    document.addEventListener("click", (event) => {
      if (!filterWrap.contains(event.target)) setPanel(false);
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") setPanel(false);
    });
    // Punkt am Icon zeigt aktiven Filter
    const syncDot = () => filterWrap.classList.toggle("is-filtered", activeFilter !== "all");
    filterPanel.addEventListener("click", () => window.setTimeout(syncDot, 0));
    document.querySelectorAll(".filter-selection .filter-chip").forEach((chip) =>
      chip.addEventListener("click", () => window.setTimeout(syncDot, 0)));
  }

  // Zurueck-Button (bfcache): Zustand der Karte zuruecksetzen
  window.addEventListener("pageshow", (event) => {
    if (!event.persisted) return;
    leaving = false;
    hero.classList.remove("is-flying");
    document.body.classList.remove("is-leaving-page");
    fit();
  });

  let touched = false;
  ["pointerdown", "wheel"].forEach((type) => mapEl.addEventListener(type, () => { touched = true; }, { passive: true }));
  let resizeTimer = 0;
  window.addEventListener("resize", () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => (touched ? map.invalidateSize() : fit()), 200);
  });
});
