const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* year */
$("#year").textContent = new Date().getFullYear();

/* nav: scrolled state, progress bar, active link */
const nav = $("#nav"), bar = $("#progress");
const links = $$("#navLinks a");
const targets = links.map((a) => $(a.getAttribute("href")));
function onScroll() {
  const y = window.scrollY;
  nav.classList.toggle("scrolled", y > 30);
  const h = document.documentElement.scrollHeight - innerHeight;
  bar.style.width = (h > 0 ? (y / h) * 100 : 0) + "%";
  let idx = 0;
  targets.forEach((t, n) => { if (t && t.getBoundingClientRect().top < innerHeight * 0.4) idx = n; });
  links.forEach((a, n) => a.classList.toggle("active", n === idx));
}
addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* mobile menu */
const burger = $("#burger"), menu = $("#navLinks");
burger.addEventListener("click", () => {
  burger.classList.toggle("open"); menu.classList.toggle("open");
});
links.forEach((a) => a.addEventListener("click", () => { burger.classList.remove("open"); menu.classList.remove("open"); }));

/* cursor glow */
const glow = $("#glow");
if (!reduce && matchMedia("(pointer: fine)").matches) {
  addEventListener("mousemove", (e) => { glow.style.left = e.clientX + "px"; glow.style.top = e.clientY + "px"; });
}

/* typed role */
const roles = ["Backend Software Engineer", "AI Systems Builder", "C# Game Engine & Mod Dev", "Python API Architect"];
const typed = $("#typed");
let ri = 0, ci = 0, del = false;
function type() {
  const word = roles[ri];
  typed.textContent = word.slice(0, ci);
  if (!del && ci < word.length) { ci++; setTimeout(type, 70); }
  else if (!del) { del = true; setTimeout(type, 1800); }
  else if (ci > 0) { ci--; setTimeout(type, 35); }
  else { del = false; ri = (ri + 1) % roles.length; setTimeout(type, 350); }
}
if (reduce) typed.textContent = roles[0]; else type();

/* scroll reveal + count-up */
function countUp(el) {
  const to = +el.dataset.to, suffix = el.dataset.suffix || "";
  if (reduce) { el.textContent = to + suffix; return; }
  const t0 = performance.now(), dur = 1600;
  (function tick(t) {
    const p = Math.min((t - t0) / dur, 1);
    el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))) + suffix;
    if (p < 1) requestAnimationFrame(tick);
  })(t0);
}
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in");
    $$(".count", e.target).forEach(countUp);
    io.unobserve(e.target);
  });
}, { threshold: 0.15 });
$$(".reveal").forEach((el, i) => {
  el.style.setProperty("--d", ((i % 4) * 0.08) + "s");
  io.observe(el);
});

/* card tilt */
if (!reduce && matchMedia("(pointer: fine)").matches) {
  $$("[data-tilt]").forEach((c) => {
    c.addEventListener("mousemove", (e) => {
      const r = c.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      c.style.setProperty("--ry", (x * 6).toFixed(2) + "deg");
      c.style.setProperty("--rx", (-y * 6).toFixed(2) + "deg");
    });
    c.addEventListener("mouseleave", () => { c.style.setProperty("--rx", "0deg"); c.style.setProperty("--ry", "0deg"); });
  });
}

/* copy email */
$("#copy").addEventListener("click", async (e) => {
  const b = e.currentTarget;
  try { await navigator.clipboard.writeText("pathakshreyas04@gmail.com"); b.textContent = "Copied ✓"; }
  catch { b.textContent = "Press Ctrl+C on the email"; }
  setTimeout(() => (b.textContent = "Copy email"), 2000);
});

/* hero: interactive node network */
(function () {
  const cv = $("#net"), ctx = cv.getContext("2d");
  let w, h, pts = [], mouse = { x: -999, y: -999 };
  const dpr = Math.min(devicePixelRatio || 1, 2);
  function size() {
    const r = cv.getBoundingClientRect();
    w = r.width; h = r.height; cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(95, (w * h) / 16000));
    pts = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35, r: Math.random() * 1.6 + .7 }));
  }
  size(); addEventListener("resize", size);
  cv.parentElement.addEventListener("mousemove", (e) => { const r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
  cv.parentElement.addEventListener("mouseleave", () => { mouse.x = mouse.y = -999; });
  let running = true;
  new IntersectionObserver((en) => { running = en[0].isIntersecting; if (running) frame(); }).observe(cv);
  function frame() {
    if (!running) return;
    ctx.clearRect(0, 0, w, h);
    for (const p of pts) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;
      const dx = mouse.x - p.x, dy = mouse.y - p.y, d = Math.hypot(dx, dy);
      if (d < 160) { p.x -= dx * 0.012; p.y -= dy * 0.012; }
    }
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      for (let j = i + 1; j < pts.length; j++) {
        const b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 130) { ctx.strokeStyle = `rgba(255,255,255,${0.16 * (1 - d / 130)})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
      }
      const dm = Math.hypot(a.x - mouse.x, a.y - mouse.y);
      if (dm < 190) { ctx.strokeStyle = `rgba(239,75,75,${0.7 * (1 - dm / 190)})`; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke(); }
      ctx.fillStyle = dm < 190 ? "#ef4b4b" : "rgba(255,255,255,.55)";
      ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, 6.283); ctx.fill();
    }
    if (!reduce) requestAnimationFrame(frame);
  }
  frame();
})();

/* touch devices: light up the item closest to the middle of the screen (stands in for hover) */
if (matchMedia("(hover: none)").matches) {
  const items = $$(".row, .card, .ach__list article, .footer__big");
  let ticking = false;
  function hot() {
    const mid = innerHeight * 0.5;
    let best = null, bestD = Infinity;
    items.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) { el.classList.remove("hot"); return; }
      const d = Math.abs(r.top + r.height / 2 - mid);
      if (d < bestD) { bestD = d; best = el; }
    });
    items.forEach((el) => {
      // one hot item per group so the page doesn't light up all at once
      el.classList.toggle("hot", el === best || (best && el !== best && sameGroupHot(el)));
    });
    ticking = false;
  }
  function sameGroupHot(el) {
    // allow one hot item per list/grid: rows, cards, achievements, footer
    const g = el.matches(".row") ? ".row" : el.matches(".card") ? ".card" : el.matches(".footer__big") ? ".footer__big" : ".ach__list article";
    const group = items.filter((x) => x.matches(g));
    let b = null, bd = Infinity;
    group.forEach((x) => {
      const r = x.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const d = Math.abs(r.top + r.height / 2 - innerHeight * 0.5);
      if (d < bd && d < innerHeight * 0.3) { bd = d; b = x; }
    });
    return b === el;
  }
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(hot); } }, { passive: true });
  hot();
}
