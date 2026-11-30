// HUSS Smart Wellness — Universal Interactive Engine
// Manages shared cross-screen state, audio synthesis, navigation, timers, and haptics

(function () {
  // Default State
  const defaultState = {
    user: {
      name: "Athlete",
      heightCm: 178,
      weightKg: 74.5,
      gender: "Male",
      faceIdEnabled: true,
      streakDays: 14,
      rank: "Beast Mode Level 14"
    },
    hydration: {
      consumedLiters: 2.25,
      baseTargetLiters: 2.60,
      workoutSurchargeLiters: 0.50,
      weatherSurchargeLiters: 0.25,
      get targetLiters() {
        return +(this.baseTargetLiters + this.workoutSurchargeLiters + this.weatherSurchargeLiters).toFixed(2);
      }
    },
    workout: {
      activeRoutine: "Upper Body Power",
      elapsedSeconds: 2052, // 34:12
      totalVolumeKg: 3840,
      currentExercise: "Barbell Incline Bench Press",
      set3Logged: false,
      setKg: 85,
      setReps: 8,
      restTimerSeconds: 84 // 01:24
    },
    swim: {
      laps: 36,
      poolMeters: 25,
      swolf: 35,
      isLocked: true
    },
    shield: {
      active: false,
      mode: "planned_rest" // 'planned_rest' | 'sick'
    }
  };

  // State Persistence
  function loadState() {
    try {
      const saved = localStorage.getItem("huss_state");
      if (saved) {
        const parsed = JSON.parse(saved);
        return Object.assign({}, defaultState, parsed);
      }
    } catch (e) {
      console.warn("Could not read huss_state:", e);
    }
    return defaultState;
  }

  function saveState(state) {
    try {
      localStorage.setItem("huss_state", JSON.stringify(state));
      // Notify parent if inside iframe
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: "HUSS_STATE_UPDATED", state }, "*");
      }
    } catch (e) {
      console.warn("Could not save huss_state:", e);
    }
  }

  window.HussState = loadState();

  // Navigation Router Helper
  const routes = {
    onboarding: "../huss_ui_01_biometric_onboarding/code.html",
    home: "../huss_ui_02_home_command_center/code.html",
    workouts: "../huss_ui_03_my_workouts/code.html",
    gym: "../huss_ui_04_live_gym_tracker/code.html",
    activity: "../huss_ui_05_live_activity_hud/code.html",
    hydration: "../huss_ui_06_hydration_diet/code.html",
    analytics: "../huss_ui_07_fitness_analytics/code.html",
    sensors: "../huss_ui_08_sensors_device_access/code.html",
    swim: "../huss_ui_09_poolside_swim_tap_hud/code.html",
    wrapped: "../huss_ui_10_sunday_wrapped/code.html",
    rest: "../huss_ui_11_rest_recovery_shield/code.html",
    vocal: "../huss_ui_12_vocal_audio_nudges/code.html",
    account: "../huss_ui_13_account_profile/code.html"
  };

  window.navigateTo = function (screenKey) {
    const targetUrl = routes[screenKey];
    if (!targetUrl) return;

    if (window.parent && window.parent !== window && window.parent.switchScreen) {
      window.parent.switchScreen(screenKey);
    } else {
      window.location.href = targetUrl;
    }
  };

  // Haptic Feedback Simulation
  window.triggerHaptic = function (pattern = [40, 30, 40]) {
    if (navigator.vibrate) {
      navigator.vibrate(pattern);
    }
  };

  // Web Audio Synth & Voice Vocal Shoutout Engine
  window.playVocalShoutout = function () {
    triggerHaptic([80, 50, 120]);

    // 1. Play high-energy athletic chime via Web Audio API
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) {
        const ctx = new AudioContext();
        const now = ctx.currentTime;

        // Fanfare chord: D4 -> F#4 -> A4 -> D5
        [293.66, 369.99, 440.00, 587.33].forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "triangle";
          osc.frequency.setValueAtTime(freq, now + idx * 0.08);

          gain.gain.setValueAtTime(0, now + idx * 0.08);
          gain.gain.linearRampToValueAtTime(0.25, now + idx * 0.08 + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.35);

          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + idx * 0.08);
          osc.stop(now + idx * 0.08 + 0.4);
        });
      }
    } catch (e) {
      console.warn("AudioContext error:", e);
    }

    // 2. Play speech synthesis vocal hook: "HUSS! HUSS! HUSS! HYDRATE!"
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance("HUSS! HUSS! HUSS! HYDRATE!");
      utterance.rate = 1.15;
      utterance.pitch = 1.1;
      utterance.volume = 1.0;

      // Try selecting an English voice
      const voices = window.speechSynthesis.getVoices();
      const enVoice = voices.find(v => v.lang.startsWith("en") && !v.name.includes("whisper"));
      if (enVoice) utterance.voice = enVoice;

      window.speechSynthesis.speak(utterance);
    }

    // Visual Toast Banner
    showToast("🔊 'Huss! Huss! Huss! Hydrate!' Alert Played");
  };

  // Pool Lap Audio Beep
  window.playLapChime = function () {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) {
        const ctx = new AudioContext();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(880, ctx.currentTime); // A5 chime
        gain.gain.setValueAtTime(0.3, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.25);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.25);
      }
    } catch (e) {}
  };

  // Toast Notification Overlay
  window.showToast = function (message, duration = 2500) {
    let toast = document.getElementById("huss-global-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "huss-global-toast";
      toast.className = "fixed top-4 left-1/2 -translate-x-1/2 z-[9999] px-4 py-2 rounded-full bg-nav-surface text-on-nav-surface font-label text-label-sm shadow-xl flex items-center gap-2 border border-primary/30 transition-all duration-300 pointer-events-none opacity-0 translate-y-[-20px]";
      document.body.appendChild(toast);
    }
    toast.innerHTML = `<span class="material-symbols-outlined text-primary text-title-md">notifications</span><span>${message}</span>`;
    toast.classList.remove("opacity-0", "translate-y-[-20px]");
    toast.classList.add("opacity-100", "translate-y-0");

    clearTimeout(toast._timeout);
    toast._timeout = setTimeout(() => {
      toast.classList.remove("opacity-100", "translate-y-0");
      toast.classList.add("opacity-0", "translate-y-[-20px]");
    }, duration);
  };

  // Global Water Logging
  window.addWater = function (liters) {
    const s = loadState();
    s.hydration.consumedLiters = +(s.hydration.consumedLiters + liters).toFixed(2);
    saveState(s);
    triggerHaptic([30, 20]);
    showToast(`+${Math.round(liters * 1000)}ml Logged! Today: ${s.hydration.consumedLiters}L`);

    // Update screen elements if present
    const dashWater = document.getElementById("dash-water");
    if (dashWater) dashWater.textContent = s.hydration.consumedLiters.toFixed(2) + "l";

    const hydTotal = document.getElementById("hyd-total");
    if (hydTotal) hydTotal.textContent = Math.round(s.hydration.consumedLiters * 1000).toLocaleString() + " / " + Math.round(s.hydration.targetLiters * 1000).toLocaleString() + " ml";

    // Check if behind target and trigger vocal prompt simulation
    if (s.hydration.targetLiters - s.hydration.consumedLiters > 1.0) {
      console.log("Hydration lagging: Schedule Huss alert!");
    }
  };

  // Auto-bind Standard Bottom Navigation Docks on DOMContentLoaded
  document.addEventListener("DOMContentLoaded", () => {
    // 1. Hook up all bottom nav links to prevent 404s
    const nav = document.querySelector('nav[aria-label="Primary navigation"]');
    if (nav) {
      const links = nav.querySelectorAll("a");
      if (links.length >= 5) {
        links[0].onclick = (e) => { e.preventDefault(); navigateTo("home"); };
        links[1].onclick = (e) => { e.preventDefault(); navigateTo("workouts"); };
        links[2].onclick = (e) => { e.preventDefault(); navigateTo("hydration"); };
        links[3].onclick = (e) => { e.preventDefault(); navigateTo("analytics"); };
        links[4].onclick = (e) => { e.preventDefault(); navigateTo("account"); };
      }
    }

    // 2. Sync water on page load
    const s = loadState();
    const dashWater = document.getElementById("dash-water");
    if (dashWater && s.hydration) {
      dashWater.textContent = s.hydration.consumedLiters.toFixed(2) + "l";
    }

    // 3. Add touch click effects to all buttons
    document.querySelectorAll("button, a").forEach(el => {
      el.addEventListener("click", () => triggerHaptic([15]));
    });
  });

})();
