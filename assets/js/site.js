/* 30 RaceTech site: header and the drawings on the detail pages (2-stroke engine, fork and
   shock cutaway, track profiles). No libraries. */
(() => {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const C = {
    brand: '#e8102a', front: '#3da5ff', rear: '#ff8a1f', good: '#5adc78', damp: '#ffc428', closed: '#ff5046',
    mute: '#8a8f98', text: '#e8eaef', wall: '#5b616e', wallDark: '#363a44', inside: '#14161c', chrome: '#d9dde4',
    oil: '#a8741e', dirt: '#3a2a1a', ground: '#8a6a45', warn: '#e0a030',
  };

  // ------------------------------------------------------------------ page chrome
  const header = document.querySelector('.site-header');
  const onScroll = () => header && header.classList.toggle('scrolled', window.scrollY > 10);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  const toggle = document.querySelector('.nav-toggle');
  if (toggle) toggle.addEventListener('click', () => document.querySelector('.nav').classList.toggle('open'));
  // close the "Open in browser" menu on a click outside it or on Escape
  const appMenu = document.querySelector('.app-menu');
  if (appMenu) {
    document.addEventListener('click', e => { if (!appMenu.contains(e.target)) appMenu.open = false; });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') appMenu.open = false; });
  }
  document.querySelectorAll('[data-year]').forEach(e => { e.textContent = new Date().getFullYear(); });

  // ------------------------------------------------------------------ helpers
  const el = (tag, attrs = {}, parent) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  };
  const set = (e, attrs) => { for (const k in attrs) e.setAttribute(k, attrs[k]); };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  // A drawing with data-live moves (on the detail pages): fn(dt, t) every frame while it is on
  // screen. Otherwise, and when the system asks for reduced motion, it shows one moment `at`,
  // after letting the model settle for `warm` seconds.
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isLive = (svg) => svg.hasAttribute('data-live') && !reduced;
  function animate(svg, fn, at = 0.62, warm = 0) {
    fn(0, at - warm - 0.02);
    for (let t = 0; t < warm; t += 1 / 60) fn(1 / 60, at - warm + t);
    fn(0.02, at);
    if (!isLive(svg)) return;
    let visible = false, last = 0, t = at, raf = 0;
    const frame = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      t += dt;
      fn(dt, t);
      if (visible) raf = requestAnimationFrame(frame);
    };
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible) { last = performance.now(); raf = requestAnimationFrame(frame); }
    }).observe(svg);
  }

  // A coil spring between two points, as a zigzag.
  function coilPath(x1, y1, x2, y2, halfW, turns) {
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
    let d = `M${x1},${y1}`;
    const n = turns * 2;
    for (let i = 1; i < n; i++) {
      const f = i / n, s = i % 2 ? 1 : -1;
      d += ` L${x1 + dx * f + nx * halfW * s},${y1 + dy * f + ny * halfW * s}`;
    }
    return d + ` L${x2},${y2}`;
  }

  // ------------------------------------------------------------------ 2-stroke engine
  function engineAnim(svg) {
    const cx = 230, cy = 372, r = 48, l = 168, pistonH = 66, bore = 112;
    const crownY = (deg) => {
      const a = deg * Math.PI / 180;
      return cy - (r * Math.cos(a) + Math.sqrt(l * l - r * r * Math.sin(a) * Math.sin(a))) - 28;
    };
    const EO = 86, TO = 93.5, SPARK = 342;
    const exTop = crownY(EO), trTop = crownY(TO), bdc = crownY(180);
    const wallL = cx - bore / 2, wallR = cx + bore / 2, top = crownY(0) - 18;

    const defs = el('defs', {}, svg);
    const fl = el('radialGradient', { id: 'flash' }, defs);
    el('stop', { offset: 0, 'stop-color': '#fff6c0' }, fl);
    el('stop', { offset: 0.35, 'stop-color': '#ffb02e' }, fl);
    el('stop', { offset: 1, 'stop-color': 'rgba(232,16,42,0)' }, fl);
    const pg = el('linearGradient', { id: 'wave', x1: 0, x2: 1 }, defs);
    el('stop', { offset: 0, 'stop-color': 'rgba(255,138,31,0)' }, pg);
    el('stop', { offset: 0.5, 'stop-color': 'rgba(255,138,31,0.85)' }, pg);
    el('stop', { offset: 1, 'stop-color': 'rgba(255,138,31,0)' }, pg);

    // Exhaust pipe (expansion chamber).
    const pipeY = (exTop + bdc) / 2;
    const pipe = `M${wallR},${exTop} L360,${pipeY - 16} L410,${pipeY - 30} L470,${pipeY - 50} L540,${pipeY - 50} L575,${pipeY - 14}
                  L600,${pipeY - 8} L600,${pipeY + 8} L575,${pipeY + 14} L540,${pipeY + 50} L470,${pipeY + 50} L410,${pipeY + 30}
                  L360,${pipeY + 16} L${wallR},${bdc + 6} Z`;
    const clip = el('clipPath', { id: 'pipeclip' }, defs);
    el('path', { d: pipe }, clip);
    el('path', { d: pipe, fill: '#1a1c22', stroke: C.wall, 'stroke-width': 3 }, svg);
    const wave = el('rect', { y: pipeY - 55, height: 110, width: 70, fill: 'url(#wave)', 'clip-path': 'url(#pipeclip)' }, svg);

    // Crankcase, transfer duct, intake.
    el('circle', { cx, cy, r: 86, fill: C.inside, stroke: C.wall, 'stroke-width': 5 }, svg);
    const caseFill = el('circle', { cx, cy, r: 83, fill: C.good, opacity: 0.15 }, svg);
    const transfer = `M${cx - 70},${cy - 40} L${wallL - 28},${cy - 90} L${wallL - 28},${trTop + 20} Q${wallL - 28},${trTop} ${wallL},${trTop}`;
    el('path', { d: transfer, fill: 'none', stroke: C.wallDark, 'stroke-width': 22, 'stroke-linejoin': 'round' }, svg);
    el('path', { d: transfer, fill: 'none', stroke: C.inside, 'stroke-width': 14, 'stroke-linejoin': 'round' }, svg);
    const intake = `M20,${cy + 30} L${cx - 70},${cy + 30}`;
    el('path', { d: intake, stroke: C.wallDark, 'stroke-width': 34, fill: 'none' }, svg);
    el('path', { d: intake, stroke: C.inside, 'stroke-width': 24, fill: 'none' }, svg);
    const reed = el('line', { stroke: C.front, 'stroke-width': 3, 'stroke-linecap': 'round' }, svg);
    const carb = el('rect', { x: 40, y: cy + 4, width: 46, height: 52, rx: 6, fill: '#22252d', stroke: C.wall, 'stroke-width': 2 }, svg);
    void carb;

    // Cylinder.
    el('rect', { x: wallL, y: top, width: bore, height: bdc + 20 - top, fill: C.inside }, svg);
    const charge = el('rect', { x: wallL + 2, width: bore - 4, fill: C.good, opacity: 0.0 }, svg);
    const flash = el('circle', { cx, cy: top + 22, r: 70, fill: 'url(#flash)', opacity: 0 }, svg);
    el('rect', { x: wallL - 12, y: top, width: 12, height: trTop - top, fill: C.wall }, svg);
    el('rect', { x: wallL - 12, y: trTop + 22, width: 12, height: bdc + 30 - trTop - 22, fill: C.wall }, svg);
    el('rect', { x: wallR, y: top, width: 12, height: exTop - top, fill: C.wall }, svg);
    el('rect', { x: wallR, y: bdc + 6, width: 12, height: 24, fill: C.wall }, svg);
    el('path', { d: `M${wallL - 16},${top} Q${cx},${top - 40} ${wallR + 16},${top} L${wallR + 16},${top - 6} Q${cx},${top - 52} ${wallL - 16},${top - 6} Z`, fill: C.wall }, svg);
    el('rect', { x: cx - 5, y: top - 56, width: 10, height: 20, fill: '#c9ccd3' }, svg);
    el('rect', { x: cx - 8, y: top - 40, width: 16, height: 12, fill: C.wall }, svg);
    const spark = el('circle', { cx, cy: top - 22, r: 5, fill: '#fff', opacity: 0 }, svg);

    // Particles.
    const parts = el('g', {}, svg);
    const dots = (n, col, rad) => Array.from({ length: n }, () => el('circle', { r: rad, fill: col, opacity: 0 }, parts));
    const exDots = dots(16, C.rear, 3), trDots = dots(14, C.good, 2.6), inDots = dots(10, '#7fd0ff', 2.6);

    // Piston, rod, crank.
    const crank = el('g', {}, svg);
    el('circle', { r: 62, fill: '#2a2d35', stroke: C.wall, 'stroke-width': 3 }, crank);
    el('path', { d: 'M-58,14 A60,60 0 0,0 58,14 L30,10 A32,32 0 0,1 -30,10 Z', fill: '#3a3f4b' }, crank);
    el('circle', { r: 10, fill: C.wall }, crank);
    const rod = el('line', { stroke: '#9aa0ab', 'stroke-width': 14, 'stroke-linecap': 'round' }, svg);
    const pin = el('circle', { r: 8, fill: C.wallDark, stroke: '#9aa0ab', 'stroke-width': 2 }, svg);
    const piston = el('g', {}, svg);
    el('rect', { x: -bore / 2 + 3, y: 0, width: bore - 6, height: pistonH, rx: 4, fill: '#b9a08a' }, piston);
    el('rect', { x: -bore / 2 + 3, y: 8, width: bore - 6, height: 3, fill: '#6b5a4c' }, piston);
    el('rect', { x: -bore / 2 + 3, y: 16, width: bore - 6, height: 3, fill: '#6b5a4c' }, piston);
    const crankPin = el('circle', { r: 9, fill: '#c9ccd3' }, svg);

    // Timing wheel.
    const tw = { x: 520, y: 380, R: 50 };
    const arc = (a0, a1, rr) => {
      const p = (a) => [tw.x + rr * Math.sin(a * Math.PI / 180), tw.y - rr * Math.cos(a * Math.PI / 180)];
      const [x0, y0] = p(a0), [x1, y1] = p(a1);
      return `M${x0},${y0} A${rr},${rr} 0 ${a1 - a0 > 180 ? 1 : 0},1 ${x1},${y1}`;
    };
    el('circle', { cx: tw.x, cy: tw.y, r: tw.R + 10, fill: '#111318', stroke: '#262a34' }, svg);
    el('path', { d: arc(EO, 360 - EO, tw.R), stroke: C.rear, 'stroke-width': 7, fill: 'none' }, svg);
    el('path', { d: arc(TO, 360 - TO, tw.R - 10), stroke: C.good, 'stroke-width': 7, fill: 'none' }, svg);
    el('path', { d: arc(-75, 55, tw.R - 20), stroke: C.front, 'stroke-width': 7, fill: 'none' }, svg);
    const sp = [tw.x + (tw.R + 8) * Math.sin(SPARK * Math.PI / 180), tw.y - (tw.R + 8) * Math.cos(SPARK * Math.PI / 180)];
    el('line', { x1: tw.x + (tw.R - 26) * Math.sin(SPARK * Math.PI / 180), y1: tw.y - (tw.R - 26) * Math.cos(SPARK * Math.PI / 180), x2: sp[0], y2: sp[1], stroke: C.brand, 'stroke-width': 3 }, svg);
    const needle = el('line', { x1: tw.x, y1: tw.y, stroke: '#fff', 'stroke-width': 2.5, 'stroke-linecap': 'round' }, svg);
    el('circle', { cx: tw.x, cy: tw.y, r: 4, fill: '#fff' }, svg);
    const lbl = (x, y, t) => { const e = el('text', { x, y, 'font-size': 10, 'font-weight': 700, fill: C.mute, 'text-anchor': 'middle', 'letter-spacing': 1 }, svg); e.textContent = t; };
    lbl(tw.x, tw.y - tw.R - 16, 'TDC');
    lbl(tw.x, tw.y + tw.R + 24, 'BDC');

    const phase = el('text', { x: 20, y: 30, 'font-size': 17, 'font-weight': 800, 'font-style': 'italic', fill: C.text }, svg);
    const sub = el('text', { x: 20, y: 50, 'font-size': 12, fill: C.mute }, svg);

    const along = (pts, f) => {   // point at fraction f along a polyline
      let total = 0; const seg = [];
      for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); total += d; }
      let left = f * total;
      for (let i = 0; i < seg.length; i++) {
        if (left <= seg[i]) { const t = left / seg[i]; return [lerp(pts[i][0], pts[i + 1][0], t), lerp(pts[i][1], pts[i + 1][1], t)]; }
        left -= seg[i];
      }
      return pts[pts.length - 1];
    };
    const exPath = [[cx + 20, (exTop + bdc) / 2 - 20], [wallR + 10, pipeY], [400, pipeY], [520, pipeY + 10], [598, pipeY]];
    const trPath = [[cx - 60, cy - 30], [wallL - 28, cy - 90], [wallL - 28, trTop + 12], [wallL + 20, trTop + 4], [cx + 10, top + 40]];
    const inPath = [[20, cy + 30], [cx - 90, cy + 30], [cx - 40, cy + 10], [cx, cy - 30]];

    animate(svg, (dt, t) => {
      const deg = (t * 150) % 360;   // slow motion: 2.4 s a turn
      const a = deg * Math.PI / 180;
      const pinPt = [cx + r * Math.sin(a), cy - r * Math.cos(a)];
      const cy0 = crownY(deg), pinY = cy0 + 28;
      set(crank, { transform: `translate(${cx},${cy}) rotate(${deg})` });
      set(crankPin, { cx: pinPt[0], cy: pinPt[1] });
      set(rod, { x1: pinPt[0], y1: pinPt[1], x2: cx, y2: pinY });
      set(pin, { cx, cy: pinY });
      set(piston, { transform: `translate(${cx},${cy0})` });
      set(needle, { x2: tw.x + (tw.R - 4) * Math.sin(a), y2: tw.y - (tw.R - 4) * Math.cos(a) });

      const exOpen = deg > EO && deg < 360 - EO, trOpen = deg > TO && deg < 360 - TO;
      const reedOpen = deg > 285 || deg < 55;
      const burn = deg < EO ? 1 - deg / EO : 0;
      set(flash, { opacity: (deg > SPARK - 2 || deg < 40) ? (deg > SPARK - 2 ? 0.9 : 0.9 * (1 - deg / 40)) : 0 });
      set(spark, { opacity: deg > SPARK - 4 && deg < SPARK + 10 ? 1 : 0 });
      set(charge, { y: top, height: Math.max(0, cy0 - top), fill: burn > 0 ? '#ff6a2a' : exOpen && !trOpen ? '#8a7a70' : C.good,
                    opacity: burn > 0 ? 0.25 + 0.35 * burn : exOpen && !trOpen ? 0.3 : trOpen ? 0.35 : 0.3 + 0.25 * ((deg - 270) / 72) });
      set(caseFill, { opacity: reedOpen ? 0.22 : 0.12 });
      const rl = reedOpen ? 14 : 0;
      set(reed, { x1: cx - 74, y1: cy + 16, x2: cx - 74 + 22, y2: cy + 16 + 18 - rl });

      // Pressure wave out and back along the pipe.
      const wf = deg >= EO && deg < 290 ? (deg - EO) / (290 - EO) : -1;
      const wx = wf < 0 ? -200 : wf < 0.55 ? lerp(wallR, 560, wf / 0.55) : lerp(560, wallR + 10, (wf - 0.55) / 0.45);
      set(wave, { x: wx - 35, opacity: wf < 0 ? 0 : 1 });

      const flow = (list, path, on, speed) => list.forEach((d, i) => {
        if (!on) { set(d, { opacity: 0 }); return; }
        const f = ((i / list.length) + t * speed) % 1;
        const [x, y] = along(path, f);
        set(d, { cx: x, cy: y, opacity: 0.9 });
      });
      flow(exDots, exPath, exOpen, 0.7);
      flow(trDots, trPath, trOpen, 0.9);
      flow(inDots, inPath, reedOpen, 0.6);

      let name, what;
      if (deg < 6 || deg > 354) { name = 'TDC · IGNITION'; what = 'the spark lights the charge just before the top'; }
      else if (deg < EO) { name = 'POWER'; what = 'burning gas pushes the piston down'; }
      else if (deg < TO) { name = 'EXHAUST OPENS'; what = 'blowdown: a pressure wave runs down the pipe'; }
      else if (deg < 180) { name = 'TRANSFER · SCAVENGING'; what = 'the crankcase pushes fresh charge up the transfers'; }
      else if (deg < 360 - TO) { name = 'BDC · SCAVENGING'; what = 'fresh charge sweeps out the burnt gas'; }
      else if (deg < 360 - EO) { name = 'TRANSFER CLOSES'; what = 'the returning wave pushes escaping charge back in'; }
      else if (deg < SPARK) { name = 'COMPRESSION'; what = 'the reed opens: the crankcase fills from the carb'; }
      else { name = 'SPARK'; what = 'ignition timing, before TDC'; }
      phase.textContent = name;
      sub.textContent = `${Math.round(deg)}° after TDC · ${what}`;
    }, 0.8);
  }

  // ------------------------------------------------------------------ fork and shock cutaway
  function suspAnim(svg) {
    // Travel through a landing and some braking bumps (0..1), front and rear.
    const resp = (t) => t <= 0 ? 0 : Math.exp(-3.2 * t) * Math.sin(2 * Math.PI * t / 1.25);
    let peak = 0;
    for (let t = 0; t < 1; t += 0.005) peak = Math.max(peak, resp(t));
    const travelAt = (t, amp, delay) => {
      const P = 5.2, u = ((t % P) + P) % P - delay;
      let x = 0.25 + amp * resp(u - 0.3) / peak;
      if (u > 2.8 && u < 4.6) x += 0.09 * Math.pow(Math.sin(Math.PI * (u - 2.8) / 0.3), 2);
      return clamp(x, 0, 1);
    };

    const stackPath = (cx, y, hw, dir, open, n) => {   // shims as curves; the edges bend away from the port
      let d = '';
      for (let i = 0; i < n; i++) {
        const w = hw * (1 - i * 0.14), yy = y + dir * i * 3.2, bend = dir * open * 9 * (1 - i * 0.12);
        d += `M${cx - w},${yy + bend} Q${cx},${yy - dir * open * 1.5} ${cx + w},${yy + bend} `;
      }
      return d;
    };
    const plate = (cx, y, hw, lift) => `M${cx - hw},${y + lift} L${cx - hw * 0.25},${y + lift} M${cx + hw * 0.25},${y + lift} L${cx + hw},${y + lift}`;

    const mkRing = () => {
      const g = el('g', {}, svg);
      const halo = el('circle', { r: 11, fill: 'none', 'stroke-width': 6, opacity: 0.25 }, g);
      const ring = el('circle', { r: 6.5, fill: 'none', 'stroke-width': 2 }, g);
      return (x, y, st) => {
        const col = st === 'free' ? C.good : st === 'damp' ? C.damp : st === 'closed' ? C.closed : '#6e7480';
        set(g, { transform: `translate(${x},${y})` });
        set(ring, { stroke: col });
        set(halo, { stroke: col, opacity: st === 'idle' ? 0 : 0.3 });
      };
    };
    const dotsG = (n, r) => Array.from({ length: n }, () => el('circle', { r, opacity: 0 }, svg));
    const along = (pts, f) => {
      let total = 0; const seg = [];
      for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); total += d; }
      let left = f * total;
      for (let i = 0; i < seg.length; i++) {
        if (left <= seg[i]) { const t = left / seg[i]; return [lerp(pts[i][0], pts[i + 1][0], t), lerp(pts[i][1], pts[i + 1][1], t)]; }
        left -= seg[i];
      }
      return pts[pts.length - 1];
    };
    const flow = (list, path, alpha, phase, col) => list.forEach((d, i) => {
      if (alpha < 0.05) { set(d, { opacity: 0 }); return; }
      let f = ((i / list.length) + phase) % 1;
      if (f < 0) f += 1;
      const [x, y] = along(path, f);
      set(d, { cx: x, cy: y, fill: col, opacity: alpha });
    });
    const text = (x, y, size, col, weight = 700, anchor = 'start') => el('text', { x, y, 'font-size': size, 'font-weight': weight, fill: col, 'text-anchor': anchor }, svg);
    const gaugeG = (x, y, col) => {
      el('rect', { x, y, width: 200, height: 7, rx: 3, fill: '#262a34' }, svg);
      el('rect', { x: x + 200 * 0.88, y, width: 200 * 0.12, height: 7, fill: 'rgba(224,160,48,0.3)' }, svg);
      const bar = el('rect', { x, y: y + 0.5, height: 6, rx: 3, fill: col }, svg);
      const label = text(x + 210, y + 7, 11, col);
      return (f) => {
        set(bar, { width: (200 * f).toFixed(1), fill: f > 0.88 ? C.warn : col });
        label.textContent = `${Math.round(f * 100)} % used`;
      };
    };

    // ---- shock (left)
    const sx = 140, S = 120;
    text(20, 26, 15, C.rear, 800).textContent = 'SHOCK';
    const shockState = text(20, 46, 12, C.text);
    const shockGauge = gaugeG(20, 58, C.rear);
    const bodyTop = 100, bodyBot = 280;
    el('rect', { x: sx - 30, y: bodyTop, width: 60, height: bodyBot - bodyTop, fill: C.inside }, svg);
    el('rect', { x: sx - 27, y: bodyTop + 14, width: 54, height: bodyBot - bodyTop - 14, fill: C.oil, opacity: 0.35 }, svg);
    const shockPress = el('rect', { x: sx - 27, width: 54, fill: '#ff3c28', opacity: 0 }, svg);
    el('rect', { x: sx - 34, y: bodyTop - 14, width: 160, height: 22, rx: 6, fill: C.wallDark }, svg);
    el('rect', { x: sx, y: bodyTop - 7, width: 112, height: 8, fill: C.oil, opacity: 0.5 }, svg);
    el('rect', { x: sx - 34, y: bodyTop, width: 4, height: bodyBot - bodyTop, fill: C.wall }, svg);
    el('rect', { x: sx + 30, y: bodyTop, width: 4, height: bodyBot - bodyTop, fill: C.wall }, svg);
    el('rect', { x: sx - 34, y: bodyBot - 6, width: 68, height: 10, fill: C.wall }, svg);
    el('circle', { cx: sx, cy: bodyTop - 26, r: 13, fill: C.wall }, svg);
    el('circle', { cx: sx, cy: bodyTop - 26, r: 6, fill: '#0b0c10' }, svg);
    const resX = sx + 100;
    el('rect', { x: resX - 16, y: bodyTop, width: 32, height: 170, fill: C.inside, stroke: C.wall, 'stroke-width': 3 }, svg);
    const resOil = el('rect', { x: resX - 13, y: bodyTop + 2, width: 26, fill: C.oil, opacity: 0.4 }, svg);
    const gas = el('rect', { x: resX - 13, width: 26, fill: '#4f8fd0' }, svg);
    const ifp = el('rect', { x: resX - 13, width: 26, height: 7, fill: C.wall }, svg);
    const gasT = text(resX, bodyTop + 190, 11, '#8cc8ff', 700, 'middle');
    const shaft = el('rect', { x: sx - 6, width: 12, fill: C.chrome }, svg);
    const rubber = el('rect', { x: sx - 16, width: 32, rx: 4, fill: '#24262c' }, svg);
    const clevis = el('rect', { x: sx - 22, width: 44, height: 34, rx: 6, fill: C.wallDark }, svg);
    const sPiston = el('rect', { x: sx - 27, width: 54, height: 12, fill: C.wall }, svg);
    const sComp = el('path', { fill: 'none', stroke: '#ffb070', 'stroke-width': 2.2 }, svg);
    const sReb = el('path', { fill: 'none', stroke: '#8cc8ff', 'stroke-width': 2.2 }, svg);
    const sSpring = el('path', { fill: 'none', stroke: 'rgba(255,138,31,0.7)', 'stroke-width': 3, 'stroke-linejoin': 'round' }, svg);
    el('rect', { x: sx - 52, y: bodyTop + 24, width: 104, height: 6, fill: '#7a4a1a' }, svg);
    const sPlate = el('rect', { x: sx - 52, width: 104, height: 6, fill: '#7a4a1a' }, svg);
    const sDots1 = dotsG(8, 2.6), sDots2 = dotsG(8, 2.6);
    const rS1 = mkRing(), rS2 = mkRing(), rS3 = mkRing(), rS4 = mkRing();

    // ---- fork (right)
    const fx = 470, T = 150;
    text(330, 26, 15, C.front, 800).textContent = 'FORK';
    const forkState = text(330, 46, 12, C.text);
    const forkGauge = gaugeG(330, 58, C.front);
    const outerTop = 86, outerBot = 270;
    el('rect', { x: fx - 40, y: outerTop, width: 80, height: outerBot - outerTop, fill: C.inside }, svg);
    const air = el('rect', { x: fx - 36, y: outerTop + 14, width: 72, fill: '#4f8fd0' }, svg);
    const forkOil = el('rect', { x: fx - 36, width: 72, fill: C.oil, opacity: 0.35 }, svg);
    const inner = el('rect', { x: fx - 32, width: 64, fill: 'none', stroke: '#c9a64a', 'stroke-width': 4 }, svg);
    const innerOil = el('rect', { x: fx - 30, width: 60, fill: C.oil, opacity: 0.25 }, svg);
    el('rect', { x: fx - 44, y: outerTop, width: 6, height: outerBot - outerTop, fill: C.wall }, svg);
    el('rect', { x: fx + 38, y: outerTop, width: 6, height: outerBot - outerTop, fill: C.wall }, svg);
    el('rect', { x: fx - 44, y: outerTop - 12, width: 88, height: 18, rx: 5, fill: C.wall }, svg);
    el('rect', { x: fx - 45, y: outerBot - 6, width: 90, height: 6, fill: C.front }, svg);
    const cartTop = outerTop + 6, cartBot = 300;
    el('rect', { x: fx - 16, y: cartTop, width: 32, height: cartBot - cartTop, fill: '#2a1d0e' }, svg);
    const forkPress = el('rect', { x: fx - 16, width: 32, fill: '#ff3c28', opacity: 0 }, svg);
    el('rect', { x: fx - 19, y: cartTop, width: 3, height: cartBot - cartTop, fill: C.wall }, svg);
    el('rect', { x: fx + 16, y: cartTop, width: 3, height: cartBot - cartTop, fill: C.wall }, svg);
    const baseY = cartTop + 26;
    el('rect', { x: fx - 16, y: baseY - 5, width: 32, height: 10, fill: C.wall }, svg);
    const fComp = el('path', { fill: 'none', stroke: '#ffb070', 'stroke-width': 2 }, svg);
    const fRefill = el('path', { fill: 'none', stroke: '#c9ccd3', 'stroke-width': 2 }, svg);
    const rodF = el('rect', { x: fx - 4, width: 8, fill: C.chrome }, svg);
    const fPiston = el('rect', { x: fx - 16, width: 32, height: 10, fill: C.wall }, svg);
    const fReb = el('path', { fill: 'none', stroke: '#8cc8ff', 'stroke-width': 2 }, svg);
    const fMid = el('path', { fill: 'none', stroke: '#c9ccd3', 'stroke-width': 2 }, svg);
    const foot = el('rect', { x: fx - 38, width: 76, height: 44, rx: 8, fill: C.wallDark }, svg);
    const axle = el('circle', { r: 11, fill: '#0b0c10' }, svg);
    const fDots1 = dotsG(8, 2.4), fDots2 = dotsG(8, 2.4);
    const rF1 = mkRing(), rF2 = mkRing(), rF3 = mkRing(), rF4 = mkRing();
    const airT = text(fx - 52, outerTop + 40, 11, '#8cc8ff', 700, 'end');

    let prevF = 0.25, prevR = 0.25;
    animate(svg, (dt, t) => {
      const xF = travelAt(t, 0.62, 0), xR = travelAt(t, 0.58, 0.06);
      const vF = dt > 0 ? (xF - prevF) / dt : 0, vR = dt > 0 ? (xR - prevR) / dt : 0;
      prevF = xF; prevR = xR;
      const knee = 0.5;   // travel/s where the stacks start to open

      const state = (v) => {
        const a = Math.abs(v), mps = a * 0.3;
        if (a < 0.05) return ['still', C.mute, 0];
        const hs = a > knee;
        return [`${v > 0 ? 'COMPRESSING' : 'REBOUNDING'} ${mps.toFixed(2)} m/s · ${hs ? 'stack open' : 'bleed'}`,
                v > 0 ? C.rear : C.front, clamp((a - knee) / (2 * knee), 0, 1)];
      };

      // Shock.
      {
        const [txt, col, open] = state(vR);
        shockState.textContent = txt;
        set(shockState, { fill: col });
        shockGauge(xR);
        const py = 250 - xR * S, clevY = py + 160;
        const comp = vR > 0.05, reb = vR < -0.05;
        set(sPiston, { y: py - 6 });
        set(shaft, { y: py, height: clevY - py });
        set(clevis, { y: clevY });
        const rubTop = Math.max(bodyBot + 4, clevY - 40);
        set(rubber, { y: rubTop, height: clevY - rubTop, fill: clevY - 40 < bodyBot + 4 ? '#b07a20' : '#24262c' });
        set(sPlate, { y: clevY - 6 });
        set(sSpring, { d: coilPath(sx, bodyTop + 30, sx, clevY - 6, 46, 7) });
        set(sComp, { d: stackPath(sx, py + 8, 22, 1, comp ? open : 0, 4) });
        set(sReb, { d: stackPath(sx, py - 8, 20, -1, reb ? open : 0, 4) });
        const ifpY = bodyTop + 70 + xR * 60;
        set(resOil, { height: ifpY - bodyTop - 2 });
        set(ifp, { y: ifpY });
        set(gas, { y: ifpY + 7, height: bodyTop + 168 - ifpY - 7, opacity: 0.25 + xR * 0.45 });
        gasT.textContent = `N₂ ${(10 + xR * 3).toFixed(1)} bar`;
        set(shockPress, comp ? { y: bodyTop + 14, height: Math.max(0, py - 6 - bodyTop - 14), opacity: clamp(Math.abs(vR) / 3, 0.05, 0.45) }
                             : reb ? { y: py + 6, height: Math.max(0, bodyBot - 8 - py - 6), opacity: clamp(Math.abs(vR) / 3, 0.05, 0.45) } : { opacity: 0 });
        const ph = xR * 6;
        flow(sDots1, comp ? [[sx - 14, py - 40], [sx - 14, py + 36]] : [[sx - 14, py + 36], [sx - 14, py - 40]], comp || reb ? 0.9 : 0, comp ? ph : -ph, comp ? '#ffb070' : '#8cc8ff');
        flow(sDots2, comp ? [[sx, bodyTop + 20], [sx, bodyTop - 3], [resX, bodyTop - 3], [resX, ifpY - 6]]
                          : [[resX, ifpY - 6], [resX, bodyTop - 3], [sx, bodyTop - 3], [sx, bodyTop + 20]], comp || reb ? 0.9 : 0, comp ? ph : -ph, comp ? '#ffb070' : '#8cc8ff');
        rS1(sx + 30, py + 14, comp ? 'damp' : reb ? 'closed' : 'idle');
        rS2(sx - 30, py - 14, reb ? 'damp' : comp ? 'closed' : 'idle');
        rS3(resX, bodyTop + 6, comp ? 'closed' : reb ? 'free' : 'idle');
        rS4(resX + 22, ifpY + 3, comp || reb ? 'free' : 'idle');
      }

      // Fork.
      {
        const [txt, col, open] = state(vF);
        forkState.textContent = txt;
        set(forkState, { fill: col });
        forkGauge(xF);
        const footTop = 400 - xF * T, py = footTop - 120, innerTop = footTop - 210;
        const comp = vF > 0.05, reb = vF < -0.05;
        const lvl = 170 - xF * 46;
        set(air, { height: lvl - outerTop - 14, opacity: 0.2 + xF * 0.5 });
        set(forkOil, { y: lvl, height: outerBot - lvl });
        set(inner, { y: innerTop, height: footTop - innerTop });
        set(innerOil, { y: Math.max(lvl, innerTop), height: footTop - Math.max(lvl, innerTop) });
        set(foot, { y: footTop });
        set(axle, { cx: fx, cy: footTop + 24 });
        set(rodF, { y: py, height: footTop - py });
        set(fPiston, { y: py - 5 });
        set(fReb, { d: stackPath(fx, py - 7, 13, -1, reb ? open : 0, 4) });
        set(fMid, { d: plate(fx, py + 7, 15, comp ? 3 : 0) });
        set(fComp, { d: stackPath(fx, baseY - 7, 13, -1, comp ? open : 0, 4) });
        set(fRefill, { d: plate(fx, baseY + 7, 15, reb ? 3 : 0) });
        airT.textContent = `air ${(0.4 + Math.pow(xF, 2.2) * 1.6).toFixed(2)} bar`;
        set(forkPress, comp ? { y: baseY + 6, height: Math.max(0, py - 6 - baseY - 6), opacity: clamp(Math.abs(vF) / 3, 0.05, 0.45) }
                            : reb ? { y: py + 6, height: Math.max(0, cartBot - py - 6), opacity: clamp(Math.abs(vF) / 3, 0.05, 0.45) } : { opacity: 0 });
        const ph = xF * 6;
        flow(fDots1, comp ? [[fx - 9, baseY + 30], [fx - 9, baseY - 14], [fx - 26, outerTop + 20], [fx - 26, lvl + 40]]
                          : [[fx - 26, lvl + 40], [fx - 26, outerTop + 20], [fx - 9, baseY - 14], [fx - 9, baseY + 30]],
             comp || reb ? 0.9 : 0, comp ? ph : -ph, comp ? '#ffb070' : '#8cc8ff');
        flow(fDots2, comp ? [[fx + 9, py - 30], [fx + 9, py + 30]] : [[fx + 9, py + 30], [fx + 9, py - 30]], comp || reb ? 0.9 : 0, comp ? ph : -ph, comp ? '#ffb070' : '#8cc8ff');
        rF1(fx + 22, baseY - 9, comp ? 'damp' : 'idle');
        rF2(fx - 22, baseY + 9, comp ? 'closed' : reb ? 'free' : 'idle');
        rF3(fx - 22, py + 9, comp ? 'free' : reb ? 'closed' : 'idle');
        rF4(fx + 22, py - 9, reb ? 'damp' : 'idle');
      }
    }, 0.42);
  }

  // ------------------------------------------------------------------ small track profiles
  function trackProfile(svg) {
    const kind = svg.dataset.track, W = 300, base = 44;
    const h = (x) => {
      switch (kind) {
        case 'braking': return x > 30 && x < 270 ? 9 * Math.pow(Math.sin(Math.PI * (x - 30) / 30), 2) : 0;
        case 'whoops': return x > 20 && x < 280 ? 20 * Math.pow(Math.sin(Math.PI * (x - 20) / 65), 2) : 0;
        case 'flat': return x < 110 ? 34 : x < 120 ? 34 - (x - 110) * 3.4 : 0;
        case 'down': return x < 90 ? 40 : x < 230 ? Math.max(0, 40 - (x - 90) * 0.33) : 0;
        case 'edge': return x < 150 ? 0 : x < 156 ? (x - 150) * 2.2 : 13;
        case 'chop': return x > 20 && x < 290 ? (Math.floor((x - 20) / 12) % 2 ? 0 : 5) : 0;
      }
      return 0;
    };
    let d = '';
    for (let x = 0; x <= W; x += 2) d += (x ? ' L' : 'M') + x + ',' + (base - h(x)).toFixed(1);
    el('path', { d, class: 'ground' }, svg);
    const gw = el('circle', { r: 7 }, svg);
    if (kind === 'flat' || kind === 'down') {   // a dashed flight path for the jumps
      el('path', { d: kind === 'flat' ? 'M40,20 Q95,-6 150,36' : 'M40,10 Q90,-8 140,16', fill: 'none', stroke: '#5b616e', 'stroke-dasharray': '3 4' }, svg);
    }
    const place = (x) => {
      let y = base - h(x) - 7;
      if (kind === 'flat' && x > 40 && x < 150) y = lerp(20, 36, (x - 40) / 110) - 34 * Math.sin(Math.PI * (x - 40) / 110) * 0.6;
      if (kind === 'down' && x > 40 && x < 140) y = lerp(10, 16, (x - 40) / 100) - 22 * Math.sin(Math.PI * (x - 40) / 100);
      set(gw, { cx: x, cy: y });
    };
    place(kind === 'flat' ? 95 : kind === 'down' ? 85 : 150);
    if (!isLive(svg)) return;
    let x = 0, visible = false;
    const loop = () => {
      if (!visible) return;
      x = (x + 1.2) % W;
      place(x);
      requestAnimationFrame(loop);
    };
    new IntersectionObserver(([e]) => { const was = visible; visible = e.isIntersecting; if (visible && !was) requestAnimationFrame(loop); }).observe(svg);
  }

  document.querySelectorAll('svg[data-anim="engine"]').forEach(engineAnim);
  document.querySelectorAll('svg[data-anim="suspension"]').forEach(suspAnim);
  document.querySelectorAll('svg[data-track]').forEach(trackProfile);
})();
