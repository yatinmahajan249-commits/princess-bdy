/* ==========================================================================
   SURPRISE PAGE — PANDA & THREE GIFT BOXES FOR PRINCESS
   ========================================================================== */

(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const openedBoxes = new Set();

  // Gentle Web Audio Engine (MP3 track + happy synth fallback)
  const AudioEngine = (() => {
    const bgTrack = new Audio("audio/dilruba-dilnasheen.mp3");
    bgTrack.loop = true;
    bgTrack.preload = "auto";
    bgTrack.volume = 0.6;

    let ctx = null;
    let masterGain = null;
    let padOscillators = [];
    let isPlaying = false;

    function ensureContext() {
      if (!ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        ctx = new AudioCtx();
        masterGain = ctx.createGain();
        masterGain.gain.value = 0.0001;
        masterGain.connect(ctx.destination);
      }
      if (ctx.state === "suspended") ctx.resume();
      return ctx;
    }

    function startFallbackSynth() {
      const audio = ensureContext();
      if (!audio || padOscillators.length) return;
      const freqs = [196.0, 246.94, 293.66, 369.99, 440.0];
      const filter = audio.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 820;
      filter.connect(masterGain);

      padOscillators = freqs.map((freq, idx) => {
        const osc = audio.createOscillator();
        const gain = audio.createGain();
        osc.type = idx % 2 === 0 ? "sine" : "triangle";
        osc.frequency.value = freq;
        gain.gain.value = 0.04 / (idx * 0.35 + 1);
        osc.connect(gain);
        gain.connect(filter);
        osc.start();
        return osc;
      });
      masterGain.gain.exponentialRampToValueAtTime(0.4, audio.currentTime + 1.4);
    }

    function toggle() {
      if (isPlaying) {
        isPlaying = false;
        bgTrack.pause();
        if (ctx && padOscillators.length) {
          masterGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.5);
          const old = padOscillators;
          padOscillators = [];
          setTimeout(() => old.forEach((o) => { try { o.stop(); } catch (_) {} }), 550);
        }
        return false;
      }
      isPlaying = true;
      bgTrack.play().catch(() => {
        if (isPlaying) startFallbackSynth();
      });
      return true;
    }

    function playSparkle(grand = false) {
      const audio = ensureContext();
      if (!audio) return;
      const notes = grand ? [523.25, 659.25, 783.99, 1046.5, 1318.51] : [587.33, 783.99, 1046.5];
      notes.forEach((freq, i) => {
        const start = audio.currentTime + i * 0.08;
        const osc = audio.createOscillator();
        const gain = audio.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(0.09, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.4);
        osc.connect(gain);
        gain.connect(audio.destination);
        osc.start(start);
        osc.stop(start + 0.44);
      });
    }

    return {
      isOn: () => isPlaying,
      toggle,
      playSparkle
    };
  })();

  // Ambient Starlight
  function initStars() {
    if (prefersReducedMotion) return;
    const canvas = document.getElementById("ambient-particles");
    const ctx = canvas.getContext("2d");
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);
    const stars = Array.from({ length: 36 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.8 + 0.5,
      vx: (Math.random() - 0.5) * 0.16,
      vy: -Math.random() * 0.2 - 0.04,
      alpha: Math.random() * 0.5 + 0.15
    }));

    window.addEventListener("resize", () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    function tick() {
      ctx.clearRect(0, 0, width, height);
      for (const s of stars) {
        s.x += s.vx;
        s.y += s.vy;
        if (s.y < -10) s.y = height + 10;
        if (s.x < -10) s.x = width + 10;
        if (s.x > width + 10) s.x = -10;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(244, 232, 255, ${s.alpha})`;
        ctx.fill();
      }
      requestAnimationFrame(tick);
    }
    tick();
  }

  // Confetti burst on opening boxes
  const Confetti = (() => {
    const canvas = document.getElementById("surprise-confetti");
    const ctx = canvas.getContext("2d");
    let sparks = [];
    let running = false;

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }

    function burst() {
      resize();
      const palette = ["#ff7eb3", "#c084fc", "#f9a8d4", "#fde68a", "#a78bfa"];
      const count = prefersReducedMotion ? 16 : 56;
      const cx = canvas.width * 0.5;
      const cy = canvas.height * 0.42;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.3;
        const speed = Math.random() * 6 + 2;
        sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.5,
          size: Math.random() * 3.2 + 1.8,
          color: palette[i % palette.length],
          alpha: 1,
          decay: Math.random() * 0.014 + 0.01
        });
      }
      if (!running) {
        running = true;
        requestAnimationFrame(loop);
      }
    }

    function loop() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      sparks = sparks.filter((s) => s.alpha > 0.02);
      for (const s of sparks) {
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.1;
        s.vx *= 0.985;
        s.alpha -= s.decay;
        ctx.globalAlpha = Math.max(0, s.alpha);
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (sparks.length) requestAnimationFrame(loop);
      else running = false;
    }

    window.addEventListener("resize", resize);
    return { burst };
  })();

  function init() {
    initStars();

    const audioBtn = document.getElementById("toggle-audio");
    audioBtn.addEventListener("click", () => {
      const on = AudioEngine.toggle();
      audioBtn.setAttribute("aria-pressed", String(on));
      audioBtn.querySelector(".btn-text").textContent = on ? "Music: On" : "Music: Off";
    });

    const surpriseVideo = document.getElementById("surprise-video");
    surpriseVideo?.addEventListener("play", () => {
      if (AudioEngine.isOn()) {
        AudioEngine.toggle();
        audioBtn.setAttribute("aria-pressed", "false");
        audioBtn.querySelector(".btn-text").textContent = "Music: Off";
      }
    });

    const counterEl = document.getElementById("boxes-counter");
    const boxButtons = document.querySelectorAll(".gift-box-btn");

    boxButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const boxId = btn.dataset.box;
        const panel = document.getElementById(`reveal-box-${boxId}`);
        if (!panel) return;

        const firstOpen = !openedBoxes.has(boxId);
        openedBoxes.add(boxId);

        btn.classList.add("is-opened");
        btn.setAttribute("aria-expanded", "true");
        btn.querySelector(".gift-status").textContent = "Opened ✓";

        panel.hidden = false;
        counterEl.textContent = `${openedBoxes.size} / 3 Opened`;

        if (firstOpen) {
          AudioEngine.playSparkle(boxId === "3");
          Confetti.burst();
        }

        panel.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "nearest" });
      });
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
