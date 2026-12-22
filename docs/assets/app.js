/* ==========================================================================
   M3UI website — interactions
   Palette / motion tokens mirror the Hyprland desktop:
   emphasized decelerate 0.05, 0.7, 0.1, 1 · emphasized 0.2, 0, 0, 1
   ========================================================================== */
(() => {
  "use strict";

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pad2 = (value) => String(value).padStart(2, "0");

  const icon = (name, extraClass = "") =>
    `<svg class="icon${extraClass ? ` ${extraClass}` : ""}" aria-hidden="true"><use href="#i-${name}"></use></svg>`;

  const escapeHTML = (value) =>
    String(value).replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[char]));

  /* ========================================================================
     NAVIGATION + SCROLL SPY
     ======================================================================== */

  const nav = $("#nav");
  const navToggle = $("#nav-toggle");
  const mobileMenu = $("#mobile-menu");

  function setMenu(open) {
    if (!nav || !navToggle) return;
    nav.classList.toggle("menu-open", open);
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    const use = $("use", navToggle);
    if (use) use.setAttribute("href", open ? "#i-close" : "#i-menu");
  }

  navToggle?.addEventListener("click", () => setMenu(!nav.classList.contains("menu-open")));
  $$("#mobile-menu a").forEach((link) => link.addEventListener("click", () => setMenu(false)));
  document.addEventListener("click", (event) => {
    if (nav?.classList.contains("menu-open") && !nav.contains(event.target)) setMenu(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nav?.classList.contains("menu-open")) {
      setMenu(false);
      navToggle?.focus();
    }
  });
  window.addEventListener("resize", () => {
    if (window.innerWidth > 980) setMenu(false);
  });

  let scrollTicking = false;
  function updateOnScroll() {
    if (nav) nav.classList.toggle("scrolled", window.scrollY > 14);
    scrollTicking = false;
  }
  window.addEventListener("scroll", () => {
    if (!scrollTicking) {
      scrollTicking = true;
      window.requestAnimationFrame(updateOnScroll);
    }
  }, { passive: true });
  updateOnScroll();

  /* ========================================================================
     REVEAL ON SCROLL
     ======================================================================== */

  const revealItems = $$(".reveal");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach((item) => item.classList.add("in"));
  } else {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("in");
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -5% 0px" });
    revealItems.forEach((item) => revealObserver.observe(item));
  }

  /* ========================================================================
     HERO SLIDESHOW
     ======================================================================== */

  const heroSlides = $$(".hero-slide");
  const heroTabs = $$(".hero-tab");
  const heroVisual = $(".hero-visual");
  let heroIndex = 0;
  let heroTimer = null;

  function setHeroSlide(index) {
    if (!heroSlides.length) return;
    heroIndex = (index + heroSlides.length) % heroSlides.length;
    heroSlides.forEach((slide, i) => {
      const active = i === heroIndex;
      slide.classList.toggle("active", active);
      slide.setAttribute("aria-hidden", String(!active));
    });
    heroTabs.forEach((tab, i) => {
      const active = i === heroIndex;
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
    });
  }

  function stopHeroAuto() {
    if (heroTimer) window.clearInterval(heroTimer);
    heroTimer = null;
  }

  function startHeroAuto() {
    stopHeroAuto();
    if (reduceMotion || heroSlides.length < 2 || document.hidden) return;
    heroTimer = window.setInterval(() => setHeroSlide(heroIndex + 1), 5600);
  }

  heroTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      setHeroSlide(Number(tab.dataset.target) || 0);
      startHeroAuto();
    });
    tab.addEventListener("keydown", (event) => {
      if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      let next = heroIndex;
      if (event.key === "ArrowRight") next = heroIndex + 1;
      if (event.key === "ArrowLeft") next = heroIndex - 1;
      if (event.key === "Home") next = 0;
      if (event.key === "End") next = heroSlides.length - 1;
      setHeroSlide(next);
      heroTabs[heroIndex]?.focus();
      startHeroAuto();
    });
  });
  heroVisual?.addEventListener("pointerenter", stopHeroAuto);
  heroVisual?.addEventListener("pointerleave", startHeroAuto);
  heroVisual?.addEventListener("focusin", stopHeroAuto);
  heroVisual?.addEventListener("focusout", startHeroAuto);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopHeroAuto();
    else startHeroAuto();
  });
  setHeroSlide(0);
  startHeroAuto();

  /* ========================================================================
     MOTION LAB — graphs + replayable runners
     ======================================================================== */

  const GRAPH = { x0: 8, x1: 112, y0: 8, y1: 82 };

  function cubicBezierPoint(x1, y1, x2, y2, t) {
    const u = 1 - t;
    const x = 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t;
    const y = 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t;
    return [x, y];
  }

  function simulateSpring(stiffness, damping, mass, duration = 1.08, step = 0.002) {
    let x = 0;
    let velocity = 0;
    let time = 0;
    const samples = [[0, 0]];
    while (time < duration) {
      const accel = (-stiffness * (x - 1) - damping * velocity) / mass;
      velocity += accel * step;
      x += velocity * step;
      time += step;
      samples.push([time, x]);
    }
    return samples;
  }

  function graphY(value, maxValue) {
    return GRAPH.y1 - (value / maxValue) * (GRAPH.y1 - GRAPH.y0);
  }

  function renderMotionGraph(card, index) {
    const svg = $(".mc-graph", card);
    if (!svg) return null;

    const kind = card.dataset.kind || "bezier";
    let points = [];
    let runnerKeyframes = [];
    let yMax = 1;

    if (kind === "spring") {
      const stiffness = Number(card.dataset.stiffness) || 320;
      const damping = Number(card.dataset.damping) || 28;
      const mass = Number(card.dataset.mass) || 1;
      const duration = 1.08;
      const raw = simulateSpring(stiffness, damping, mass, duration);
      const peak = Math.max(1, ...raw.map((sample) => sample[1]));
      yMax = peak * 1.08;
      points = raw.map(([time, value]) => [time / duration, value]);
      runnerKeyframes = raw
        .map(([time, value]) => ({
          offset: Math.min(1, time / duration),
          transform: value,
        }));
      card._motion = { kind, runnerKeyframes, duration: 1050 };
    } else {
      const ease = (card.dataset.ease || "0.2, 0.0, 0.0, 1").split(",").map(Number);
      const [x1, y1, x2, y2] = ease;
      for (let i = 0; i <= 40; i += 1) points.push(cubicBezierPoint(x1, y1, x2, y2, i / 40));
      card._motion = {
        kind,
        easing: `cubic-bezier(${ease.join(", ")})`,
        duration: Number(card.dataset.duration) || 460,
      };
    }

    const mapped = points.map(([px, py]) => [
      GRAPH.x0 + px * (GRAPH.x1 - GRAPH.x0),
      graphY(py, yMax),
    ]);
    const line = mapped
      .map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(2)} ${y.toFixed(2)}`)
      .join(" ");
    const area = `${line} L${GRAPH.x1} ${GRAPH.y1} L${GRAPH.x0} ${GRAPH.y1} Z`;
    const grid = [];
    for (let i = 1; i <= 3; i += 1) {
      const gx = GRAPH.x0 + ((GRAPH.x1 - GRAPH.x0) * i) / 4;
      const gy = GRAPH.y0 + ((GRAPH.y1 - GRAPH.y0) * i) / 4;
      grid.push(`<line class="grid-line" x1="${gx.toFixed(1)}" y1="${GRAPH.y0}" x2="${gx.toFixed(1)}" y2="${GRAPH.y1}"/>`);
      grid.push(`<line class="grid-line" x1="${GRAPH.x0}" y1="${gy.toFixed(1)}" x2="${GRAPH.x1}" y2="${gy.toFixed(1)}"/>`);
    }
    const last = mapped[mapped.length - 1];
    svg.innerHTML = `
      <defs>
        <linearGradient id="mcGrad-${index}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#cdbdff" stop-opacity="0.5"/>
          <stop offset="1" stop-color="#cdbdff" stop-opacity="0"/>
        </linearGradient>
      </defs>
      ${grid.join("")}
      <path class="curve-area" d="${area}" style="fill:url(#mcGrad-${index})"/>
      <path class="curve-glow" d="${line}"/>
      <path class="curve-line" d="${line}" style="stroke-dasharray:260;stroke-dashoffset:0"/>
      <circle class="curve-dot" cx="${last[0].toFixed(2)}" cy="${last[1].toFixed(2)}" r="2.6"/>
    `;
    return card._motion;
  }

  function getRunnerDistance(track, runner) {
    return Math.max(0, track.clientWidth - runner.offsetWidth - 16);
  }

  function playMotionCard(card) {
    const motion = card._motion;
    if (!motion) return;

    const track = $(".mc-track", card);
    const runner = $(".mc-runner", card);
    if (!track || !runner) return;
    const distance = getRunnerDistance(track, runner);

    if (card._runnerAnim) card._runnerAnim.cancel();

    if (reduceMotion) {
      runner.style.transform = `translateX(${distance}px)`;
      runner.style.opacity = "1";
      return;
    }

    card.classList.remove("playing");
    void card.offsetWidth;
    card.classList.add("playing");
    window.clearTimeout(card._playingTimeout);
    card._playingTimeout = window.setTimeout(() => card.classList.remove("playing"), 900);

    if (motion.kind === "spring") {
      const keyframes = motion.runnerKeyframes.map((frame) => ({
        offset: frame.offset,
        opacity: Math.min(1, 0.35 + frame.transform * 0.85),
        transform: `translateX(${Math.max(0, frame.transform * distance)}px) scale(${0.82 + 0.18 * Math.min(1.1, Math.max(0, frame.transform))})`,
      }));
      card._runnerAnim = runner.animate(keyframes, {
        duration: motion.duration,
        easing: "linear",
        fill: "both",
      });
    } else {
      card._runnerAnim = runner.animate([
        { transform: "translateX(0) scale(0.72)", opacity: 0.35 },
        { transform: `translateX(${distance}px) scale(1)`, opacity: 1 },
      ], {
        duration: motion.duration,
        easing: motion.easing,
        fill: "both",
      });
    }
  }

  const motionCards = $$(".motion-card");
  motionCards.forEach((card, index) => {
    renderMotionGraph(card, index);
    card.addEventListener("click", () => playMotionCard(card));
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        playMotionCard(card);
      }
    });
  });

  if (motionCards.length) {
    if (reduceMotion) {
      window.requestAnimationFrame(() => motionCards.forEach((card) => playMotionCard(card)));
    } else if ("IntersectionObserver" in window) {
      const motionObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          playMotionCard(entry.target);
          motionObserver.unobserve(entry.target);
        });
      }, { threshold: 0.35 });
      motionCards.forEach((card) => motionObserver.observe(card));
    } else {
      motionCards.forEach((card) => playMotionCard(card));
    }
  }

  let motionResizeTimer = null;
  window.addEventListener("resize", () => {
    window.clearTimeout(motionResizeTimer);
    motionResizeTimer = window.setTimeout(() => {
      motionCards.forEach((card) => {
        const track = $(".mc-track", card);
        const runner = $(".mc-runner", card);
        if (!track || !runner || card._runnerAnim?.playState === "running") return;
        const distance = getRunnerDistance(track, runner);
        runner.style.transform = `translateX(${distance}px)`;
      });
    }, 160);
  });

  /* ========================================================================
     DYNAMIC ISLAND DEMO
     ======================================================================== */

  const LYRICS = {"man":[[9.65,"Going back to the corner where I first saw you"],[14.27,"Gonna camp in my sleeping bag, I'm not gonna move"],[19.03,"Got some words on cardboard, got your picture in my hand"],[23.91,"Saying, \"If you see this girl, can you tell her where I am?\""],[28.51,"Some try to hand me money, they don't understand"],[33.14,"I'm not broke, I'm just a broken-hearted man"],[38.17,"I know it makes no sense, what else can I do?"],[43.42,"And how can I move on when I'm still in love with you?"],[47.52,"'Cause if one day you wake up, and find that you're missing me"],[52.53,"And your heart starts to wonder where on this Earth I could be"],[57.31,"Thinking maybe you'll come back here to the place that we'd meet"],[62.37,"And you'll see me waiting for you, on the corner of the street"],[66.62,"So I'm not moving"],[71.13,"I'm not moving"],[77.97,""],[87.13,"Policeman says, \"Son, you can't stay here\""],[90.98,"I say, \"There's someone I'm waiting for"],[93.65,"If it's a day, a month, a year\""],[95.99,"Gotta stand my ground, even if it rains or snows"],[101.14,"If she changes her mind, this is the first place she will go"],[105.29,"'Cause if one day you wake up, and find that you're missing me"],[110.07,"And your heart starts to wonder where on this Earth I could be"],[114.78,"Thinking maybe you'll come back here to the place that we'd meet"],[119.78,"And you'll see me waiting for you, on the corner of the street"],[124.2,"So I'm not moving"],[128.53,"I'm not moving"],[133.27,"I'm not moving"],[138.16,"I'm not moving"],[144.66,"People talk about the guy who's waiting on a girl, oh"],[154.51,"There are no holes in his shoes, but a big hole in his world, mmm"],[163.24,"Maybe I'll get famous as the man who can't be moved"],[168.12,"And maybe you won't mean to, but you'll see me on the news"],[172.37,"And you'll come running to the corner"],[176.11,"'Cause you know it's just for you"],[179.65,"I'm the man who can't be moved"],[184.18,"I'm the man who can't be moved"],[186.83,"'Cause if one day you wake up, and find that you're missing me (find you're missing me)"],[191.69,"And your heart starts to wonder where on this Earth I could be (oh, this Earth I could be)"],[196.55,"Thinking maybe you'll come back here to the place that we'd meet (to the place that we'd meet)"],[201.26,"And you'll see me waiting for you, on the corner of the street (on the street)"],[205.81,"So I'm not moving"],[206.68,"'Cause if one day you wake up, and find that you're missing me"],[210.57,"And your heart starts to wonder where on this Earth I could be"],[215.39,"Thinking maybe you'll come back here to the place that we'd meet"],[220.31,"And you'll see me waiting for you, on the corner of the street"],[225.6,"Going back to the corner"],[227.82,"Where I first saw you"],[230.29,"Gonna camp in my sleeping bag"],[233.76,"I'm not gonna move"],[234.32,""]],"breakeven":[[25.84,"I'm still alive but I'm barely breathing"],[30.56,"Just prayed to a God that I don't believe in"],[35.91,"'Cause I got time while she got freedom"],[40.86,"'Cause when a heart breaks, no, it don't breakeven"],[46.28,"Her best days will be some of my worst"],[51.26,"She finally met a man that's gonna put her first"],[56.15,"While I'm wide awake she's no trouble sleeping"],[61.53,"'Cause when a heart breaks no it don't breakeven"],[64.95,"Even, no"],[67.2,"What am I supposed to do"],[68.89,"When the best part of me was always you?"],[71.84,"And what am I supposed to say"],[74.09,"When I'm all choked up and you're OK?"],[77.83,"I'm falling to pieces, yeah"],[82.88,"I'm falling to pieces"],[87.46,""],[92.01,"They say bad things happen for a reason"],[97.16,"But no wise words gonna stop the bleeding"],[102.15,"'Cause she's moved on while I'm still grieving"],[107.36,"And when a heart breaks no it don't breakeven"],[110.92,"Even, no"],[113.05,"And what am I gonna do"],[114.73,"When the best part of me was always you?"],[117.62,"And what am I supposed to say"],[119.84,"When I'm all choked up and you're OK?"],[123.5,"I'm falling to pieces, yeah"],[128.7,"I'm falling to pieces, yeah"],[133.92,"I'm falling to pieces"],[135.63,"(Ones still in love while the other one's leaving)"],[139.03,"I'm falling to pieces"],[140.69,"('Cause when a heart breaks, no, it don't breakeven)"],[144.08,""],[152.79,"Oh, you got his heart and my heart and none of the pain"],[156.07,"You took your suitcase, I took the blame"],[159.26,"Now I'm tryna make sense of what little remains, ohh"],[163.2,"'Cause you left me with no love, with no love to my name"],[168.93,"I'm still alive but I'm barely breathing"],[173.74,"Just prayed to a God that I don't believe in"],[178.86,"'Cause I got time while she got freedom"],[183.99,"'Cause when a heart breaks, no, it don't break"],[186.68,"No, it don't break"],[187.7,"No, it don't breakeven, no"],[190.09,"What am I gonna do"],[191.47,"When the best part of me was always you?"],[194.24,"And what am I supposed to say"],[196.6,"When I'm all choked up and you're OK?"],[198.69,"(Oh glad you're okay now)"],[200.53,"I'm falling to pieces, yeah"],[205.5,"I'm falling to pieces, yeah"],[206.97,"(Oh I'm fallin', fallin')"],[210.69,"I'm falling to pieces"],[212.27,"(Ones still in love while the other one's leaving)"],[215.89,"I'm falling to pieces"],[217.34,"('Cause when a heart breaks, no, it don't breakeven)"],[221.09,""],[228.8,"Oh, it don't breakeven, no"],[233.51,"Oh, it don't breakeven, no"],[238.89,"Oh, it don't breakeven, no"],[241.82,""]]};

  const ISLAND_TRACKS = [
    {
      title: "The Man Who Can't Be Moved",
      artist: "The Script",
      cover: "assets/img/cover.webp",
      duration: 241,
      start: 199,
      lyrics: LYRICS.man.filter((line) => line[1].trim()),
    },
    {
      title: "Breakeven",
      artist: "The Script",
      cover: "assets/img/cover-breakeven.webp",
      duration: 242,
      start: 67.6,
      lyrics: LYRICS.breakeven.filter((line) => line[1].trim()),
    },
  ];

  const islandEl = $("#demo-island");
  const islandStage = $("#island-stage");
  const isClockEl = $("#is-clock");
  const isIdleClockEl = $("#is-idle-clock");
  const isIdleDateEl = $("#is-idle-date");
  const isCurEl = $("#is-cur");
  const isDurEl = $("#is-dur");
  const isBarFill = $("#is-bar-fill");
  const isBarKnob = $("#is-bar-knob");
  const isPrevEl = $("#is-prev");
  const isCurrentEl = $("#is-current");
  const isNextEl = $("#is-next");
  const isArtSm = $("#is-art-sm");
  const isArtLg = $("#is-art-lg");
  const isTitleEl = $("#is-title");
  const isArtistEl = $("#is-artist");
  const isLabelEl = $("#is-label");
  const isPlayBtn = $("#is-play-btn");
  const isCompactLyric = $("#is-compact-lyric");
  const islandPlayBtn = $("#island-play");
  const islandPlayLabel = $("#island-play-label");

  const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  let lastClockKey = "";

  function formatIslandDate(date = new Date()) {
    return `${WEEKDAYS[date.getDay()]}, ${date.getDate()} ${MONTHS[date.getMonth()]}`;
  }

  function formatIslandClock(date = new Date()) {
    return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
  }

  function updateClock(force = false) {
    const now = new Date();
    const key = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}-${now.getHours()}-${now.getMinutes()}`;
    if (!force && key === lastClockKey) return;
    lastClockKey = key;
    const clock = formatIslandClock(now);
    const date = formatIslandDate(now);
    if (isClockEl) isClockEl.textContent = clock;
    if (isIdleClockEl) isIdleClockEl.textContent = clock;
    if (isIdleDateEl) isIdleDateEl.textContent = date;
    const qsDate = $("#qs-date");
    if (qsDate) qsDate.textContent = date;
  }

  function formatIslandTime(seconds) {
    const safe = Math.max(0, Math.floor(seconds));
    return `${Math.floor(safe / 60)}:${pad2(safe % 60)}`;
  }

  const island = {
    mode: "music",
    expanded: false,
    playing: true,
    hovered: false,
    track: 0,
    time: ISLAND_TRACKS[0].start,
    lastTick: performance.now(),
    lyricKey: "",
  };
  let islandCollapseTimer = null;

  function updateIslandLyrics(force = false) {
    const lines = ISLAND_TRACKS[island.track].lyrics;
    let index = -1;
    for (let i = 0; i < lines.length; i += 1) {
      if (lines[i][0] <= island.time) index = i;
      else break;
    }
    const current = index < 0 ? 0 : index;
    const previous = index > 0 ? index - 1 : -1;
    const next = index < 0 ? 1 : index + 1 < lines.length ? index + 1 : -1;
    const key = `${island.track}:${current}:${previous}:${next}`;
    if (!force && key === island.lyricKey) return;
    island.lyricKey = key;
    if (isPrevEl) isPrevEl.textContent = previous >= 0 ? lines[previous][1] : "";
    if (isCurrentEl) isCurrentEl.textContent = lines[current] ? lines[current][1] : "";
    if (isNextEl) isNextEl.textContent = next >= 0 && lines[next] ? lines[next][1] : "";
    if (isCompactLyric) isCompactLyric.textContent = lines[current] ? lines[current][1] : "";
  }

  function updateIslandProgress() {
    const track = ISLAND_TRACKS[island.track];
    const time = Math.min(Math.max(0, island.time), track.duration);
    const percent = track.duration > 0 ? (time / track.duration) * 100 : 0;
    if (isCurEl) isCurEl.textContent = formatIslandTime(time);
    if (isDurEl) isDurEl.textContent = formatIslandTime(track.duration);
    if (isBarFill) isBarFill.style.width = `${percent.toFixed(2)}%`;
    if (isBarKnob) isBarKnob.style.left = `${percent.toFixed(2)}%`;
    updateIslandLyrics();
  }

  function renderIslandTrack() {
    const track = ISLAND_TRACKS[island.track];
    if (isArtSm) {
      isArtSm.src = track.cover;
      isArtSm.alt = "";
    }
    if (isArtLg) {
      isArtLg.src = track.cover;
      isArtLg.alt = `${track.artist} album art`;
    }
    if (isTitleEl) isTitleEl.textContent = track.title;
    if (isArtistEl) isArtistEl.textContent = track.artist;
    if (isLabelEl) isLabelEl.textContent = island.playing ? "NOW PLAYING" : "PAUSED";
    if (isPlayBtn) {
      const use = $("use", isPlayBtn);
      if (use) use.setAttribute("href", island.playing ? "#i-pause" : "#i-play");
      isPlayBtn.setAttribute("aria-label", island.playing ? "Pause demo track" : "Play demo track");
    }
    if (islandPlayBtn) {
      const use = $("use", islandPlayBtn);
      if (use) use.setAttribute("href", island.playing ? "#i-pause" : "#i-play");
      const clockMode = island.mode === "clock";
      islandPlayBtn.disabled = clockMode;
      if (islandPlayLabel) {
        islandPlayLabel.textContent = clockMode ? "Clock mode" : island.playing ? "Pause" : "Play";
      }
      islandPlayBtn.setAttribute("aria-label", clockMode ? "No track in clock mode" : island.playing ? "Pause demo track" : "Play demo track");
    }
    const pausedInMusic = island.mode === "music" && !island.playing;
    islandEl?.classList.toggle("paused", pausedInMusic);
    islandStage?.classList.toggle("is-paused", pausedInMusic);
    if (isDurEl) isDurEl.textContent = formatIslandTime(track.duration);
  }

  function canAutoCollapseIsland() {
    return !island.hovered;
  }

  function scheduleIslandCollapse(delay = 5000) {
    window.clearTimeout(islandCollapseTimer);
    islandCollapseTimer = window.setTimeout(() => {
      if (canAutoCollapseIsland()) setIslandExpanded(false);
      else scheduleIslandCollapse(1600);
    }, delay);
  }

  function setIslandExpanded(expanded) {
    if (!islandEl) return;
    island.expanded = expanded;
    islandEl.setAttribute("aria-expanded", String(expanded));
    window.clearTimeout(islandCollapseTimer);
    if (expanded && !island.hovered) scheduleIslandCollapse(5600);
  }

  function setIslandMode(mode) {
    if (!["music", "clock"].includes(mode) || !islandEl) return;
    island.mode = mode;
    islandEl.dataset.mode = mode;
    $$(".seg-btn").forEach((button) => {
      const active = button.dataset.islandMode === mode;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    if (mode === "music") {
      island.lastTick = performance.now();
      renderIslandTrack();
      updateIslandProgress();
    } else {
      updateClock(true);
      renderIslandTrack();
    }
  }

  function toggleIslandPlay() {
    if (island.mode !== "music") return;
    island.playing = !island.playing;
    island.lastTick = performance.now();
    renderIslandTrack();
    if (island.expanded && !island.hovered) scheduleIslandCollapse(5600);
  }

  function setIslandTrack(index) {
    const count = ISLAND_TRACKS.length;
    island.track = ((index % count) + count) % count;
    island.time = ISLAND_TRACKS[island.track].start;
    island.playing = true;
    island.lastTick = performance.now();
    island.lyricKey = "";
    renderIslandTrack();
    updateIslandProgress();
    if (island.expanded && !island.hovered) scheduleIslandCollapse(5600);
  }

  function tickIsland() {
    const now = performance.now();
    const delta = Math.min(0.6, Math.max(0, (now - island.lastTick) / 1000));
    island.lastTick = now;
    if (island.mode === "music" && island.playing) {
      const track = ISLAND_TRACKS[island.track];
      island.time += delta;
      if (island.time >= track.duration) {
        setIslandTrack(island.track + 1);
        return;
      }
      updateIslandProgress();
    }
    updateClock();
  }

  if (islandEl) {
    islandEl.addEventListener("pointerenter", (event) => {
      if (event.pointerType !== "mouse") return;
      island.hovered = true;
      window.clearTimeout(islandCollapseTimer);
      if (!island.expanded) setIslandExpanded(true);
    });
    islandEl.addEventListener("pointerleave", (event) => {
      if (event.pointerType !== "mouse") return;
      island.hovered = false;
      if (island.expanded) scheduleIslandCollapse(2200);
    });
    islandEl.addEventListener("focusin", () => {
      window.clearTimeout(islandCollapseTimer);
      if (!island.expanded) setIslandExpanded(true);
      else if (!island.hovered) scheduleIslandCollapse(5600);
    });
    islandEl.addEventListener("focusout", (event) => {
      if (event.relatedTarget && islandEl.contains(event.relatedTarget)) return;
      if (island.expanded && !island.hovered) scheduleIslandCollapse(2000);
    });
    islandEl.addEventListener("click", (event) => {
      if (event.target.closest("button, .is-bar")) return;
      if (!island.expanded) {
        setIslandExpanded(true);
      } else if (!island.hovered) {
        setIslandExpanded(false);
      }
    });
    islandEl.addEventListener("keydown", (event) => {
      if (event.target !== islandEl) return;
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        setIslandExpanded(!island.expanded);
      } else if (event.key === "Escape" && island.expanded) {
        setIslandExpanded(false);
      }
    });

    $$(".seg-btn").forEach((button) => {
      button.addEventListener("click", () => setIslandMode(button.dataset.islandMode));
    });
    isPlayBtn?.addEventListener("click", (event) => {
      event.stopPropagation();
      toggleIslandPlay();
      if (island.expanded && !island.hovered) scheduleIslandCollapse(5600);
    });
    islandPlayBtn?.addEventListener("click", toggleIslandPlay);
    $$("[data-ctrl]", islandEl).forEach((button) => {
      button.addEventListener("click", (event) => {
        event.stopPropagation();
        setIslandTrack(island.track + (button.dataset.ctrl === "next" ? 1 : -1));
      });
    });
    const progressBar = $(".is-bar", islandEl);
    progressBar?.addEventListener("click", (event) => {
      event.stopPropagation();
      if (island.mode !== "music") return;
      const rect = progressBar.getBoundingClientRect();
      const ratio = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
      island.time = ratio * ISLAND_TRACKS[island.track].duration;
      island.lastTick = performance.now();
      island.lyricKey = "";
      updateIslandProgress();
      if (island.expanded && !island.hovered) scheduleIslandCollapse(3600);
    });

    islandEl.setAttribute("aria-expanded", "false");
    setIslandMode("music");
    updateClock(true);
    renderIslandTrack();
    updateIslandProgress();
    island.lastTick = performance.now();
    window.setInterval(tickIsland, 200);
  } else {
    updateClock(true);
  }

  /* ========================================================================
     QUICK SETTINGS + RECORDER DEMO
     Mirrors local/bin/m3-quickpanel: seven sections, direct DND toggle,
     three recorder audio modes, floating bar and saved toast.
     ======================================================================== */

  const REC_MODES = [
    { key: "mute", title: "Mute", sub: "No audio", icon: "mic-off", barIcon: "mic-off" },
    { key: "system", title: "System sound", sub: "Desktop audio only", icon: "speaker", barIcon: "speaker" },
    { key: "both", title: "System sound + mic", sub: "Desktop audio and microphone", icon: "mic", barIcon: "mic" },
  ];

  const qsState = {
    section: "recorder",
    wifiOn: true,
    wifiNetwork: "kali",
    wifiNetworks: [
      { name: "kali", security: "WPA3" },
      { name: "M3-Guest", security: "Open" },
      { name: "Studio-5G", security: "WPA2" },
      { name: "AndroidAP", security: "WPA2" },
    ],
    btOn: true,
    btDevice: "WH-1000XM5",
    btDevices: [
      { name: "WH-1000XM5", type: "Headphones" },
      { name: "MX Master 3S", type: "Mouse" },
      { name: "Pixel Buds Pro", type: "Earbuds" },
    ],
    sound: 56,
    muted: false,
    display: 100,
    battery: 98,
    dnd: false,
    recMode: "system",
    recState: "idle",
    recBase: 0,
    recSegmentStart: null,
    recTimer: null,
    recTimeout: null,
    recToastTimer: null,
    lastSaved: "",
  };

  const qsStage = $("#qs-stage");
  const qsPanel = $("#qs-panel");
  const qsOpen = $("#qs-open");
  const qsClose = $("#qs-close");
  const qsScrim = $("#qs-scrim");
  const qsDetail = $("#qs-detail");
  const qsTiles = $$(".qs-tile");
  const recBar = $("#rec-bar");
  const recLabel = $("#rec-label");
  const recTime = $("#rec-time");
  const recModeIcon = $("#rec-mode-icon");
  const recPause = $("#rec-pause");
  const recPauseIcon = $("#rec-pause-icon");
  const recStop = $("#rec-stop");
  const qsToast = $("#qs-toast");
  const qsToastTitle = $("#qs-toast-title");
  const qsToastSub = $("#qs-toast-sub");

  const homeButton = () =>
    `<button class="qp-home-btn" type="button" data-action="home" aria-label="Back to quick settings home" title="Quick settings home">${icon("gear")}</button>`;

  const switchButton = (action, checked, label) =>
    `<button class="qs-switch" type="button" role="switch" aria-checked="${checked}" aria-label="${escapeHTML(label)}" data-action="${action}"></button>`;

  function detailHead(iconName, title, subtitle, right = "") {
    return `
      <div class="qp-detail-head">
        <span class="qp-section-icon">${icon(iconName)}</span>
        <div class="qp-detail-info">
          <span class="qp-section-title">${escapeHTML(title)}</span>
          <span class="qp-section-sub">${escapeHTML(subtitle)}</span>
        </div>
        ${right}
      </div>`;
  }

  function qsTile(key) {
    return qsTiles.find((tile) => tile.dataset.key === key);
  }

  function setUseHref(useEl, href) {
    if (useEl) useEl.setAttribute("href", href);
  }

  function syncTiles() {
    if (!qsStage) return;

    const wifiTile = qsTile("wifi");
    if (wifiTile) {
      wifiTile.classList.toggle("on", qsState.wifiOn);
      const use = $("use", wifiTile);
      setUseHref(use, qsState.wifiOn ? "#i-wifi" : "#i-wifi-off");
      const sub = $("#tile-wifi-sub");
      if (sub) sub.textContent = qsState.wifiOn ? qsState.wifiNetwork : "Off";
    }

    const btTile = qsTile("bluetooth");
    if (btTile) {
      btTile.classList.toggle("on", qsState.btOn);
      const sub = $("#tile-bluetooth-sub");
      if (sub) sub.textContent = qsState.btOn ? "On" : "Off";
    }

    const soundTile = qsTile("sound");
    if (soundTile) {
      soundTile.classList.remove("on");
      const sub = $("#tile-sound-sub");
      if (sub) sub.textContent = qsState.muted ? "Muted" : `${qsState.sound}%`;
    }

    const displayTile = qsTile("display");
    if (displayTile) {
      displayTile.classList.remove("on");
      const sub = $("#tile-display-sub");
      if (sub) sub.textContent = `${qsState.display}%`;
    }

    const batteryTile = qsTile("battery");
    if (batteryTile) {
      batteryTile.classList.remove("on");
      const sub = $("#tile-battery-sub");
      if (sub) sub.textContent = `${qsState.battery}% · Full`;
    }

    const dndTile = qsTile("dnd");
    if (dndTile) {
      dndTile.classList.toggle("on", qsState.dnd);
      const use = $("use", dndTile);
      setUseHref(use, "#i-bell");
      const sub = $("#tile-dnd-sub");
      if (sub) sub.textContent = qsState.dnd ? "On" : "Off";
      dndTile.setAttribute("aria-pressed", String(qsState.dnd));
    }

    const recTile = qsTile("recorder");
    if (recTile) {
      const state = qsState.recState;
      const live = ["starting", "recording", "paused"].includes(state);
      recTile.classList.toggle("rec-live", live);
      const use = $("use", recTile);
      setUseHref(use, "#i-record");
      const sub = $("#tile-rec-sub");
      const labels = { idle: "Idle", starting: "Starting…", recording: "Recording", paused: "Paused", saving: "Saving…" };
      if (sub) sub.textContent = labels[state] || "Idle";
    }

    qsTiles.forEach((tile) => {
      const key = tile.dataset.key;
      const selected = qsState.section === key;
      tile.classList.toggle("selected", selected);
      if (selected) tile.setAttribute("aria-current", "true");
      else tile.removeAttribute("aria-current");
    });
  }

  function recStatusLabel(state = qsState.recState) {
    return {
      idle: "Idle",
      starting: "Starting…",
      recording: "Recording",
      paused: "Paused",
      saving: "Saving…",
    }[state] || "Idle";
  }

  function recMessage(state = qsState.recState) {
    switch (state) {
      case "starting":
        return "Preparing GPU capture…";
      case "recording":
        return "Recording — pause or stop from the floating bar.";
      case "paused":
        return "Paused — resume or stop from the floating bar.";
      case "saving":
        return "Finalizing video…";
      default:
        return qsState.lastSaved
          ? "Saved to ~/Videos/Recordings"
          : "Choose an audio source, then start recording. Videos are saved to ~/Videos/Recordings.";
    }
  }

  function renderWifiDetail() {
    const subtitle = qsState.wifiOn ? `Connected · ${qsState.wifiNetwork}` : "Off";
    const rows = qsState.wifiNetworks.map((network) => {
      const selected = qsState.wifiOn && qsState.wifiNetwork === network.name;
      const sub = selected ? `Connected · ${network.security}` : `${network.security} · Saved`;
      return `
        <button class="qp-list-item${selected ? " selected" : ""}" type="button" data-action="wifi-select" data-value="${escapeHTML(network.name)}" ${qsState.wifiOn ? "" : "disabled"} aria-pressed="${selected}">
          <span class="qp-list-icon">${icon("wifi")}</span>
          <span class="qp-list-info">
            <span class="qp-list-title">${escapeHTML(network.name)}</span>
            <span class="qp-list-sub">${escapeHTML(sub)}</span>
          </span>
          ${selected ? icon("check", "qp-list-check") : ""}
        </button>`;
    }).join("");
    return `
      ${detailHead("wifi", "Wi-Fi", subtitle, switchButton("toggle-wifi", qsState.wifiOn, "Wi-Fi") + homeButton())}
      <div class="qp-list">${rows}</div>
      <p class="qp-note">Networks are queried with nmcli. Turning Wi-Fi off keeps the saved network for later.</p>`;
  }

  function renderBluetoothDetail() {
    const subtitle = qsState.btOn ? `On · ${qsState.btDevice}` : "Off";
    const rows = qsState.btDevices.map((device) => {
      const selected = qsState.btOn && qsState.btDevice === device.name;
      const sub = selected ? `${device.type} · Connected` : `${device.type} · Saved`;
      return `
        <button class="qp-list-item${selected ? " selected" : ""}" type="button" data-action="bt-select" data-value="${escapeHTML(device.name)}" ${qsState.btOn ? "" : "disabled"} aria-pressed="${selected}">
          <span class="qp-list-icon">${icon("bluetooth")}</span>
          <span class="qp-list-info">
            <span class="qp-list-title">${escapeHTML(device.name)}</span>
            <span class="qp-list-sub">${escapeHTML(sub)}</span>
          </span>
          ${selected ? icon("check", "qp-list-check") : ""}
        </button>`;
    }).join("");
    return `
      ${detailHead("bluetooth", "Bluetooth", subtitle, switchButton("toggle-bt", qsState.btOn, "Bluetooth") + homeButton())}
      <div class="qp-list">${rows}</div>
      <p class="qp-note">Bluetooth devices are managed with bluetoothctl; tap a saved device to connect.</p>`;
  }

  function renderSoundDetail() {
    const subtitle = qsState.muted ? "Muted · PipeWire" : `${qsState.sound}% · PipeWire`;
    return `
      ${detailHead("volume", "Sound", subtitle, homeButton())}
      <div class="qp-slider-head"><span>Output volume</span><span class="qp-slider-val">${qsState.sound}%</span></div>
      <div class="qp-slider-row">
        ${icon("volume")}
        <input class="qp-slider" type="range" min="0" max="100" step="1" value="${qsState.sound}" data-slider="sound" aria-label="Output volume">
      </div>
      <div class="qp-btn-row">
        <button class="qp-pill-btn" type="button" data-action="mute" aria-pressed="${qsState.muted}">${icon("speaker")} ${qsState.muted ? "Unmute" : "Mute"}</button>
      </div>
      <p class="qp-note">Output: Built-in Audio Analog Stereo. Volume and mute are applied through WirePlumber / wpctl.</p>`;
  }

  function renderDisplayDetail() {
    return `
      ${detailHead("sun", "Display", `${qsState.display}% · Built-in display`, homeButton())}
      <div class="qp-slider-head"><span>Brightness</span><span class="qp-slider-val">${qsState.display}%</span></div>
      <div class="qp-slider-row">
        ${icon("sun")}
        <input class="qp-slider" type="range" min="10" max="100" step="1" value="${qsState.display}" data-slider="display" aria-label="Display brightness">
      </div>
      <p class="qp-note">Panel backlight is controlled with brightnessctl. The demo range starts at 10% to keep the preview readable.</p>`;
  }

  function renderBatteryDetail() {
    return `
      ${detailHead("battery", "Battery", `${qsState.battery}% · Full`, homeButton())}
      <div class="qp-battery-card">
        <span class="qp-battery-ico">${icon("battery")}</span>
        <div class="qp-battery-main">
          <div class="qp-battery-pct">${qsState.battery}%</div>
          <div class="qp-battery-state">Full · plugged in</div>
        </div>
      </div>
      <div class="qp-battery-bar"><div class="qp-battery-fill" style="width:${qsState.battery}%"></div></div>
      <div class="qp-kv"><span>Power profile</span><strong>Balanced</strong></div>
      <div class="qp-kv"><span>Power source</span><strong>AC adapter</strong></div>
      <div class="qp-kv"><span>Battery health</span><strong>98% · 52.1 Wh</strong></div>
      <p class="qp-note">Charge, status and health are read from sysfs through the quick panel daemon.</p>`;
  }

  function renderRecorderDetail() {
    const state = qsState.recState;
    const locked = state !== "idle";
    const actionLabels = {
      idle: "Start recording",
      starting: "Starting…",
      recording: "Stop recording",
      paused: "Stop recording",
      saving: "Saving…",
    };
    const actionLabel = actionLabels[state] || "Start recording";
    const actionBusy = state === "starting" || state === "saving";
    const actionStop = state === "recording" || state === "paused";
    const actionIcon = actionStop ? "stop" : actionBusy ? "refresh" : "record";

    const choices = REC_MODES.map((mode) => {
      const active = qsState.recMode === mode.key;
      return `
        <button class="qp-rec-choice${active ? " active" : ""}" type="button" data-action="rec-mode" data-mode="${mode.key}" aria-pressed="${active}" ${locked ? "disabled" : ""}>
          <span class="qp-rec-choice-icon">${icon(mode.icon)}</span>
          <span class="qp-rec-choice-text">
            <span class="qp-rec-choice-title">${escapeHTML(mode.title)}</span>
            <span class="qp-rec-choice-sub">${escapeHTML(mode.sub)}</span>
          </span>
          <span class="qp-rec-choice-mark">${icon("check")}</span>
        </button>`;
    }).join("");

    const message = recMessage();
    const note = qsState.lastSaved
      ? `<p class="qp-note">Last file: ~/Videos/Recordings/${escapeHTML(qsState.lastSaved)}</p>`
      : `<p class="qp-note">Captures are written to ~/Videos/Recordings with gpu-screen-recorder.</p>`;

    return `
      ${detailHead("record", "Screen Recorder", recStatusLabel(), homeButton())}
      <p class="qp-rec-audio-label">Audio source</p>
      <div class="qp-rec-choices">${choices}</div>
      <button class="qp-rec-action${actionStop ? " stop" : ""}" type="button" data-action="rec-toggle" ${actionBusy ? "disabled" : ""} aria-label="${actionLabel}">
        ${icon(actionIcon, actionBusy ? "qp-spin" : "")}<span>${actionLabel}</span>
      </button>
      <p class="qp-message" role="status">${escapeHTML(message)}</p>
      ${note}`;
  }

  function renderDetail() {
    if (!qsDetail) return;
    let html = "";
    switch (qsState.section) {
      case "home":
        html = `
          <div class="qp-home">
            <span class="qp-home-icon">${icon("gear")}</span>
            <p class="qp-home-title">Quick settings</p>
            <p class="qp-home-text">Tap a tile above to manage Wi-Fi, Bluetooth, sound, display brightness, battery or screen recording — no extra apps.</p>
          </div>`;
        break;
      case "wifi":
        html = renderWifiDetail();
        break;
      case "bluetooth":
        html = renderBluetoothDetail();
        break;
      case "sound":
        html = renderSoundDetail();
        break;
      case "display":
        html = renderDisplayDetail();
        break;
      case "battery":
        html = renderBatteryDetail();
        break;
      case "recorder":
      default:
        html = renderRecorderDetail();
        break;
    }
    qsDetail.innerHTML = html;
    $$(".qp-slider", qsDetail).forEach(setSliderFill);
  }

  function setSliderFill(slider) {
    const min = Number(slider.min) || 0;
    const max = Number(slider.max) || 100;
    const value = Number(slider.value);
    const percent = max > min ? ((value - min) / (max - min)) * 100 : 0;
    slider.style.setProperty("--fill", `${Math.min(100, Math.max(0, percent))}%`);
  }

  function formatElapsed(seconds) {
    const safe = Math.max(0, Math.floor(seconds));
    const hours = Math.floor(safe / 3600);
    const minutes = Math.floor((safe % 3600) / 60);
    const secs = safe % 60;
    return hours > 0 ? `${pad2(hours)}:${pad2(minutes)}:${pad2(secs)}` : `${pad2(minutes)}:${pad2(secs)}`;
  }

  function currentRecElapsed() {
    if (qsState.recState === "recording" && qsState.recSegmentStart != null) {
      return qsState.recBase + (performance.now() - qsState.recSegmentStart) / 1000;
    }
    return qsState.recBase;
  }

  function syncRecBar() {
    if (!recBar) return;
    const state = qsState.recState;
    const visible = state === "recording" || state === "paused";
    const paused = state === "paused";
    recBar.classList.toggle("show", visible);
    recBar.classList.toggle("paused", paused);
    recBar.setAttribute("aria-hidden", String(!visible));
    if (recLabel) recLabel.textContent = paused ? "PAUSED" : "REC";
    if (recTime) recTime.textContent = formatElapsed(currentRecElapsed());
    const mode = REC_MODES.find((item) => item.key === qsState.recMode) || REC_MODES[1];
    setUseHref(recModeIcon, `#i-${mode.barIcon}`);
    if (recPause) {
      setUseHref(recPauseIcon, paused ? "#i-play" : "#i-pause");
      recPause.setAttribute("aria-label", paused ? "Resume recording" : "Pause recording");
    }
  }

  function stopRecTimer() {
    if (qsState.recTimer) window.clearInterval(qsState.recTimer);
    qsState.recTimer = null;
  }

  function startRecTimer() {
    stopRecTimer();
    qsState.recTimer = window.setInterval(() => {
      if (recTime) recTime.textContent = formatElapsed(currentRecElapsed());
    }, 180);
  }

  function makeRecordingFilename() {
    const now = new Date();
    return `recording-${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}_${pad2(now.getHours())}-${pad2(now.getMinutes())}-${pad2(now.getSeconds())}.mp4`;
  }

  function showQsToast(title, subtitle) {
    if (!qsToast) return;
    if (qsToastTitle) qsToastTitle.textContent = title;
    if (qsToastSub) qsToastSub.textContent = subtitle;
    qsToast.classList.add("show");
    window.clearTimeout(qsState.recToastTimer);
    qsState.recToastTimer = window.setTimeout(() => qsToast.classList.remove("show"), 4200);
  }

  function startRecording() {
    if (qsState.recState !== "idle") return;
    window.clearTimeout(qsState.recTimeout);
    qsState.recState = "starting";
    qsState.recBase = 0;
    qsState.recSegmentStart = null;
    qsState.lastSaved = "";
    if (qsToast) qsToast.classList.remove("show");
    renderDetail();
    syncTiles();
    syncRecBar();
    qsState.recTimeout = window.setTimeout(() => {
      if (qsState.recState !== "starting") return;
      qsState.recState = "recording";
      qsState.recBase = 0;
      qsState.recSegmentStart = performance.now();
      startRecTimer();
      renderDetail();
      syncTiles();
      syncRecBar();
    }, 900);
  }

  function pauseRecording() {
    if (qsState.recState !== "recording") return;
    if (qsState.recSegmentStart != null) {
      qsState.recBase += (performance.now() - qsState.recSegmentStart) / 1000;
    }
    qsState.recSegmentStart = null;
    qsState.recState = "paused";
    stopRecTimer();
    renderDetail();
    syncTiles();
    syncRecBar();
  }

  function resumeRecording() {
    if (qsState.recState !== "paused") return;
    qsState.recState = "recording";
    qsState.recSegmentStart = performance.now();
    startRecTimer();
    renderDetail();
    syncTiles();
    syncRecBar();
  }

  function stopRecording() {
    if (!["recording", "paused"].includes(qsState.recState)) return;
    if (qsState.recState === "recording" && qsState.recSegmentStart != null) {
      qsState.recBase += (performance.now() - qsState.recSegmentStart) / 1000;
    }
    qsState.recSegmentStart = null;
    stopRecTimer();
    window.clearTimeout(qsState.recTimeout);
    qsState.recState = "saving";
    const filename = makeRecordingFilename();
    renderDetail();
    syncTiles();
    syncRecBar();
    qsState.recTimeout = window.setTimeout(() => {
      if (qsState.recState !== "saving") return;
      qsState.recState = "idle";
      qsState.recBase = 0;
      qsState.recSegmentStart = null;
      qsState.lastSaved = filename;
      renderDetail();
      syncTiles();
      syncRecBar();
      showQsToast("Recording saved", `~/Videos/Recordings/${filename}`);
    }, 900);
  }

  function setPanelOpen(open, moveFocus = true) {
    if (!qsPanel || !qsStage) return;
    qsPanel.classList.toggle("open", open);
    qsStage.classList.toggle("panel-open", open);
    if (qsOpen) qsOpen.tabIndex = open ? -1 : 0;
    if ("inert" in qsPanel) qsPanel.inert = !open;
    if (!moveFocus) return;
    if (open) window.setTimeout(() => qsClose?.focus({ preventScroll: true }), 60);
    else qsOpen?.focus({ preventScroll: true });
  }

  if (qsStage && qsPanel && qsDetail) {
    qsOpen?.addEventListener("click", () => setPanelOpen(true));
    qsClose?.addEventListener("click", () => setPanelOpen(false));
    qsScrim?.addEventListener("click", () => setPanelOpen(false));
    qsStage.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && qsPanel.classList.contains("open")) {
        event.stopPropagation();
        setPanelOpen(false);
      }
    });

    qsTiles.forEach((tile) => {
      tile.addEventListener("click", () => {
        const key = tile.dataset.key;
        if (key === "dnd") {
          qsState.dnd = !qsState.dnd;
          syncTiles();
          return;
        }
        qsState.section = key;
        renderDetail();
        syncTiles();
      });
    });

    qsDetail.addEventListener("click", (event) => {
      const target = event.target.closest("[data-action]");
      if (!target) return;
      const action = target.dataset.action;
      if (action === "home") {
        qsState.section = "home";
        renderDetail();
        syncTiles();
      } else if (action === "toggle-wifi") {
        qsState.wifiOn = !qsState.wifiOn;
        renderDetail();
        syncTiles();
      } else if (action === "wifi-select") {
        if (!qsState.wifiOn) return;
        qsState.wifiNetwork = target.dataset.value || qsState.wifiNetwork;
        renderDetail();
        syncTiles();
      } else if (action === "toggle-bt") {
        qsState.btOn = !qsState.btOn;
        renderDetail();
        syncTiles();
      } else if (action === "bt-select") {
        if (!qsState.btOn) return;
        qsState.btDevice = target.dataset.value || qsState.btDevice;
        renderDetail();
        syncTiles();
      } else if (action === "mute") {
        qsState.muted = !qsState.muted;
        renderDetail();
        syncTiles();
      } else if (action === "rec-mode") {
        if (qsState.recState !== "idle") return;
        qsState.recMode = target.dataset.mode || qsState.recMode;
        renderDetail();
        syncRecBar();
      } else if (action === "rec-toggle") {
        if (qsState.recState === "idle") startRecording();
        else if (qsState.recState === "recording" || qsState.recState === "paused") stopRecording();
      }
    });

    qsDetail.addEventListener("input", (event) => {
      const slider = event.target.closest("input[data-slider]");
      if (!slider) return;
      const key = slider.dataset.slider;
      const value = Number(slider.value);
      setSliderFill(slider);
      const valueEl = $(".qp-slider-val", qsDetail);
      const subEl = $(".qp-section-sub", qsDetail);
      if (key === "sound") {
        qsState.sound = value;
        if (valueEl) valueEl.textContent = `${value}%`;
        if (subEl) subEl.textContent = qsState.muted ? "Muted · PipeWire" : `${value}% · PipeWire`;
      } else if (key === "display") {
        qsState.display = value;
        if (valueEl) valueEl.textContent = `${value}%`;
        if (subEl) subEl.textContent = `${value}% · Built-in display`;
      }
      syncTiles();
    });

    recPause?.addEventListener("click", () => {
      if (qsState.recState === "recording") pauseRecording();
      else if (qsState.recState === "paused") resumeRecording();
    });
    recStop?.addEventListener("click", stopRecording);

    setPanelOpen(qsPanel.classList.contains("open"), false);
    renderDetail();
    syncTiles();
    syncRecBar();
  }

  /* ========================================================================
     GALLERY LIGHTBOX
     ======================================================================== */

  const lightbox = $("#lightbox");
  const lightboxImg = $("#lightbox-img");
  const lightboxCaption = $("#lightbox-caption");
  const lightboxClose = $("#lightbox-close");

  function openLightbox(item) {
    if (!lightbox || typeof lightbox.showModal !== "function") return;
    const img = $("img", item);
    const caption = item.dataset.caption || img?.alt || "";
    if (lightboxImg) {
      lightboxImg.src = item.dataset.full || img?.src || "";
      lightboxImg.alt = img?.alt || caption;
    }
    if (lightboxCaption) lightboxCaption.textContent = caption;
    if (!lightbox.open) lightbox.showModal();
    document.body.style.overflow = "hidden";
  }

  $$(".gallery-item").forEach((item) => {
    item.addEventListener("click", () => openLightbox(item));
  });
  lightboxClose?.addEventListener("click", () => lightbox?.close());
  lightbox?.addEventListener("click", (event) => {
    if (event.target === lightbox) lightbox.close();
  });
  lightbox?.addEventListener("close", () => {
    document.body.style.overflow = "";
  });

  /* ========================================================================
     COPY BUTTONS + SNACKBAR
     ======================================================================== */

  const snackbar = $("#snackbar");
  let snackbarTimer = null;

  function showSnackbar(message) {
    if (!snackbar) return;
    snackbar.textContent = message;
    snackbar.classList.add("show");
    window.clearTimeout(snackbarTimer);
    snackbarTimer = window.setTimeout(() => snackbar.classList.remove("show"), 2400);
  }

  async function copyToClipboard(text) {
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (error) {
        /* fall through to the legacy path */
      }
    }
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.top = "-1000px";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (error) {
      ok = false;
    }
    area.remove();
    return ok;
  }

  $$(".copy-btn").forEach((button) => {
    button.addEventListener("click", async () => {
      let text = button.dataset.copy || "";
      if (!text) {
        const card = button.closest(".code-card");
        text = $("pre", card)?.innerText.trim() || "";
      }
      if (!text) {
        text = $("code", button.closest(".cmd-row"))?.textContent.trim() || "";
      }
      if (!text) return;

      const ok = await copyToClipboard(text);
      const use = $("use", button);
      window.clearTimeout(button._copyTimer);
      if (ok) {
        button.classList.add("copied");
        setUseHref(use, "#i-check");
        showSnackbar("Copied to clipboard");
        button._copyTimer = window.setTimeout(() => {
          button.classList.remove("copied");
          setUseHref(use, "#i-copy");
        }, 1700);
      } else {
        showSnackbar("Copy failed — select the command and copy it manually");
      }
    });
  });

  /* ========================================================================
     SCROLL SPY — highlight the current nav section
     ======================================================================== */

  const spyLinks = $$(".nav-links a");
  const spySections = spyLinks
    .map((link) => $(link.getAttribute("href")))
    .filter(Boolean);

  if (spySections.length && "IntersectionObserver" in window) {
    const visibleSections = new Set();
    const spyObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) visibleSections.add(entry.target.id);
        else visibleSections.delete(entry.target.id);
      });
      const activeId = spySections.find((section) => visibleSections.has(section.id))?.id || "";
      spyLinks.forEach((link) => {
        link.classList.toggle("active", link.getAttribute("href") === `#${activeId}`);
      });
    }, { rootMargin: "-40% 0px -52% 0px", threshold: 0 });
    spySections.forEach((section) => spyObserver.observe(section));
  }

})();
