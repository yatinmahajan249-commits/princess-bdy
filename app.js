/* ==========================================================================
   PRINCESS (A.K.A. KADDU) — THE BIRTHDAY CUT
   Interactive Cinema Experience, Embedded Photo Gallery, Web Audio & Finale
   ========================================================================== */

(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const HERO_PHOTO = {
    id: "hero-portrait",
    src: "images/first-photo.jpg",
    tag: "First Photo",
    caption: "First Photo — cozy sweaters, sweet vibes, and my favorite sister ♥"
  };

  const SPOTLIGHT_PHOTO = {
    id: "spotlight-portrait",
    src: "images/childhood-kaddu.jpg",
    tag: "Little Kaddu",
    caption: "Where the Chaos officially began — tiny Kaddu, same big eyes ♥"
  };

  const MEMORY_FRAMES = [
    {
      id: "reel-1",
      src: "images/mirror-mischief.webp",
      tag: "Mirror Mischief",
      caption: "Two legends. One mirror. No filter."
    },
    {
      id: "reel-2",
      src: "images/princess-green.webp",
      tag: "Princess in Green",
      caption: "Main character energy, obviously ✨"
    },
    {
      id: "reel-3",
      src: "images/sunflower-smile.webp",
      tag: "Sunflower Smiles",
      caption: "Sunshine, with a little mischief 🌻"
    },
    {
      id: "reel-4",
      src: "images/video-call-chaos.webp",
      tag: "Beautiful Chaos",
      caption: "Even the video calls are an event 😂"
    }
  ];

  const COLLAGE_PHOTOS = [
    {
      id: "collage-1",
      src: "images/collage-winter-chibi.jpg",
      tag: "Better Together",
      tilt: "-3.2deg",
      caption: "Cozy sweaters, little us, and pure good vibes ♥"
    },
    {
      id: "collage-2",
      src: "images/collage-choke-laugh.jpg",
      tag: "Sibling Love",
      tilt: "2.8deg",
      caption: "99% teasing you, 100% laughing together 😂"
    },
    {
      id: "collage-3",
      src: "images/collage-pink-heart.jpg",
      tag: "Heart From Kaddu",
      tilt: "-2.2deg",
      caption: "Sending a heart straight to her brother 💖"
    },
    {
      id: "collage-4",
      src: "images/collage-tropical-chibi.jpg",
      tag: "Us + Mini Us",
      tilt: "3.4deg",
      caption: "Focus on the good — and enjoy every moment ✨"
    },
    {
      id: "collage-5",
      src: "images/collage-rooftop-lilac.jpg",
      tag: "Golden Hour",
      tilt: "-2.8deg",
      caption: "Rooftop breeze, lilac outfit, effortless grace 🌸"
    },
    {
      id: "collage-6",
      src: "images/collage-pink-pose.jpg",
      tag: "Princess Pose",
      tilt: "2.4deg",
      caption: "Acting all innocent right before the next roast 😌"
    },
    {
      id: "collage-7",
      src: "images/collage-cafe-whopper.jpg",
      tag: "Food & Chaos",
      tilt: "-1.8deg",
      caption: "Home of the Whopper, queen of my snacks 🍔"
    }
  ];

  const ALL_PHOTOS = [HERO_PHOTO, SPOTLIGHT_PHOTO, ...MEMORY_FRAMES, ...COLLAGE_PHOTOS];

  const VIBE_CHECKS = [
    { pct: "99%", label: "PURE CHAOS", text: "Diagnosis: Chaos levels are at critical mass. Your brother has hidden all snacks in self-defense." },
    { pct: "104%", label: "CERTIFIED KADDU", text: "Warning: High probability of starting a dramatic story with 'long story short' and talking for 40 minutes." },
    { pct: "110%", label: "PRINCESS ENERGY", text: "Forecast: Will say 'I'm ready' while still picking an outfit, then look effortlessly iconic anyway." },
    { pct: "100%", label: "BEST SISTER", text: "Hidden stat unlocked: Acts tough and chaotic, but shows up harder than anyone when it matters." },
    { pct: "∞%", label: "IRREPLACEABLE", text: "System overload: Too many brother-sister inside jokes to quantify. Proceed directly to cake." }
  ];

  const TICKET_MESSAGES = [
    "\"You're annoying 12% of the time, pure Chaos 88% of the time, and my favorite sister 100% of the time.\"",
    "\"Official Brother Ruling: Yes Kaddu, you were actually right about that one thing. Don't screenshot this.\"",
    "\"Admit One: Lifetime pass to call your brother at 1 AM for ridiculous stories or real emergencies.\"",
    "\"Distance check: Miles apart, yet half my life is spent teasing you on video calls — and honestly, those calls are my favorite part of the day, Princess.\"",
    "\"Director's Note: Nobody makes a boring Tuesday feel like a comedy special quite like you, Chaos.\"",
    "\"Redeemable for: Zero judgement on your next impulsive craving + one free hype-up speech from your brother.\""
  ];

  let vibeIndex = 0;
  let ticketIndex = 0;
  let lightboxIndex = 0;

  // =========================================================================
  // BACKGROUND MUSIC ENGINE (MP3 TRACK + HAPPY SYNTH FALLBACK)
  // =========================================================================
  const AudioEngine = (() => {
    const TRACK_SRC = "audio/dilruba-dilnasheen.mp3";
    const bgTrack = new Audio(TRACK_SRC);
    bgTrack.loop = true;
    bgTrack.preload = "auto";
    bgTrack.volume = 0.6;

    let ctx = null;
    let masterGain = null;
    let padOscillators = [];
    let isPlaying = false;
    let usingFallbackSynth = false;

    function ensureContext() {
      if (!ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        ctx = new AudioCtx();
        masterGain = ctx.createGain();
        masterGain.gain.value = 0.0001;
        masterGain.connect(ctx.destination);
      }
      if (ctx.state === "suspended") {
        ctx.resume();
      }
      return ctx;
    }

    function startHappyFallbackSynth() {
      const audio = ensureContext();
      if (!audio || padOscillators.length) return;
      usingFallbackSynth = true;

      // Bright, happy Gmaj9 birthday chord
      const freqs = [196.0, 246.94, 293.66, 369.99, 440.0];
      const filter = audio.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 820;
      filter.connect(masterGain);

      padOscillators = freqs.map((freq, idx) => {
        const osc = audio.createOscillator();
        const oscGain = audio.createGain();
        osc.type = idx % 2 === 0 ? "sine" : "triangle";
        osc.frequency.value = freq;
        osc.detune.value = (idx - 2) * 3;
        oscGain.gain.value = 0.04 / (idx * 0.35 + 1);
        osc.connect(oscGain);
        oscGain.connect(filter);
        osc.start();
        return osc;
      });

      masterGain.gain.cancelScheduledValues(audio.currentTime);
      masterGain.gain.exponentialRampToValueAtTime(0.42, audio.currentTime + 1.4);
    }

    function stopHappyFallbackSynth() {
      if (!ctx || !padOscillators.length) return;
      const now = ctx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);
      const oldOscs = padOscillators;
      padOscillators = [];
      setTimeout(() => {
        oldOscs.forEach((o) => {
          try { o.stop(); o.disconnect(); } catch (_) {}
        });
      }, 550);
    }

    function startMusic() {
      if (isPlaying) return;
      isPlaying = true;
      bgTrack.play().catch(() => {
        if (isPlaying && !usingFallbackSynth) {
          startHappyFallbackSynth();
        }
      });
    }

    function stopMusic() {
      if (!isPlaying) return;
      isPlaying = false;
      bgTrack.pause();
      stopHappyFallbackSynth();
      usingFallbackSynth = false;
    }

    function playTone(freq, duration = 0.25, type = "sine", gainVal = 0.12, delay = 0) {
      const audio = ensureContext();
      if (!audio) return;
      const start = audio.currentTime + delay;
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(gainVal, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      osc.connect(gain);
      gain.connect(audio.destination);
      osc.start(start);
      osc.stop(start + duration + 0.04);
    }

    function playCountdownBeep(final = false) {
      playTone(final ? 880 : 523.25, final ? 0.45 : 0.16, "triangle", 0.09);
    }

    function playSoftPuff() {
      playTone(220, 0.14, "sine", 0.06);
    }

    function playCelebrationFanfare() {
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
      notes.forEach((n, i) => playTone(n, 0.55, "triangle", 0.1, i * 0.09));
    }

    return {
      isOn: () => isPlaying,
      toggle: () => {
        if (isPlaying) {
          stopMusic();
          return false;
        }
        startMusic();
        return true;
      },
      playCountdownBeep,
      playSoftPuff,
      playCelebrationFanfare
    };
  })();

  // =========================================================================
  // GALLERY RENDERING & LIGHTBOX
  // =========================================================================
  const lightboxDialog = document.getElementById("lightbox-dialog");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxTag = document.getElementById("lightbox-tag");
  const lightboxCaption = document.getElementById("lightbox-caption");

  function openLightboxFor(photoId) {
    lightboxIndex = Math.max(0, ALL_PHOTOS.findIndex((p) => p.id === photoId));
    updateLightboxSlide();
    lightboxDialog.showModal();
  }

  function updateLightboxSlide() {
    const item = ALL_PHOTOS[lightboxIndex];
    if (!item) return;
    lightboxImg.src = item.src;
    lightboxImg.alt = item.caption;
    lightboxTag.textContent = item.tag;
    lightboxCaption.textContent = item.caption;
  }

  function wireFrameLightbox(figure, photoId) {
    const slot = figure.querySelector(".photo-slot");
    if (!slot) return;
    slot.addEventListener("click", () => openLightboxFor(photoId));
    slot.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openLightboxFor(photoId);
      }
    });
  }

  function renderGallery() {
    const grid = document.getElementById("memory-grid");
    if (!grid) return;
    grid.innerHTML = "";

    MEMORY_FRAMES.forEach((frame) => {
      const fig = document.createElement("figure");
      fig.className = "cinema-frame";
      fig.dataset.photoId = frame.id;

      fig.innerHTML = `
        <div class="photo-slot" tabindex="0" role="button" aria-label="View ${escapeHtml(frame.tag)}">
          <div class="photo-backdrop" style="background-image: url('${escapeHtml(frame.src)}')" aria-hidden="true"></div>
          <img class="uploaded-photo" src="${escapeHtml(frame.src)}" alt="${escapeHtml(frame.caption)}" loading="lazy" />
        </div>
        <figcaption class="frame-caption">
          <p class="caption-text handwritten">${escapeHtml(frame.caption)}</p>
        </figcaption>
      `;

      wireFrameLightbox(fig, frame.id);
      grid.appendChild(fig);
    });
  }

  function renderCollage() {
    const container = document.getElementById("scrapbook-collage");
    if (!container) return;
    container.innerHTML = "";

    COLLAGE_PHOTOS.forEach((item) => {
      const card = document.createElement("figure");
      card.className = "polaroid-card";
      card.style.setProperty("--tilt", item.tilt);
      card.tabIndex = 0;
      card.setAttribute("role", "button");
      card.setAttribute("aria-label", `View ${item.tag}`);

      card.innerHTML = `
        <div class="polaroid-photo-wrap">
          <div class="photo-backdrop" style="background-image: url('${escapeHtml(item.src)}')" aria-hidden="true"></div>
          <img class="polaroid-img" src="${escapeHtml(item.src)}" alt="${escapeHtml(item.caption)}" loading="lazy" />
        </div>
        <figcaption class="polaroid-caption handwritten">${escapeHtml(item.caption)}</figcaption>
      `;

      card.addEventListener("click", () => openLightboxFor(item.id));
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openLightboxFor(item.id);
        }
      });

      container.appendChild(card);
    });
  }

  // =========================================================================
  // AMBIENT PARTICLES & FINALE FIREWORKS CANVAS
  // =========================================================================
  function initAmbientParticles() {
    if (prefersReducedMotion) return;
    const canvas = document.getElementById("ambient-particles");
    const ctx = canvas.getContext("2d");
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const motes = Array.from({ length: 34 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.8 + 0.5,
      vx: (Math.random() - 0.5) * 0.2,
      vy: -Math.random() * 0.25 - 0.05,
      alpha: Math.random() * 0.45 + 0.1
    }));

    window.addEventListener("resize", () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    function tick() {
      ctx.clearRect(0, 0, width, height);
      for (const m of motes) {
        m.x += m.vx;
        m.y += m.vy;
        if (m.y < -10) m.y = height + 10;
        if (m.x < -10) m.x = width + 10;
        if (m.x > width + 10) m.x = -10;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(244, 232, 255, ${m.alpha})`;
        ctx.fill();
      }
      requestAnimationFrame(tick);
    }
    tick();
  }

  const Fireworks = (() => {
    const canvas = document.getElementById("finale-canvas");
    const ctx = canvas.getContext("2d");
    let sparks = [];
    let running = false;

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;
    }

    function burst(cx, cy) {
      const palette = ["#ff7eb3", "#c084fc", "#f9a8d4", "#fde68a", "#a78bfa"];
      const count = prefersReducedMotion ? 16 : 64;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
        const speed = Math.random() * 5.2 + 1.8;
        sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.2,
          size: Math.random() * 3 + 1.6,
          color: palette[i % palette.length],
          alpha: 1,
          decay: Math.random() * 0.014 + 0.01
        });
      }
      if (!running) {
        running = true;
        resize();
        requestAnimationFrame(loop);
      }
    }

    function launchSalvo() {
      resize();
      const bursts = prefersReducedMotion ? 2 : 6;
      for (let i = 0; i < bursts; i++) {
        setTimeout(() => {
          const cx = canvas.width * (0.18 + Math.random() * 0.64);
          const cy = canvas.height * (0.16 + Math.random() * 0.42);
          burst(cx, cy);
        }, i * 260);
      }
    }

    function loop() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      sparks = sparks.filter((s) => s.alpha > 0.02);

      for (const s of sparks) {
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.08;
        s.vx *= 0.985;
        s.alpha -= s.decay;

        ctx.globalAlpha = Math.max(0, s.alpha);
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (sparks.length > 0) {
        requestAnimationFrame(loop);
      } else {
        running = false;
      }
    }

    window.addEventListener("resize", resize);
    return { launchSalvo };
  })();

  // =========================================================================
  // LIVING ASCII PORTRAIT INTRO (90° CW ROTATED VIDEO + SCATTER DRAW-IN)
  // =========================================================================
  const AsciiIntro = (() => {
    const RAMP = " .:-=+*#%@";
    const INTRO_MS = 4500;
    const canvas = document.getElementById("ascii-portrait");
    const video = document.getElementById("ascii-source-video");
    const ctx = canvas ? canvas.getContext("2d") : null;
    const offCanvas = document.createElement("canvas");
    const offCtx = offCanvas.getContext("2d", { willReadFrequently: true });

    let running = false;
    let rafId = 0;
    let startTime = 0;
    let cols = 0;
    let rows = 0;
    let appear = [];
    let lastChars = null;
    let smoothLo = 15;
    let smoothHi = 225;
    let lastDrawMs = 0;

    function buildGrid() {
      if (!canvas || !video || !video.videoWidth || !video.videoHeight) return;
      const stage = canvas.parentElement;
      const stageW = stage ? stage.clientWidth : window.innerWidth;
      const stageH = stage ? stage.clientHeight : window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(stageW * dpr);
      canvas.height = Math.floor(stageH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Video is landscape; rotated 90° anticlockwise becomes upright portrait (rotW = videoHeight, rotH = videoWidth)
      const rotW = video.videoHeight;
      const rotH = video.videoWidth;
      cols = stageW < 640 ? 84 : 132;
      rows = Math.max(28, Math.round(cols * (rotH / rotW) * 0.56));

      offCanvas.width = cols;
      offCanvas.height = rows;

      appear = Array.from({ length: rows }, () =>
        Array.from({ length: cols }, () => Math.random())
      );
      lastChars = null;
    }

    function sampleFrame() {
      if (!video.videoWidth || video.readyState < 2) return null;
      if (!cols || !rows) buildGrid();
      if (!cols || !rows) return null;

      // Rotate 90 degrees anticlockwise into offscreen cols x rows buffer
      offCtx.clearRect(0, 0, cols, rows);
      offCtx.save();
      offCtx.translate(0, rows);
      offCtx.rotate(-Math.PI / 2);
      offCtx.drawImage(video, 0, 0, rows, cols);
      offCtx.restore();

      const img = offCtx.getImageData(0, 0, cols, rows).data;
      const total = cols * rows;
      const lum = new Float32Array(total);
      let sum = 0;

      for (let i = 0; i < total; i++) {
        const p = i * 4;
        const g = 0.299 * img[p] + 0.587 * img[p + 1] + 0.114 * img[p + 2];
        lum[i] = g;
        sum += g;
      }

      // Skip blackout frames
      if (sum / total < 10 && lastChars) {
        return lastChars;
      }

      const sorted = Float32Array.from(lum).sort();
      const lo = sorted[Math.floor(total * 0.02)];
      const hi = Math.max(lo + 12, sorted[Math.floor(total * 0.98)]);
      smoothLo = smoothLo * 0.85 + lo * 0.15;
      smoothHi = smoothHi * 0.85 + hi * 0.15;
      const invSpan = 1 / Math.max(12, smoothHi - smoothLo);

      const chars = new Uint8Array(total);
      const maxIdx = RAMP.length - 1;
      for (let i = 0; i < total; i++) {
        const norm = Math.min(1, Math.max(0, (lum[i] - smoothLo) * invSpan));
        chars[i] = Math.round(norm * maxIdx);
      }
      lastChars = chars;
      return chars;
    }

    function render(now) {
      if (!running) return;
      rafId = requestAnimationFrame(render);

      // Target ~28fps to keep mobile smooth and battery-friendly
      if (now - lastDrawMs < 34) return;
      lastDrawMs = now;

      const stage = canvas.parentElement;
      const stageW = stage ? stage.clientWidth : window.innerWidth;
      const stageH = stage ? stage.clientHeight : window.innerHeight;
      if (!canvas.width) buildGrid();

      ctx.fillStyle = "#0a0818";
      ctx.fillRect(0, 0, stageW, stageH);

      const chars = sampleFrame();
      if (!chars) return;

      const reveal = prefersReducedMotion ? 1 : Math.min(1, (now - startTime) / INTRO_MS);
      const maxFontByW = (stageW * 0.94) / (cols * 0.6);
      const maxFontByH = (stageH * 0.92) / (rows * 1.05);
      const fontSize = Math.max(5.5, Math.min(maxFontByW, maxFontByH));
      const lineH = fontSize * 1.04;
      const charW = fontSize * 0.6;
      const gridW = cols * charW;
      const gridH = rows * lineH;
      const offsetX = (stageW - gridW) * 0.5;
      const offsetY = (stageH - gridH) * 0.5;

      ctx.font = `600 ${fontSize.toFixed(1)}px "Courier New", Consolas, monospace`;
      ctx.textBaseline = "top";
      ctx.fillStyle = "rgba(246, 224, 238, 0.92)";

      for (let r = 0; r < rows; r++) {
        let rowStr = "";
        let anyInRow = false;
        const rowOffset = r * cols;
        for (let c = 0; c < cols; c++) {
          const k = chars[rowOffset + c];
          if (k > 0 && appear[r][c] <= reveal) {
            rowStr += RAMP[k];
            anyInRow = true;
          } else {
            rowStr += " ";
          }
        }
        if (anyInRow) {
          ctx.fillText(rowStr, offsetX, offsetY + r * lineH);
        }
      }
    }

    function start() {
      if (!canvas || !video || !ctx) return;
      running = true;
      startTime = performance.now();
      video.muted = true;
      video.volume = 0;
      if (video.videoWidth) buildGrid();
      video.play().catch(() => {});
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(render);
    }

    function stop() {
      running = false;
      cancelAnimationFrame(rafId);
      video?.pause();
    }

    if (video) {
      video.addEventListener("loadedmetadata", buildGrid);
      window.addEventListener("resize", () => {
        if (running) buildGrid();
      });
      // Fallback unlock for mobile browsers that defer autoplay until first touch
      window.addEventListener("pointerdown", () => {
        if (running && video.paused) video.play().catch(() => {});
      }, { passive: true });
    }

    return { start, stop };
  })();

  // =========================================================================
  // OPENING CURTAIN, SCROLL & INTERACTIVE WIRING
  // =========================================================================
  function initOpeningCurtain() {
    const curtain = document.getElementById("opening-curtain");
    const studioCard = document.getElementById("studio-card");
    const countdownSeq = document.getElementById("countdown-sequence");
    const countdownNum = document.getElementById("countdown-number");
    const countdownCaption = document.getElementById("countdown-caption");
    const startBtn = document.getElementById("start-premiere-btn");
    const skipBtn = document.getElementById("skip-intro-btn");
    const audioBtn = document.getElementById("toggle-audio");

    function dismissCurtain() {
      document.getElementById("hero")?.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
    }

    // Pause ASCII loop when scrolled past the opening stage to save mobile battery
    const stageEl = document.getElementById("ascii-stage");
    if (stageEl) {
      const visObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) AsciiIntro.start();
            else AsciiIntro.stop();
          });
        },
        { threshold: 0.05 }
      );
      visObs.observe(stageEl);
    }

    startBtn.addEventListener("click", () => {
      if (!AudioEngine.isOn()) {
        const active = AudioEngine.toggle();
        audioBtn.setAttribute("aria-pressed", String(active));
        audioBtn.querySelector(".btn-text").textContent = active ? "Music: On" : "Music: Off";
      }

      if (prefersReducedMotion) {
        dismissCurtain();
        return;
      }

      studioCard.hidden = true;
      countdownSeq.hidden = false;

      const beats = [
        { num: "3", cap: "CALIBRATING PRINCESS & CHAOS LEVELS..." },
        { num: "2", cap: "LOADING KADDU'S GREATEST EVIDENCE..." },
        { num: "1", cap: "CUE THE BIRTHDAY MAYHEM." }
      ];

      let step = 0;
      const runBeat = () => {
        if (step >= beats.length) {
          AudioEngine.playCountdownBeep(true);
          dismissCurtain();
          setTimeout(() => {
            studioCard.hidden = false;
            countdownSeq.hidden = true;
          }, 950);
          return;
        }
        countdownNum.textContent = beats[step].num;
        countdownCaption.textContent = beats[step].cap;
        AudioEngine.playCountdownBeep(false);
        step += 1;
        setTimeout(runBeat, 720);
      };
      runBeat();
    });

    skipBtn.addEventListener("click", dismissCurtain);

    document.getElementById("replay-premiere-btn").addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
      AsciiIntro.start();
    });
  }

  function initScrollAndHUD() {
    const progressEl = document.getElementById("scroll-progress");
    const timecodeEl = document.getElementById("hud-timecode");

    const revealObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.14 }
    );

    document.querySelectorAll("[data-reveal]").forEach((el) => revealObserver.observe(el));

    const updateProgress = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      progressEl.style.width = `${(pct * 100).toFixed(2)}%`;

      const totalFrames = Math.floor(pct * 135 * 24);
      const frames = totalFrames % 24;
      const totalSec = Math.floor(totalFrames / 24);
      const secs = totalSec % 60;
      const mins = Math.floor(totalSec / 60);
      timecodeEl.textContent = `00:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}:${String(frames).padStart(2, "0")}`;
    };

    window.addEventListener("scroll", updateProgress, { passive: true });
    updateProgress();
  }

  function initInteractiveControls() {
    const audioBtn = document.getElementById("toggle-audio");
    audioBtn.addEventListener("click", () => {
      const active = AudioEngine.toggle();
      audioBtn.setAttribute("aria-pressed", String(active));
      audioBtn.querySelector(".btn-text").textContent = active ? "Music: On" : "Music: Off";
    });

    document.getElementById("dispense-ticket-btn").addEventListener("click", () => {
      ticketIndex = (ticketIndex + 1) % TICKET_MESSAGES.length;
      const ticket = document.getElementById("cinema-ticket");
      const msg = document.getElementById("ticket-message");
      const serial = document.getElementById("ticket-serial");

      ticket.classList.remove("is-printing");
      void ticket.offsetWidth;
      ticket.classList.add("is-printing");

      msg.textContent = TICKET_MESSAGES[ticketIndex];
      serial.textContent = `NO. ${String(ticketIndex + 1).padStart(3, "0")}`;
      AudioEngine.playSoftPuff();
    });

    document.getElementById("lightbox-close").addEventListener("click", () => lightboxDialog.close());
    document.getElementById("lightbox-prev").addEventListener("click", () => {
      lightboxIndex = (lightboxIndex - 1 + ALL_PHOTOS.length) % ALL_PHOTOS.length;
      updateLightboxSlide();
    });
    document.getElementById("lightbox-next").addEventListener("click", () => {
      lightboxIndex = (lightboxIndex + 1) % ALL_PHOTOS.length;
      updateLightboxSlide();
    });
    lightboxDialog.addEventListener("click", (e) => {
      if (e.target === lightboxDialog) lightboxDialog.close();
    });
    document.addEventListener("keydown", (e) => {
      if (!lightboxDialog.open) return;
      if (e.key === "ArrowLeft") document.getElementById("lightbox-prev").click();
      if (e.key === "ArrowRight") document.getElementById("lightbox-next").click();
    });

    const candles = Array.from(document.querySelectorAll(".candle"));
    const blowAllBtn = document.getElementById("blow-all-btn");
    const relightBtn = document.getElementById("relight-btn");
    const endCredits = document.getElementById("end-credits");
    const finaleHeading = document.getElementById("finale-heading");
    const finaleSub = document.getElementById("finale-sub");
    let finaleTriggered = false;

    function checkAllCandlesOut() {
      const anyLit = candles.some((c) => c.classList.contains("lit"));
      if (!anyLit && !finaleTriggered) {
        finaleTriggered = true;
        blowAllBtn.hidden = true;
        relightBtn.hidden = false;
        endCredits.hidden = false;
        finaleHeading.innerHTML = "Wish Locked In, <em>Princess!</em>";
        finaleSub.textContent = "Now go eat way too much cake and celebrate like the icon you are, Kaddu.";
        Fireworks.launchSalvo();
        AudioEngine.playCelebrationFanfare();
      }
    }

    candles.forEach((candle) => {
      candle.addEventListener("click", () => {
        if (!candle.classList.contains("lit")) return;
        candle.classList.remove("lit");
        candle.setAttribute("aria-label", `Candle ${candle.dataset.candle}, blown out.`);
        AudioEngine.playSoftPuff();
        checkAllCandlesOut();
      });
    });

    blowAllBtn.addEventListener("click", () => {
      candles.forEach((c, i) => {
        setTimeout(() => {
          c.classList.remove("lit");
          c.setAttribute("aria-label", `Candle ${c.dataset.candle}, blown out.`);
          if (i === candles.length - 1) checkAllCandlesOut();
        }, i * 95);
      });
    });

    relightBtn.addEventListener("click", () => {
      finaleTriggered = false;
      candles.forEach((c) => {
        c.classList.add("lit");
        c.setAttribute("aria-label", `Candle ${c.dataset.candle}, lit. Click to blow out.`);
      });
      blowAllBtn.hidden = false;
      relightBtn.hidden = true;
      endCredits.hidden = true;
      finaleHeading.innerHTML = "Make a Wish, <em>Princess.</em>";
      finaleSub.textContent = "Tap each candle to blow it out — or hit the big button to unleash the birthday finale.";
    });

    document.getElementById("more-fireworks-btn").addEventListener("click", () => {
      Fireworks.launchSalvo();
      AudioEngine.playCelebrationFanfare();
    });
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  }

  function init() {
    const heroFigure = document.querySelector('[data-photo-id="hero-portrait"]');
    if (heroFigure) {
      wireFrameLightbox(heroFigure, "hero-portrait");
    }
    const spotlightFigure = document.querySelector('[data-photo-id="spotlight-portrait"]');
    if (spotlightFigure) {
      wireFrameLightbox(spotlightFigure, "spotlight-portrait");
    }
    renderGallery();
    renderCollage();
    initOpeningCurtain();
    AsciiIntro.start();
    initScrollAndHUD();
    initInteractiveControls();
    initAmbientParticles();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
