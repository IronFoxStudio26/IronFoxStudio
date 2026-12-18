(() => {
  const openButton = document.getElementById("openComputer");
  const boot = document.getElementById("bootOverlay");
  const musicButton = document.getElementById("musicToggle");
  const nextTrackButton = document.getElementById("nextTrack");
  const trackSpeaker = document.getElementById("trackSpeaker");
  const speaker = document.getElementById("musicSpeaker");
  const toast = document.getElementById("musicToast");
  const osSwitches = [...document.querySelectorAll("[data-home-os]")];
  const preview = document.querySelector(".screen-desktop-preview");
  const previewTitle = document.querySelector(".preview-center strong");
  const previewHint = document.querySelector(".preview-center small");
  let selectedOS = "xp";
  let audioContext = null, musicTimer = null, noteIndex = 0, isPlaying = false, currentTrackIndex = 0;
  let toastTimer = null;

  // Independent room lighting: this switch never starts or stops the computer.
  const roomLightSwitch = document.getElementById("roomLightSwitch");
  const roomStage = document.querySelector(".room-stage");
  roomLightSwitch?.addEventListener("click", () => {
    const lightsOn = roomStage?.classList.toggle("lights-on") ?? false;
    roomLightSwitch.setAttribute("aria-pressed", String(lightsOn));
    roomLightSwitch.setAttribute(
      "aria-label",
      lightsOn ? "Выключить потолочный свет" : "Включить потолочный свет"
    );
    roomLightSwitch.title = lightsOn
      ? "Выключить потолочный свет"
      : "Включить потолочный свет";
  });

  function selectHomeOS(os) {
    selectedOS = os === "win7" ? "win7" : "xp";
    osSwitches.forEach(button => {
      const active = button.dataset.homeOs === selectedOS;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    if (preview) preview.classList.toggle("preview-win7", selectedOS === "win7");
    if (previewTitle) previewTitle.textContent = selectedOS === "win7" ? "Windows 7" : "Windows XP";
    if (previewHint) previewHint.textContent = "Нажми, чтобы войти";
  }
  osSwitches.forEach(button => button.addEventListener("click", event => {
    event.stopPropagation();
    selectHomeOS(button.dataset.homeOs);
  }));
  selectHomeOS("xp");

  const powerButton = document.getElementById("computerPower");
  const powerLed = document.getElementById("computerPowerLed");
  const crtShell = document.querySelector(".crt-shell");
  const crtBootScreen = document.getElementById("crtBootScreen");
  const crtBootMessage = document.getElementById("crtBootMessage");
  let computerState = "off";
  let bootTimer = null;
  let startupSource = null;
  const startupBuffers = {};
  const startupAudioFiles = {
    xp: "assets/audio/xp-inspired-startup.wav",
    win7: "assets/audio/win7-inspired-startup.wav"
  };
  // Preload original, locally generated startup themes before the power button is used.
  const startupAudioReady = Promise.all(Object.entries(startupAudioFiles).map(async ([os, url]) => {
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error("Startup audio could not be loaded");
      const bytes = await response.arrayBuffer();
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioContext) audioContext = new Ctx();
      startupBuffers[os] = await audioContext.decodeAudioData(bytes);
    } catch (_) { /* The computer still boots silently if audio is unavailable. */ }
  }));

  function stopStartupSound() {
    if (startupSource) {
      try { startupSource.stop(); } catch (_) {}
      startupSource = null;
    }
  }

  function scheduleStartupSound(os) {
    if (!audioContext) return;
    startupAudioReady.then(() => {
      if (computerState !== "booting" || !startupBuffers[os] || !audioContext) return;
      stopStartupSound();
      const source = audioContext.createBufferSource();
      const gain = audioContext.createGain();
      source.buffer = startupBuffers[os];
      gain.gain.value = 0.72;
      source.connect(gain);
      gain.connect(audioContext.destination);
      startupSource = source;
      // Schedule from the physical power-button gesture, aligned with the boot animation.
      source.start(Math.max(audioContext.currentTime + 0.05, bootAudioStart + 3.6));
      source.onended = () => { if (startupSource === source) startupSource = null; };
    });
  }
  let bootAudioStart = 0;

  function setComputerState(state) {
    computerState = state;
    crtShell?.classList.toggle("computer-off", state === "off");
    crtShell?.classList.toggle("computer-booting", state === "booting");
    crtShell?.classList.toggle("computer-on", state === "on");
    document.querySelector(".computer-scene")?.classList.toggle("computer-off", state === "off");
    document.querySelector(".computer-scene")?.classList.toggle("computer-booting", state === "booting");
    document.querySelector(".computer-scene")?.classList.toggle("computer-on", state === "on");
    powerButton?.setAttribute("aria-pressed", String(state !== "off"));
    powerButton?.setAttribute("aria-label", state === "off" ? "Включить компьютер" : "Выключить компьютер");
    if (powerLed) powerLed.classList.toggle("lit", state !== "off");
    if (crtBootScreen) {
      crtBootScreen.classList.toggle("visible", state === "booting");
      crtBootScreen.setAttribute("aria-hidden", String(state !== "booting"));
    }
  }

  powerButton?.addEventListener("click", () => {
    clickSound();
    if (computerState === "off") {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!audioContext && Ctx) audioContext = new Ctx();
      if (audioContext?.state === "suspended") audioContext.resume();
      bootAudioStart = audioContext ? audioContext.currentTime : 0;
      const bootOS = selectedOS;
      setComputerState("booting");
      scheduleStartupSound(bootOS);
      if (crtBootMessage) {
        crtBootMessage.textContent = selectedOS === "win7"
          ? "Starting Iron Fox Studio..."
          : "Запуск Iron Fox Studio...";
      }
      window.clearTimeout(bootTimer);
      bootTimer = window.setTimeout(() => {
        setComputerState("on");
        const xpFrame = document.getElementById("xpLiveScreen");
        if (xpFrame && xpFrame.getAttribute("src") === "about:blank") {
          xpFrame.src = `retro-os.html?os=${bootOS}&embedded=1`;
        }
        if (crtBootMessage) crtBootMessage.textContent = "Система готова";
      }, 3600);
    } else {
      window.clearTimeout(bootTimer);
      stopStartupSound();
      setComputerState("off");
      const xpFrame = document.getElementById("xpLiveScreen");
      if (xpFrame) xpFrame.src = "about:blank";
    }
  });

  openButton?.addEventListener("click", () => {
    // The monitor is a display surface; the physical tower button controls power.
  });

  setComputerState("off");

  function clickSound() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!audioContext) audioContext = new Ctx();
      if (audioContext.state === "suspended") audioContext.resume();
      const osc = audioContext.createOscillator();
      const gain = audioContext.createGain();
      osc.type = "square"; osc.frequency.setValueAtTime(740, audioContext.currentTime);
      osc.frequency.exponentialRampToValueAtTime(420, audioContext.currentTime + .045);
      gain.gain.setValueAtTime(.055, audioContext.currentTime);
      gain.gain.exponentialRampToValueAtTime(.001, audioContext.currentTime + .06);
      osc.connect(gain); gain.connect(audioContext.destination); osc.start(); osc.stop(audioContext.currentTime + .065);
    } catch (_) {}
  }

  // Original melodies synthesized locally in a nostalgic early-2000s computer style.
  // They are not recordings of Microsoft/Windows system music.
  const tracks = [
    { name: "XP Melody 1", notes: [523,659,784,659,587,698,880,698,523,659,784,1046,880,784,659,587,440,523,659,784,659,587,523,392] },
    { name: "XP Melody 2", notes: [392,494,587,659,587,494,440,523,659,784,659,523,392,440,523,587,523,440,392,330,392,494,523,494] },
    { name: "Retro Startup", notes: [659,784,988,784,659,587,659,784,880,784,659,523,587,659,784,659,587,494,523,659,784,988,784,659] },
    { name: "Pixel Dreams", notes: [523,587,659,784,880,784,659,587,523,659,784,880,1046,880,784,659,587,659,784,659,523,440,523,587] }
  ];
  function playNote() {
    if (!audioContext || !isPlaying) return;
    const now = audioContext.currentTime;
    const notes = tracks[currentTrackIndex].notes;
    const freq = notes[noteIndex % notes.length];
    const osc = audioContext.createOscillator(), gain = audioContext.createGain();
    osc.type = currentTrackIndex === 2 ? "square" : "triangle";
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(.0001, now); gain.gain.exponentialRampToValueAtTime(.042, now + .018);
    gain.gain.exponentialRampToValueAtTime(.0001, now + .19);
    osc.connect(gain); gain.connect(audioContext.destination); osc.start(now); osc.stop(now + .2);
    if (noteIndex % 4 === 0) {
      const bass = audioContext.createOscillator(), bg = audioContext.createGain();
      bass.type = "sine"; bass.frequency.setValueAtTime(freq / 2, now);
      bg.gain.setValueAtTime(.0001, now); bg.gain.exponentialRampToValueAtTime(.022, now + .02);
      bg.gain.exponentialRampToValueAtTime(.0001, now + .24);
      bass.connect(bg); bg.connect(audioContext.destination); bass.start(now); bass.stop(now + .25);
    }
    noteIndex++;
  }
  function startCurrentTrack() {
    clearInterval(musicTimer); noteIndex = 0;
    if (isPlaying) { playNote(); musicTimer = setInterval(playNote, 220); }
  }

  function showToast(message) {
    toast.textContent = message; toast.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove("show"), 2100);
  }
  musicButton?.addEventListener("click", async () => {
    clickSound();
    if (!audioContext) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioContext = new Ctx();
    }
    if (audioContext?.state === "suspended") await audioContext.resume();
    isPlaying = !isPlaying;
    musicButton.setAttribute("aria-pressed", String(isPlaying));
    musicButton.setAttribute("aria-label", isPlaying ? "Выключить музыку" : "Включить музыку");
    speaker.classList.toggle("is-playing", isPlaying);
    if (isPlaying) {
      startCurrentTrack();
      showToast("♫ " + tracks[currentTrackIndex].name);
    } else {
      clearInterval(musicTimer); musicTimer = null;
      showToast("Музыка выключена");
    }
  });

  nextTrackButton?.addEventListener("click", () => {
    clickSound();
    currentTrackIndex = (currentTrackIndex + 1) % tracks.length;
    startCurrentTrack();
    trackSpeaker?.classList.add("track-changed");
    showToast("♫ Выбрано: " + tracks[currentTrackIndex].name);
    window.setTimeout(() => trackSpeaker?.classList.remove("track-changed"), 500);
  });

  // Keep the existing account menu behavior; Firebase.js continues to own authentication.
  document.addEventListener("click", (event) => {
    const menu = document.getElementById("profileMenu");
    const account = document.querySelector(".retro-auth");
    if (menu && account && !account.contains(event.target)) menu.classList.remove("show");
  });
})();
