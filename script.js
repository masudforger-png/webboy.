(() => {
  "use strict";
  const video = document.getElementById("bg");
  const avatar = document.getElementById("avatar");
  const canvas = document.getElementById("beat");
  const g = canvas.getContext("2d");

  let audioCtx, analyser, data;
  function playMuted() {
    video.muted = true;
    video.play().catch(() => {});
  }
  function startSound() {
    video.muted = false;
    video.volume = 1;
    video.play().catch(playMuted);
    // scroll-এর touch হলে ব্রাউজার অনুমতি দেয় না, পরের tap-এ আবার চেষ্টা হবে
    if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
    if (!audioCtx && location.protocol.startsWith("http")) {
      try {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        analyser = audioCtx.createAnalyser();
        analyser.fftSize = 256;
        data = new Uint8Array(analyser.frequencyBinCount);
        audioCtx.createMediaElementSource(video).connect(analyser);
        analyser.connect(audioCtx.destination);
      } catch (e) { analyser = null; }
    }
    if (audioCtx) audioCtx.resume();
  }

  video.muted = false;
  video.play().catch(playMuted);
  ["click", "touchend", "keydown"].forEach(ev =>
    addEventListener(ev, startSound)
  );

  const SIZE = 260, C = SIZE / 2, BARS = 64;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = canvas.height = SIZE * dpr;
  g.scale(dpr, dpr);
  const levels = new Array(BARS).fill(0);

  function draw(ms) {
    const t = ms / 1000;
    const live = analyser && !video.muted && !video.paused;
    if (live) analyser.getByteFrequencyData(data);
    const kick = Math.pow(1 - (t * 1.8) % 1, 3);
    g.clearRect(0, 0, SIZE, SIZE);
    g.lineCap = "round";
    g.lineWidth = 3;
    let total = 0;
    for (let i = 0; i < BARS; i++) {
      const m = i < BARS / 2 ? i : BARS - 1 - i;
      const target = live
        ? data[m + 1] / 255
        : 0.12 + Math.abs(Math.sin(m * 0.7 + t * 5) * Math.sin(m * 0.23 - t * 3)) * (0.3 + kick * 0.6);
      levels[i] += (target - levels[i]) * 0.35;
      total += levels[i];
      const a = (i / BARS) * Math.PI * 2 - Math.PI / 2;
      const r = 75 + levels[i] * 50;
      g.strokeStyle = `hsl(${230 + Math.sin(a + t) * 80} 100% 65%)`;
      g.beginPath();
      g.moveTo(C + Math.cos(a) * 72, C + Math.sin(a) * 72);
      g.lineTo(C + Math.cos(a) * r, C + Math.sin(a) * r);
      g.stroke();
    }
    avatar.style.transform = `scale(${1 + (total / BARS) * 0.08})`;
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);

  const roles = ["Web Developer 💻", "AI Engineer 🤖", "Software Developer ⚙️"];
  const out = document.getElementById("typed");
  let r = 0, n = 0, back = false;
  (function type() {
    const chars = [...roles[r]];
    n += back ? -1 : 1;
    out.textContent = chars.slice(0, n).join("");
    let wait = back ? 40 : 90;
    if (n === chars.length) { back = true; wait = 1400; }
    else if (n === 0) { back = false; r = (r + 1) % roles.length; wait = 300; }
    setTimeout(type, wait);
  })();
})();
