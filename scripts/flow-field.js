/* Uniform potential flow around the pointer: an illustrative, inviscid cylinder. */
(function () {
  "use strict";

  function velocity(x, y, cx, cy, radius, speed) {
    const dx = x - cx, dy = y - cy;
    const r2 = dx * dx + dy * dy;
    if (r2 < radius * radius) return [0, 0];
    const strength = radius * radius / (r2 * r2);
    return [speed * (1 - strength * (dx * dx - dy * dy)),
      -2 * speed * strength * dx * dy];
  }

  if (typeof module !== "undefined" && module.exports) module.exports = { velocity };
  if (typeof document === "undefined") return;
  const canvas = document.getElementById("flow-background");
  const button = document.getElementById("flow-toggle");
  if (!canvas || !button) return;
  const context = canvas.getContext("2d", { alpha: false });
  if (!context) { button.hidden = true; return; }
  button.hidden = false;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const coarse = window.matchMedia("(pointer: coarse)");
  let width = 0, height = 0, radius = 60, particles = [];
  let cx = 0, cy = 0, pointerSeen = false, last = 0, frame = 0;
  let userPaused = false;
  try { userPaused = sessionStorage.getItem("portfolio-flow-paused") === "true"; } catch (_) { /* Storage is optional. */ }
  const paper = "#fafcf9";

  function particle(initial) {
    return { x: initial ? Math.random() * width : -12 - Math.random() * 60,
      y: Math.random() * height, age: Math.random() * 12,
      life: 12 + Math.random() * 18, tone: Math.random() };
  }
  function field(x, y) { return velocity(x, y, cx, cy, radius, coarse.matches ? 65 : 105); }
  function clear() { context.fillStyle = paper; context.fillRect(0, 0, width, height); }
  function obstacle() {
    context.fillStyle = paper;
    context.beginPath(); context.arc(cx, cy, radius - 1, 0, Math.PI * 2); context.fill();
    context.strokeStyle = "rgba(52,91,64,.23)"; context.lineWidth = .8;
    context.beginPath(); context.arc(cx, cy, radius, 0, Math.PI * 2); context.stroke();
    context.fillStyle = "rgba(52,91,64,.35)";
    context.beginPath(); context.arc(cx, cy, 2, 0, Math.PI * 2); context.fill();
  }
  function staticField() {
    clear(); context.lineWidth = .7; context.strokeStyle = "rgba(52,91,64,.15)";
    for (let seed = 14; seed < height; seed += 29) {
      let x = -10, y = seed;
      context.beginPath(); context.moveTo(x, y);
      for (let i = 0; i < width / 2 + 200 && x < width + 10; i++) {
        const [vx, vy] = field(x, y);
        const norm = Math.hypot(vx, vy);
        if (norm < .05) break;
        x += 3 * vx / norm; y += 3 * vy / norm;
        context.lineTo(x, y);
      }
      context.stroke();
    }
    obstacle();
  }
  function paused() { return userPaused || reducedMotion.matches; }
  function updateButton() {
    button.textContent = reducedMotion.matches ? "Flow paused" : paused() ? "Play flow" : "Pause flow";
    button.setAttribute("aria-pressed", String(!paused()));
    button.disabled = reducedMotion.matches;
    button.title = reducedMotion.matches ? "Animation follows your reduced-motion preference" : "Toggle the background flow";
  }
  function animate(now) {
    frame = 0;
    if (paused() || document.hidden) { last = 0; return; }
    if (last && now - last < 1000 / 30) { frame = requestAnimationFrame(animate); return; }
    const dt = last ? Math.min((now - last) / 1000, .05) : 1 / 30;
    last = now;
    context.fillStyle = "rgba(250,252,249,.035)";
    context.fillRect(0, 0, width, height);
    for (let i = 0; i < particles.length; i++) {
      let p = particles[i]; p.age += dt;
      if (p.x > width + 20 || p.y < -30 || p.y > height + 30 || p.age > p.life || Math.hypot(p.x - cx, p.y - cy) < radius + 1) {
        p = particles[i] = particle(false);
      }
      const [vx, vy] = field(p.x, p.y);
      const [mx, my] = field(p.x + vx * dt / 2, p.y + vy * dt / 2);
      const nx = p.x + mx * dt, ny = p.y + my * dt;
      context.strokeStyle = p.tone > .83 ? "rgba(153,122,62,.19)" : "rgba(52,105,75,.17)";
      context.lineWidth = p.tone > .83 ? .9 : .65;
      context.beginPath(); context.moveTo(p.x, p.y); context.lineTo(nx, ny); context.stroke();
      p.x = nx; p.y = ny;
    }
    obstacle(); frame = requestAnimationFrame(animate);
  }
  function sync() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0; last = 0; updateButton();
    if (paused()) staticField();
    else if (!document.hidden) frame = requestAnimationFrame(animate);
  }
  function resize() {
    const oldWidth = width || innerWidth, oldHeight = height || innerHeight;
    width = innerWidth; height = innerHeight;
    const ratio = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    radius = Math.max(32, Math.min(68, width * .055));
    if (!pointerSeen) {
      const target = document.querySelector(".flow-window");
      const bounds = target && target.getBoundingClientRect();
      cx = bounds ? bounds.left + bounds.width / 2 : width * .72;
      cy = bounds ? Math.max(radius + 5, Math.min(height - radius - 5, bounds.top + bounds.height / 2)) : height * .4;
    } else { cx *= width / oldWidth; cy *= height / oldHeight; }
    particles = Array.from({ length: Math.min(coarse.matches ? 320 : 1050, Math.max(220, Math.round(width * height / 1500))) }, () => particle(true));
    clear(); sync();
  }
  window.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;
    pointerSeen = true; cx = event.clientX; cy = event.clientY;
    if (paused()) staticField();
  }, { passive: true });
  window.addEventListener("resize", resize, { passive: true });
  document.addEventListener("visibilitychange", sync);
  reducedMotion.addEventListener("change", sync);
  button.addEventListener("click", () => {
    userPaused = !userPaused;
    try { sessionStorage.setItem("portfolio-flow-paused", String(userPaused)); } catch (_) { /* Storage is optional. */ }
    sync();
  });
  resize();
})();
