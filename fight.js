/* Two sword fighters duelling beside the logo */
(() => {
  const bar = document.querySelector('.bar'), brand = bar && bar.querySelector('.brand'); if (!brand) return;
  const cv = document.createElement('canvas'); cv.className = 'fight'; cv.setAttribute('aria-hidden', 'true'); brand.after(cv);
  const g = cv.getContext('2d'), INK = '#1a1433', SUN = '#ffc720', RAD = Math.PI / 180;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, reader = document.getElementById('reader');

  /* Pose: height above ground, lean, front arm (upper, lower), back arm, front leg (thigh, shin), back leg, sword, spin.
     Angles are degrees from straight down; positive is forwards. */
  const P = {
    guard: [0, 8, 45, 100, 20, 90, 38, 2, -22, -42, 142, 0],
    ready: [0, 14, 40, 92, 25, 85, 46, 0, -26, -52, 132, 0],
    runA:  [1, 22, -35, 20, 65, 115, 62, 5, -28, -85, -70, 0],
    runB:  [1, 22, -45, 5, 40, 100, -28, -85, 62, 5, -80, 0],
    wind:  [0, -10, 165, 205, 120, 165, 28, 0, -26, -40, 232, 0],
    slash: [0, 30, 72, 66, 30, 60, 62, 6, -40, -60, 58, 0],
    block: [0, -8, 80, 128, 62, 118, 34, 2, -30, -46, 186, 0],
    duck:  [0, 34, 45, 100, 25, 85, 98, -22, 30, -84, 118, 0],
    kick:  [0, -32, -25, 35, 45, 95, 102, 96, -10, -14, -30, 0],
    hit:   [2, -34, 70, 30, 95, 60, 50, 20, 20, -15, 60, 0],
    air:   [20, 12, 168, 200, 130, 170, 78, -10, -22, -88, 226, 0],
    tuck:  [17, 25, 60, 105, 60, 105, 105, 15, 92, 5, 90, 0],
    land:  [0, 30, 20, 70, -40, -20, 85, -20, 5, -75, 95, 0]
  };
  const pose = (n, spin) => { const p = P[n].slice(); p[11] = spin || 0; return p; };
  /* [time, place, pose, spin]: place is a share of the arena (w) plus pixels from the middle */
  const A = [
    [0, -1, 0, 'guard'], [.5, -1, 0, 'ready'], [.85, -1, 0, 'guard'], [1.05, -.6, -8, 'runA'], [1.22, -.3, -14, 'runB'], [1.42, 0, -21, 'wind'], [1.6, 0, -15, 'slash'], [1.85, 0, -17, 'slash'],
    [2.1, 0, -21, 'block'], [2.3, 0, -22, 'block'], [2.48, 0, -20, 'duck'], [2.72, 0, -18, 'duck'], [2.9, 0, -16, 'kick'], [3.1, 0, -16, 'kick'], [3.4, 0, -22, 'guard'], [4.3, 0, -24, 'ready'],
    [4.7, 0, -22, 'block'], [5, 0, -34, 'block'], [5.2, 0, -26, 'wind'], [5.34, 0, -17, 'slash'], [5.48, 0, -18, 'wind'], [5.62, 0, -14, 'slash'], [5.76, 0, -18, 'block'], [5.95, 0, -20, 'block'], [6.1, 0, -20, 'guard'],
    [6.24, 0, -26, 'hit'], [6.55, -.5, -20, 'tuck', -200], [6.8, -1, 0, 'land', -360], [6.8, -1, 0, 'land'], [7.1, -1, 0, 'guard'], [7.5, -1, 0, 'ready'], [7.7, -.6, 0, 'runA'], [7.85, -.1, 0, 'wind'], [7.98, .55, 0, 'slash'], [8.15, .95, 0, 'slash'], [9, 1, 0, 'slash'], [9.4, 1, 0, 'guard']
  ];
  const B = [
    [0, 1, 0, 'guard'], [.45, 1, 0, 'guard'], [.85, 1, 0, 'ready'], [1.05, .6, 8, 'runB'], [1.22, .3, 14, 'runA'], [1.45, 0, 20, 'guard'], [1.58, 0, 21, 'block'], [1.8, 0, 23, 'block'],
    [1.95, 0, 20, 'wind'], [2.1, 0, 15, 'slash'], [2.35, 0, 19, 'wind'], [2.58, 0, 13, 'slash'], [2.86, 0, 17, 'slash'], [2.96, 0, 24, 'hit'], [3.25, .5, 20, 'tuck', -210], [3.5, 1, 0, 'land', -360], [3.5, 1, 0, 'land'], [3.85, 1, 0, 'guard'],
    [4.05, .75, 4, 'runA'], [4.2, .5, 8, 'runB'], [4.48, .2, 20, 'air'], [4.68, 0, 19, 'slash'], [5, 0, 17, 'slash'], [5.2, 0, 19, 'guard'], [5.34, 0, 20, 'block'], [5.48, 0, 20, 'guard'], [5.62, 0, 22, 'block'], [5.7, 0, 20, 'wind'], [5.78, 0, 15, 'slash'], [5.98, 0, 17, 'guard'],
    [6.18, 0, 16, 'kick'], [6.4, 0, 16, 'kick'], [6.7, 0, 24, 'guard'], [7, 1, 0, 'ready'], [7.5, 1, 0, 'ready'], [7.7, .6, 0, 'runB'], [7.85, .1, 0, 'wind'], [7.98, -.55, 0, 'slash'], [8.15, -.95, 0, 'slash'], [9, -1, 0, 'slash'], [9.4, -1, 0, 'guard']
  ];
  const LEN = 9.4, CLASH = [1.6, 2.1, 4.68, 5.34, 5.62, 5.78, 7.92], POW = [[2.92, 10], [6.2, -10]];

  let W, H, k, dpr;
  const size = () => { dpr = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; k = H / 63; };
  const at = (keys, t) => {
    let i = 0; while (i < keys.length - 2 && keys[i + 1][0] <= t) i++;
    const a = keys[i], b = keys[i + 1], q = Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0] || 1)));
    const e = b[3] === 'slash' || b[3] === 'kick' ? q * q : q * q * (3 - 2 * q), pa = pose(a[3], a[4]), pb = pose(b[3], b[4]), reach = Math.max(18, Math.min(W / 2 / k - 24, 150));
    const x = n => n[1] * reach + n[2];
    return { x: x(a) + (x(b) - x(a)) * (a[3].startsWith('run') ? q : e), p: pa.map((v, j) => v + (pb[j] - v) * e) };
  };
  const step = (x, y, len, deg) => [x + Math.sin(deg * RAD) * len, y + Math.cos(deg * RAD) * len];
  const trails = [[], []], vel = [0, 0], was = [0, 0];
  /* Dust: [time, share of arena, pixels, size] */
  const DUST = [[.9, -1, 0, .7], [.9, 1, 0, .7], [1.42, 0, -24, .8], [1.42, 0, 24, .8], [3.5, 1, 0, 1.3], [4.66, 0, 20, 1.1], [4.95, 0, -34, .8], [6.8, -1, 0, 1.3], [7.52, -1, 0, 1], [7.52, 1, 0, 1], [8.1, .95, 0, 1.1], [8.1, -.95, 0, 1.1]];
  const reachOf = () => Math.max(18, Math.min(W / 2 / k - 24, 150));
  const fighter = (f, dir, band, trail, t, id, ghost) => {
    const b = Math.sin(t * 5.5); f.p[1] += b * 1.4; f.p[2] += b * 3; f.p[4] -= b * 3; f.p[6] += b * 1.5; f.p[8] -= b * 1.5; // breathing
    if (!ghost) { const d = (f.x - was[id]) * dir; was[id] = f.x; vel[id] += ((Math.abs(d) > 30 ? 0 : d) - vel[id]) * .2; }
    const p = f.p, leg = (a, b) => { const kn = step(0, 0, 10, a), ft = step(kn[0], kn[1], 10.5, b); return [[0, 0], kn, ft]; };
    const l1 = leg(p[6], p[7]), l2 = leg(p[8], p[9]), hip = -Math.max(l1[2][1], l2[2][1], l1[1][1], l2[1][1]) - p[0];
    const neck = step(0, 0, -15, -p[1]), arm = (a, b) => { const e = step(neck[0], neck[1] + 2, 7.5, a), h = step(e[0], e[1], 7.5, b); return [[neck[0], neck[1] + 2], e, h]; };
    const a1 = arm(p[2], p[3]), a2 = arm(p[4], p[5]), head = step(neck[0], neck[1], -6, -p[1] * .7), hand = a1[2], tip = step(hand[0], hand[1], 19, p[10]);
    if (!ghost) { g.fillStyle = 'rgba(26,20,51,.16)'; g.beginPath(); g.ellipse(f.x, -1, Math.max(5, 14 - f.p[0] * .3), 2, 0, 0, 7); g.fill(); }
    g.save(); g.translate(f.x, hip - 1.8); g.scale(dir, 1); g.translate(0, -7); g.rotate(p[11] * RAD); g.translate(0, 7);
    const m = g.getTransform(), w = (q) => { const o = m.transformPoint(new DOMPoint(q[0], q[1])); return [o.x / dpr, o.y / dpr]; };
    if (!ghost) { trail.push([w(step(hand[0], hand[1], 8, p[10])), w(tip)]); if (trail.length > 9) trail.shift(); }
    const line = (pts, width, col) => { g.lineWidth = width; g.strokeStyle = col; g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.stroke(); };
    line(a2, 3.6, INK); line(l2, 4.4, INK);
    line([hand, tip], 3.8, INK); line([step(hand[0], hand[1], 3, p[10]), tip], 1.5, '#fff');
    line([[0, 0], neck], 6.4, INK); line([step(0, 0, 3, -90), step(0, 0, 3, 90)], 3, band);
    line(l1, 4.4, INK); line(a1, 3.6, INK);
    g.fillStyle = INK; g.beginPath(); g.arc(head[0], head[1], 5.6, 0, 7); g.fill();
    line([[head[0] - 5, head[1] - 1.5], [head[0] + 5, head[1] - 1.5]], 2.6, band);
    const v = Math.max(-3, Math.min(3, vel[id])), s = Math.sin(t * 13) * (2 + Math.abs(v) * .5), lift = 3 - Math.abs(v) * 1.2; g.lineWidth = 2.4; g.beginPath(); g.moveTo(head[0] - 5, head[1] - 1.5); g.quadraticCurveTo(head[0] - 10 - v, head[1] - 4 + s, head[0] - 15 - v * 2.5, head[1] - 1 - s + lift); g.stroke(); g.lineWidth = 1.8; g.beginPath(); g.moveTo(head[0] - 5, head[1] - 1); g.quadraticCurveTo(head[0] - 9 - v, head[1] + 1 - s, head[0] - 12 - v * 2, head[1] + 4 + s * .6 + lift); g.stroke();
    g.restore();
  };
  const star = (x, y, r, n, fill, spin) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n + spin, q = i % 2 ? r * .55 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fillStyle = fill; g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke(); };
  const draw = (t, swap) => {
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.lineCap = g.lineJoin = 'round';
    trails.forEach(tr => { // sword swooshes
      for (let i = 1; i < tr.length; i++) { const [a, b] = tr[i - 1], [c, d] = tr[i]; if (Math.hypot(d[0] - b[0], d[1] - b[1]) < 3.5 * k) continue; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.globalAlpha = i / tr.length * .85; g.fillStyle = SUN; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...d); g.lineTo(...c); g.fill(); }
      g.globalAlpha = 1;
    });
    g.setTransform(dpr * k, 0, 0, dpr * k, W / 2 * dpr, H * dpr);
    const past = t > 7.92, one = swap ? '#3a4fe0' : '#ef3e63', two = swap ? '#ef3e63' : '#3a4fe0';
    const turnA = t > 9.2 ? -1 : 1; // after crossing, both turn to face each other again
    const reach = reachOf();
    DUST.forEach(([c, m, x, z]) => { const q = (t - c) / .5; if (q < 0 || q > 1) return; g.globalAlpha = (1 - q) * .5; g.fillStyle = '#8f8aa8'; for (let i = -2; i <= 2; i++) { g.beginPath(); g.arc(m * reach + x + i * (3 + q * 9) * z, -2 - q * (6 - Math.abs(i) * 1.5) * z, (3.4 - Math.abs(i) * .6) * z * (1 - q * .55), 0, 7); g.fill(); } g.globalAlpha = 1; });
    if (t > 7.6 && t < 8.2) [.09, .06, .03].forEach((d, i) => { g.globalAlpha = .1 + i * .08; fighter(at(B, t - d), -turnA, two, null, t, 1, true); fighter(at(A, t - d), turnA, one, null, t + 1, 0, true); g.globalAlpha = 1; }); // afterimages on the final dash
    fighter(at(B, t), -turnA, two, trails[1], t, 1); fighter(at(A, t), turnA, one, trails[0], t + 1, 0);
    CLASH.forEach(c => { const q = (t - c) / .2; if (q < 0 || q > 1) return; const r = 5 + q * 12; g.globalAlpha = 1 - q * q; g.strokeStyle = SUN; g.lineWidth = 2.6; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + c; g.moveTo(Math.cos(a) * r * .5, -31 + Math.sin(a) * r * .5); g.lineTo(Math.cos(a) * r, -31 + Math.sin(a) * r); } g.stroke(); if (q < .5) star(0, -31, 5.5, 6, '#fff', c); g.globalAlpha = 1; });
    POW.forEach(([c, x]) => { const q = (t - c) / .55; if (q < 0 || q > 1) return; const s = q < .2 ? q * 5 : 1; g.globalAlpha = q > .75 ? (1 - q) * 4 : 1; g.save(); g.translate(x, -45.5); g.scale(1.5, 1); star(0, 0, 15.5 * s, 10, SUN, .2); g.restore(); if (s === 1) { g.fillStyle = INK; g.font = '400 8px "Bowlby One",sans-serif'; g.textAlign = 'center'; g.fillText('POW', x, -42.6); } g.globalAlpha = 1; });
  };
  size(); addEventListener('resize', () => { size(); if (still) draw(1.62, false); });
  if (still) { draw(1.62, false); return; }
  let last = 0, time = 0, n = 0;
  const loop = now => {
    const d = Math.min(.05, (now - last) / 1000); last = now;
    if (W > 70 && !(reader && !reader.hidden)) { const hit = CLASH.concat(2.96, 6.24).some(c => time >= c && time < c + .035); time += d * (hit ? .3 : 1); if (time >= LEN) { time -= LEN; n++; trails[0].length = trails[1].length = 0; } draw(time, n % 2 === 1); } // rests while someone is reading a chapter
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
})();
