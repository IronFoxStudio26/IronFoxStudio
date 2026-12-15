(() => {
  const openButton = document.getElementById("openComputer");
  const boot = document.getElementById("bootOverlay");
  const musicButton = document.getElementById("musicToggle");
  const speaker = document.getElementById("musicSpeaker");
  const toast = document.getElementById("musicToast");
  const osSwitches = [...document.querySelectorAll("[data-home-os]")];
  const preview = document.querySelector(".screen-desktop-preview");
  const previewTitle = document.querySelector(".preview-center strong");
  const previewHint = document.querySelector(".preview-center small");
  let selectedOS = "xp";
  let audioContext = null, musicTimer = null, noteIndex = 0, isPlaying = false;
  let toastTimer = null;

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

  openButton?.addEventListener("click", () => {
    boot.classList.add("show");
    boot.setAttribute("aria-hidden", "false");
    window.setTimeout(() => { window.location.href = `retro-os.html?os=${selectedOS}`; }, 850);
  });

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

  // Original short chiptune loop synthesized locally; no copyrighted recording is used.
  const melody = [523,659,784,659,587,698,880,698,523,659,784,1046,880,784,659,587,440,523,659,784,659,587,523,392];
  function playNote() {
    if (!audioContext || !isPlaying) return;
    const now = audioContext.currentTime;
    const freq = melody[noteIndex % melody.length];
    const osc = audioContext.createOscillator(), gain = audioContext.createGain();
    osc.type = "triangle"; osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(.0001, now); gain.gain.exponentialRampToValueAtTime(.045, now + .018);
    gain.gain.exponentialRampToValueAtTime(.0001, now + .19);
    osc.connect(gain); gain.connect(audioContext.destination); osc.start(now); osc.stop(now + .2);
    if (noteIndex % 4 === 0) {
      const bass = audioContext.createOscillator(), bg = audioContext.createGain();
      bass.type = "sine"; bass.frequency.setValueAtTime(freq / 2, now);
      bg.gain.setValueAtTime(.0001, now); bg.gain.exponentialRampToValueAtTime(.025, now + .02);
      bg.gain.exponentialRampToValueAtTime(.0001, now + .24);
      bass.connect(bg); bg.connect(audioContext.destination); bass.start(now); bass.stop(now + .25);
    }
    noteIndex++;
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
      noteIndex = 0; playNote(); musicTimer = setInterval(playNote, 220);
      showToast("♫ Ретро-мелодия играет");
    } else {
      clearInterval(musicTimer); musicTimer = null;
      showToast("Музыка выключена");
    }
  });

  // Keep the existing account menu behavior; Firebase.js continues to own authentication.
  document.addEventListener("click", (event) => {
    const menu = document.getElementById("profileMenu");
    const account = document.querySelector(".retro-auth");
    if (menu && account && !account.contains(event.target)) menu.classList.remove("show");
  });
})();
