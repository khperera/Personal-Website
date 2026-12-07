(function () {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  const colors = { green: "#345b40", orange: "#a66a29", gray: "#8c9990", grid: "#e4eae1", text: "#536358" };
  function element(tag, attrs, label) {
    const node = document.createElementNS(NS, tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    if (label) node.textContent = label;
    return node;
  }
  function axes(svg, loop) {
    svg.replaceChildren();
    for (let x = 40; x <= 600; x += 70) svg.append(element("line", { x1: x, y1: 25, x2: x, y2: 265, stroke: colors.grid }));
    for (let y = 50; y <= 250; y += 50) svg.append(element("line", { x1: 40, y1: y, x2: 600, y2: y, stroke: colors.grid }));
    svg.append(element("line", { x1: 40, y1: 150, x2: 600, y2: 150, stroke: colors.gray }));
    svg.append(element("text", { x: 600, y: 290, fill: colors.text, "text-anchor": "end", "font-size": 13 }, loop ? "Strain →" : "Time →"));
    if (loop) svg.append(element("text", { x: 40, y: 18, fill: colors.text, "font-size": 13 }, "Stress ↑"));
  }
  function line(svg, sample, color, width, dashed) {
    let d = "";
    for (let i = 0; i <= 400; i++) {
      const [x, y] = sample(i / 400);
      d += (i ? "L" : "M") + x.toFixed(2) + "," + y.toFixed(2);
    }
    const attrs = { d, fill: "none", stroke: color, "stroke-width": width, "stroke-linecap": "round", "stroke-linejoin": "round" };
    if (dashed) attrs["stroke-dasharray"] = "5 5";
    svg.append(element("path", attrs));
  }
  const phase = document.getElementById("phase");
  if (phase) {
    const wave = document.getElementById("wave-chart"), loop = document.getElementById("loop-chart");
    function renderPhase() {
      const degrees = Number(phase.value), delta = degrees * Math.PI / 180;
      document.getElementById("phase-value").textContent = degrees + "°";
      phase.setAttribute("aria-valuetext", degrees + " degrees");
      document.getElementById("phase-description").textContent = degrees === 0 ? "Ideal elastic limit: stress and strain are in phase." : degrees === 90 ? "Ideal viscous limit: stress leads strain by 90 degrees." : degrees < 45 ? "The elastic contribution is larger at this phase angle." : degrees > 45 ? "The viscous contribution is larger at this phase angle." : "Equal normalized elastic and viscous contributions.";
      axes(wave, false); axes(loop, true);
      line(wave, t => [40 + 560 * t, 150 - 90 * Math.sin(4 * Math.PI * t)], colors.green, 2.5);
      line(wave, t => [40 + 560 * t, 150 - 90 * Math.sin(4 * Math.PI * t + delta)], colors.orange, 2.5);
      line(loop, t => [320 + 115 * Math.sin(2 * Math.PI * t), 150 - 115 * Math.sin(2 * Math.PI * t + delta)], colors.green, 2.5);
    }
    phase.addEventListener("input", renderPhase); renderPhase();
  }
  const amplitude = document.getElementById("harmonic"), harmonicPhase = document.getElementById("harmonic-phase");
  if (amplitude && harmonicPhase) {
    const chart = document.getElementById("harmonic-chart");
    function renderHarmonic() {
      const a = Number(amplitude.value), degrees = Number(harmonicPhase.value), phi = degrees * Math.PI / 180;
      document.getElementById("harmonic-value").textContent = a.toFixed(2);
      document.getElementById("harmonic-phase-value").textContent = degrees + "°";
      amplitude.setAttribute("aria-valuetext", a.toFixed(2) + " relative to the fundamental");
      harmonicPhase.setAttribute("aria-valuetext", degrees + " degrees");
      axes(chart, false);
      line(chart, t => [40 + 560 * t, 150 - 66 * Math.sin(4 * Math.PI * t)], colors.orange, 1.7, true);
      line(chart, t => [40 + 560 * t, 150 - 66 * a * Math.sin(12 * Math.PI * t + phi)], colors.gray, 1.7, true);
      line(chart, t => [40 + 560 * t, 150 - 66 * (Math.sin(4 * Math.PI * t) + a * Math.sin(12 * Math.PI * t + phi))], colors.green, 2.8);
    }
    amplitude.addEventListener("input", renderHarmonic); harmonicPhase.addEventListener("input", renderHarmonic); renderHarmonic();
  }
})();
