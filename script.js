(() => {
  "use strict";
  const video = document.getElementById("bg");
  const btn = document.getElementById("sound");
  const avatar = document.getElementById("avatar");
  const canvas = document.getElementById("beat");
  const g = canvas.getContext("2d");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Sound: browsers only allow it after a tap */
  let audioCtx, analyser, data;
  btn.addEventListener("click", () => {
    video.muted = !video.muted;
    // Real beat detection works on a web server (GitHub Pages), not on a local file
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
    video.play().catch(() => {});
    btn.textContent = video.muted ? "🔊 Sound on" : "🔇 Sound off";
  });

  /* Beatbox ring */
  let size = 0;
  const resize = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    size = canvas.clientWidth;
    canvas.width = canvas.height = size * dpr;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  addEventListener("resize", resize);
  resize();

  const BARS = 72;
  const levels = new Array(BARS).fill(0);
  function draw(ms) {
    const t = ms / 1000;
    const live = analyser && !video.muted && !video.paused;
    if (live) analyser.getByteFrequencyData(data);
    const kick = Math.pow(1 - (t * 1.8) % 1, 3); // fake beat while muted
    const c = size / 2, inner = size * 0.315, max = size * 0.17;
    g.clearRect(0, 0, size, size);
    g.lineCap = "round";
    g.lineWidth = Math.max(2, size * 0.01);
    let total = 0;
    for (let i = 0; i < BARS; i++) {
      const m = i < BARS / 2 ? i : BARS - 1 - i; // mirror left and right
      const target = live
        ? data[m + 1] / 255
        : 0.12 + Math.abs(Math.sin(m * 0.7 + t * 5) * Math.sin(m * 0.23 - t * 3)) * (0.3 + kick * 0.6);
      levels[i] += (target - levels[i]) * 0.35;
      total += levels[i];
      const a = (i / BARS) * Math.PI * 2 - Math.PI / 2;
      const r = inner + 3 + levels[i] * max;
      g.strokeStyle = `hsl(${190 + Math.sin(a + t) * 80 + 40} 100% 65%)`;
      g.beginPath();
      g.moveTo(c + Math.cos(a) * inner, c + Math.sin(a) * inner);
      g.lineTo(c + Math.cos(a) * r, c + Math.sin(a) * r);
      g.stroke();
    }
    avatar.style.transform = `scale(${1 + (total / BARS) * 0.08})`;
    if (!calm) requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);

  /* Chat-style typing */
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
