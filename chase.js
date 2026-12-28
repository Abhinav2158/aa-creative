/* The chase in the home page advert: Red and Blue climb the word TROUBLE while everybody shoots at them. */
(() => {
  const INK = '#1a1433', SUN = '#ffc720', ROSE = '#ef3e63', CYAN = '#4ff0ff', WORD = 'TROUBLE', LEN = 10.6;
  const cl = v => Math.max(0, Math.min(1, v)), mix = (a, b, q) => a + (b - a) * q, on = (t, a, b) => t >= a && t < b, rnd = n => { const v = Math.sin(n * 91.7) * 4375.5; return v - Math.floor(v); };
  const files = ['red', 'blue', 'tv', 'santa', 'mosquito', 'red-act', 'blue-act', 'boss-gun'];

  window.stickChase = (box, still) => {
    const cv = document.createElement('canvas'), g = cv.getContext('2d'), img = {};
    cv.setAttribute('aria-hidden', 'true'); box.append(cv);
    let W = 0, H = 0, u = 1, floor = 0, L = [], font = '', path = [], c = 90, t0 = 0, now = 0, raf = 0, ready = false;

    /* ---- the set ---- */
    const layout = () => {
      const r = Math.min(devicePixelRatio || 1, 2); W = box.clientWidth; H = box.clientHeight; if (!W) return;
      cv.width = W * r; cv.height = H * r; g.setTransform(r, 0, 0, r, 0, 0); g.lineJoin = g.lineCap = 'round';
      const small = matchMedia('(max-width:760px)').matches, x0 = small ? 16 : W * .385, x1 = small ? W - 16 : W - 46, tall = small ? 70 : 104;
      c = small ? 60 : 88; u = c / 620; floor = small ? H - 104 : H * .86;
      font = getComputedStyle(document.querySelector('.ad-fight h2')).fontFamily; g.font = `100px ${font}`;
      const gap = small ? 5 : 9, ws = [...WORD].map(s => { const m = g.measureText(s); return { l: m.actualBoundingBoxLeft, w: m.actualBoundingBoxLeft + m.actualBoundingBoxRight, a: m.actualBoundingBoxAscent }; });
      const k = (x1 - x0 - gap * 6) / ws.reduce((s, m) => s + m.w, 0), cap = ws[0].a; let x = x0;
      L = ws.map((m, i) => { const o = { s: WORD[i], x, w: m.w * k, l: m.l * k, k, ky: tall / cap, top: floor - tall, tall }; x += o.w + gap; return o; });
      const T = L[0], E = L[6], y = floor - tall, at = (i, q) => L[i].x + L[i].w * q;
      /* what Red does; Blue follows .5s later. [start, end, kind, x0, y0, x1, y1, arc] */
      const tx = at(0, .5);
      path = [[0, 1.05, 'run', W + c, floor, at(3, .3), floor], [1.05, 1.5, 'leap', at(3, .3), floor, at(2, .2), floor, .4 * c], [1.5, 2.1, 'run', at(2, .2), floor, tx + c * .2, floor],
        [2.1, 2.35, 'tuck', tx + c * .2, floor, tx, floor - tall * .22, .1 * c], [2.35, 3.5, 'climb', tx, floor - tall * .22, tx, y + c * .2], [3.5, 3.75, 'tuck', tx, y + c * .2, at(0, .6), y, .35 * c]];
      let s = 3.75, px = at(0, .6);
      const run = q => { const d = (q - px) / (c < 70 ? 105 : W * .19); path.push([s, s + d, 'run', px, y, q, y]); s += d; px = q; }, hop = (q, d, a, kind = 'leap') => { path.push([s, s + d, kind, px, y, q, y, a * c]); s += d; px = q; };
      run(at(0, .9)); hop(at(1, .35), .32, .22); run(at(1, .75)); hop(at(2, .5), .34, .28); hop(at(3, .2), .34, .22); hop(at(3, .85), .32, .3, 'tuck'); hop(at(4, .4), .32, .22); run(at(4, .8)); hop(at(5, .25), .34, .24); hop(at(6, .35), .55, .4); run(at(6, .62));
      path.edge = s; path.push([s, 8.15, 'cower', px, y, px, y], [8.15, 9.1, 'leap', px, y, W + c * 1.6, floor - tall * .2, .42 * c]);
    };
    const hero = (t, d) => { /* Blue is always a step behind, and stops a little short on the last letter */
      let q = t - d; if (q < 0) return null; const back = d ? c * .5 : 0;
      if (t > 8.15) q = t - d * .16;
      const p = path.find(p => q < p[1]); if (!p) return null; const r = cl((q - p[0]) / (p[1] - p[0]));
      const end = p[2] === 'cower' || (p[0] >= 8.15) ? 1 : p === path[path.length - 3] ? r : 0;
      let x = mix(p[3], p[5], r) - back * (p[0] >= 8.15 ? 1 - r : end), yy = mix(p[4], p[6], r) - (p[7] ? 4 * p[7] * r * (1 - r) : 0);
      if (p[2] === 'climb') { const n = 6, f = r * n, i = Math.floor(f); yy = mix(p[4], p[6], (i + Math.min(1, (f - i) * 1.7)) / n); }
      x += (d ? -.5 : .3) * c * cl((q - 2.1) / .25) * cl((3.75 - q) / .25);
      return { x, y: yy, k: p[2], r, q, left: p[0] < 2.1 };
    };
    const foe = t => ({
      boss: t < .75 ? null : t < 2.2 ? { x: mix(W + c, L[2].x + L[2].w, (t - .75) / 1.45), left: 1, run: 1 } : t < 4.6 ? { x: L[2].x + L[2].w, left: 1, up: t > 2.7 ? 1 : 0 } : t < 7 ? { x: mix(L[2].x + L[2].w, L[4].x + L[4].w * .4, (t - 4.6) / 2.4), run: 1, up: 1 } : t < 9 ? { x: L[4].x + L[4].w * .4, up: 1 } : { x: mix(L[4].x + L[4].w * .4, W + c * 1.2, cl((t - 9) / 1.3)), run: 1 },
      tv: t < 1.5 ? null : t < 2.7 ? { x: mix(W + c, L[6].x + L[6].w * .5, (t - 1.5) / 1.2), left: 1, run: 1 } : t < 9.1 ? { x: L[6].x + L[6].w * .5, left: t < 6.7 } : { x: mix(L[6].x + L[6].w * .5, W + c * 1.2, cl((t - 9.1) / 1.1)), run: 1 },
      bug: t < 4 ? null : t < 8.4 ? { x: mix(L[0].x - c * .2, L[4].x, cl((t - 4.3) / 3.7)), y: mix(-c * 1.4, L[0].top - c * .28, 1 - (1 - cl((t - 4) / .7)) ** 2) + Math.sin(t * 5) * 5 } : { x: mix(L[4].x, W + c * 1.5, cl((t - 8.4) / 1.2) ** 2), y: L[0].top - c * .28 + Math.sin(t * 5) * 5 },
      santa: t < 5.9 ? null : t < 8.6 ? { x: L[5].x + L[5].w * .74, y: L[5].top + L[5].tall * (1.05 - .5 * Math.min(cl((t - 5.9) / .25), cl((8.6 - t) / .3))) + c * .28 } : null
    });

    /* ---- drawing ---- */
    const spr = (name, f, x, y, o = {}) => { const act = name.endsWith('-act'), gun = name === 'boss-gun', n = act ? 8 : 4, im = img[name], fw = im.width / n, w = (act ? 980 : gun ? 1000 : name === 'mosquito' ? 960 : 800) * u * (o.s || 1), h = w * im.height / fw, foot = h * (act || gun ? 1 - 35 / (act ? 980 : 900) : 1 - 20 / 780);
      g.save(); g.translate(x, y - c * .45); g.rotate(o.rot || 0); g.scale(o.left ? -1 : 1, 1); g.drawImage(im, fw * (f % n), 0, fw, im.height, -w / 2, c * .45 - foot, w, h); g.restore(); };
    const ACT = { climb: 0, leap: 2, tuck: 3, cower: 5 };
    const drawHero = (name, t, d) => { const h = hero(t, d); if (!h) return; if (h.k === 'run') return spr(name, Math.floor((t + d) * 13), h.x, h.y, h);
      let f = ACT[h.k]; if (h.k === 'climb') f = Math.floor(h.r * 6) % 2; if (h.k === 'leap' && h.r > .62) f = 4; if (h.k === 'cower' && h.r > .45) f = 7;
      spr(name + '-act', f, h.x + (h.k === 'cower' ? Math.sin(t * 60 + d * 9) * 1.2 : 0), h.y, { left: h.left || (h.k === 'cower' && h.r > .2), rot: h.k === 'tuck' && h.q > 5 ? h.r * 6.28 : 0 }); };
    const star = (x, y, r, col, n = 8, a = 0, edge = 3) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const q = a + i * Math.PI / n, m = i % 2 ? r * .52 : r; g.lineTo(x + Math.cos(q) * m, y + Math.sin(q) * m); } g.closePath(); g.lineWidth = edge; g.strokeStyle = INK; g.stroke(); g.fillStyle = col; g.fill(); };
    const beam = (a, b, col, w) => { for (const [k, s] of [[w + 6, INK], [w, col], [w * .4, '#fff']]) { g.lineWidth = k; g.strokeStyle = s; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); } };

    /* where every shot starts and lands */
    const muzzle = (t, b) => { const a = b.up ? .5 : 0, d = b.left ? -1 : 1; return [b.x + d * c * (.62 - a * .2), floor - c * (.46 + a * .62)]; };
    const shots = [];
    for (let s = 1.0; s < 2.2; s += .17) shots.push([s, 0]); for (let s = 2.75; s < 4.3; s += .17) shots.push([s, 1]); for (let s = 4.7; s < 7.7; s += .19) shots.push([s, 2]);
    const lasers = [[2.05, 2.4, 0], [3.0, 3.45, 1], [4.55, 4.95, 2], [5.6, 6.0, 3], [6.9, 7.35, 4]], zaps = [4.7, 5.05, 5.4, 5.75, 6.1, 6.45, 6.8, 7.15, 7.5, 7.8];
    const boom = 8.15;

    const letter = (o, i, t) => {
      let dy = 0, rot = 0, sq = 1, dx = 0;
      for (const d of [0, .5]) { const h = hero(t, d); if (h && h.y > o.top - 3 && h.y < o.top + 3 && h.x > o.x - 4 && h.x < o.x + o.w + 4) sq = .955; }
      lasers.forEach(([a, b, n]) => { if ([0, 0, 0, 2, 4][n] === i && on(t, a, b)) dx = Math.sin(t * 90) * 2.5; });
      if (t > boom) { const q = t - boom - (6 - i) * .05; if (q > 0) { const v = i === 6 ? 1.25 : .62 + rnd(i) * .3; dy = -(v * 420 * q - 780 * q * q) * (c / 90); rot = (i % 2 ? -1 : 1) * q * (i === 6 ? 7 : 3.4); dx = q * (i === 6 ? 90 : 20 * (rnd(i + 3) - .5)); } }
      const r = t - 9.4 - i * .06;
      if (t > 9.4) { dx = rot = 0; if (r < 0) dy = 999; else { const f = cl(r / .3); dy = -(1 - f * f) * (H + 40); if (r > .3) { const b = r - .3; sq = 1 - .16 * Math.exp(-b * 9) * Math.cos(b * 26); } } }
      if (dy > H) return;
      g.save(); g.translate(o.x + o.w / 2 + dx, floor + dy); if (rot) { g.translate(0, -o.tall / 2); g.rotate(rot); g.translate(0, o.tall / 2); } g.scale(o.k * (2 - sq), o.ky * sq); g.font = `100px ${font}`; g.textAlign = 'left';
      const x = -o.w / o.k / 2 + o.l / o.k; g.lineWidth = 11 / Math.sqrt(o.k * o.ky) * (c / 90); g.strokeStyle = INK; g.strokeText(o.s, x, 0); g.fillStyle = INK; g.fillText(o.s, x + 4, 3); g.fillStyle = i % 2 ? '#fff' : SUN; g.fillText(o.s, x, 0); g.restore();
    };

    const frame = t => {
      g.save(); g.clearRect(0, 0, W, H);
      const hit = Math.max(0, 1 - (t - boom) / .5); if (t >= boom && hit > 0) g.translate(Math.sin(t * 95) * 7 * hit, Math.cos(t * 80) * 5 * hit);
      /* far layers */
      const a0 = c < 70 ? 0 : W * .3;
      g.save(); g.beginPath(); g.rect(a0, 0, W, floor); g.clip();
      for (const [sp, n, hh, col] of [[7, 90, .62, '#27b698'], [16, 62, .4, '#1fa287']]) for (let i = -1; i < W / n + 2; i++) { const j = i + Math.floor(t * sp / n), x = i * n - (t * sp) % n + a0, h = H * hh * (.55 + rnd(j + n) * .45); g.globalAlpha = 1; g.fillStyle = col; g.fillRect(x, floor - h, n * .82, h); g.fillRect(x + n * .3, floor - h - 12, 4, 14); }
      if (a0) { const f = g.createLinearGradient(a0, 0, a0 + 130, 0); f.addColorStop(0, '#000'); f.addColorStop(1, 'transparent'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = f; g.fillRect(a0 - 1, 0, 131, floor); }
      g.restore();
      const F = foe(t);
      if (F.santa) spr('santa', 1, F.santa.x, F.santa.y, { left: false });
      L.forEach((o, i) => letter(o, i, t));
      /* scorch marks and laser beams from the television */
      const eye = F.tv && [F.tv.x + (F.tv.left ? -1 : 1) * c * .1, floor - c * .72];
      lasers.forEach(([a, b, n]) => { const h = hero(a + .12, .5) || hero(a + .12, 0); if (!h) return; const q = (t - a) / (b - a), end = n === 0 ? [h.x + mix(c * .9, c * .2, q), floor - 3] : [h.x - (n === 1 ? -c * .5 : c * .55) + mix(-14, 14, q), h.y - c * .1 + mix(16, -4, q)];
        if (on(t, a - .22, a)) { g.globalAlpha = .7; star(...eye, c * .2 * (t - a + .22) / .22, CYAN, 6, t * 8, 2); g.globalAlpha = 1; }
        if (on(t, a, b)) { beam(eye, end, CYAN, 5 + Math.sin(t * 70) * 1.5); star(...eye, c * .15, '#fff', 6, t * 9, 2.5); star(...end, c * (.2 + .05 * Math.sin(t * 60)), SUN, 7, t * 6); }
        if (on(t, b, b + .5)) { g.fillStyle = '#fff'; g.globalAlpha = 1 - (t - b) / .5; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(end[0] + (i - 1) * 9, end[1] - (t - b) * 45 - i * 4, 5 + i * 2, 0, 7); g.fill(); } g.globalAlpha = 1; } });
      if (F.tv) spr('tv', F.tv.run ? Math.floor(t * 10) : 1, F.tv.x, floor, F.tv);
      drawHero('blue', t, .5); drawHero('red', t, 0);
      if (F.boss) spr('boss-gun', F.boss.run ? Math.floor(t * 11) : 1, F.boss.x - (F.boss.left ? 1 : -1) * (shots.some(s => on(t, s[0], s[0] + .06)) ? -3 : 0), floor, { left: F.boss.left, rot: (F.boss.up ? .42 : 0) * (F.boss.left ? 1 : -1) });
      /* tommy gun */
      shots.forEach(([s, n], i) => { if (!on(t, s, s + .55)) return; const b = foe(s).boss; if (!b) return; const a = muzzle(s, b), h = hero(s + .16, i % 3 ? .5 : 0) || hero(s, 0) || { x: 0, y: floor };
        const e = n === 0 ? [h.x + c * (.1 + rnd(i) * .5), i % 2 ? floor - 2 : floor - c * (.75 + rnd(i + 5) * .3)] : n === 1 ? [h.x + c * (rnd(i) - .5) * 1.3, h.y - c * rnd(i + 9) * 1.1] : [h.x - c * (.35 + rnd(i) * .5), h.y - c * (rnd(i + 2) * .9 - .05)], q = (t - s) / .17;
        if (t < s + .06) star(...a, c * .2, SUN, 6, i); if (q < 1) { const p = [mix(a[0], e[0], q), mix(a[1], e[1], q)], z = Math.hypot(e[0] - a[0], e[1] - a[1]) || 1, l = c * .17; const tail = [p[0] - (e[0] - a[0]) / z * l, p[1] - (e[1] - a[1]) / z * l]; for (const [w, k] of [[7, INK], [3.4, SUN]]) { g.lineWidth = w; g.strokeStyle = k; g.beginPath(); g.moveTo(...tail); g.lineTo(...p); g.stroke(); } } else if (q < 1.9) star(...e, c * .13 * (1.9 - q) + 2, '#fff', 5, i, 2.5); });
      /* the mosquito's ray */
      if (F.bug) { spr('mosquito', Math.floor(t * 14), F.bug.x, F.bug.y + c * .75, { rot: .12, s: .92 }); zaps.forEach((z, i) => { if (!on(t, z, z + .5)) return; const b = foe(z).bug, h = hero(z + .3, .5) || hero(z, 0); if (!h) return; const a = [b.x + c * .62, b.y + c * .22], e = [h.x - c * (.2 + rnd(i) * .3), h.y - (i % 2 ? c * .02 : c * 1.05)], q = (t - z) / .28, z1 = cl(q), z0 = cl(q - .35); if (q < 1.35) beam([mix(a[0], e[0], z0), mix(a[1], e[1], z0)], [mix(a[0], e[0], z1), mix(a[1], e[1], z1)], ROSE, 4.5); else star(...e, c * .12, ROSE, 6, i, 2.5); }); }
      /* Santa's present */
      if (on(t, 6.75, boom)) { const E = L[6], q = cl((t - 6.75) / .75), x = mix(L[5].x + L[5].w * .8, E.x + E.w * .92, q), y = mix(E.top + 4, E.top, q) - 4 * c * .8 * q * (1 - q), s = c * .27 * (t > 7.5 ? 1 + .14 * Math.sin((t - 7.5) * (t - 7.5) * 90) : 1); g.save(); g.translate(x, y - s / 2); g.rotate(q < 1 ? q * 9.42 : 0); g.fillStyle = t > 7.5 && Math.sin(t * 40) > 0 ? '#fff' : ROSE; g.strokeStyle = INK; g.lineWidth = 3.5; g.beginPath(); g.rect(-s / 2, -s / 2, s, s); g.stroke(); g.fill(); g.fillStyle = SUN; g.fillRect(-s * .1, -s / 2, s * .2, s); g.fillRect(-s / 2, -s * .1, s, s * .2); g.restore(); }
      if (on(t, boom, boom + .75)) { const E = L[6], q = (t - boom) / .75, x = E.x + E.w * .6, y = E.top + E.tall * .2, r = c * (1.5 * (1 - (1 - q) ** 4)); g.globalAlpha = cl((1 - q) * 2.4); star(x, y, r * 1.25, ROSE, 11, .2, 5); star(x, y, r, SUN, 11, 0, 0.01); star(x, y, r * .55, '#fff', 9, .3, .01); for (let i = 0; i < 12; i++) { const a = i * .55, d = c * (.8 + rnd(i) * 1.6) * Math.sqrt(q); g.save(); g.translate(x + Math.cos(a) * d, y + Math.sin(a) * d + q * q * 60); g.rotate(q * 9 + i); g.fillStyle = [INK, '#fff', SUN][i % 3]; g.fillRect(-5, -4, 10, 8); g.restore(); } g.globalAlpha = 1; }
      if (t > boom && t < 9.3) { drawHero('blue', t, .5); drawHero('red', t, 0); }
      g.restore();
    };
    const loop = m => { now = ((m - t0) / 1000) % LEN; frame(now); raf = requestAnimationFrame(loop); };
    const api = { length: LEN * 1000, play() { if (still || raf || !ready) return; t0 = performance.now() - now * 1000; raf = requestAnimationFrame(loop); }, pause() { cancelAnimationFrame(raf); raf = 0; }, restart() { now = 0; t0 = performance.now(); }, draw(t) { now = t; frame(t); } };
    api.ready = Promise.all([document.fonts.ready, ...files.map(n => { img[n] = new Image(); img[n].src = `assets/home/${n}.webp`; return img[n].decode(); })]).then(() => { ready = true; layout(); if (W) frame(still ? 6.35 : 0); new ResizeObserver(() => { layout(); if (W) frame(still ? 6.35 : now); }).observe(box); });
    return api;
  };
})();
