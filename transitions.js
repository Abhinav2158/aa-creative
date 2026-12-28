/* Page transitions: each section has its own. The first half plays on the page you leave, the second half on the page you enter. */
(() => {
  const root = document.documentElement, body = document.body, KEY = 'aa-enter';
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const store = v => { try { v ? sessionStorage.setItem(KEY, v) : sessionStorage.removeItem(KEY); } catch (e) {} };
  const el = (cls, html) => { const n = document.createElement('div'); n.className = cls; if (html) n.innerHTML = html; return n; };
  /* Speed: 1 is the original two seconds. The first time you open a section it plays at FIRST; after that, at AGAIN. Smaller is faster. */
  const FIRST = .7, AGAIN = .48;
  const seen = k => { try { return (sessionStorage.getItem('aa-seen') || '').includes(k); } catch (e) { return false; } };
  let pace = FIRST;
  const limit = ms => new Promise(r => setTimeout(r, ms)), wait = ms => limit(ms * pace);
  const move = (n, frames, ms, o) => n.animate(frames, { fill: 'both', easing: 'cubic-bezier(.3,0,.2,1)', ...o, duration: ms * pace, delay: ((o && o.delay) || 0) * pace }).finished.catch(() => {});
  const layer = cls => { const n = el('tr ' + cls); n.setAttribute('aria-hidden', 'true'); root.append(n); return n; };
  const RAD = Math.PI / 180, INK = '#1a1433';

  /* ---------- Comic: panels slam together ---------- */
  const PANELS = [
    { p: [[0, 0], [58, 0], [49, 46], [0, 40]], from: [-70, -60], c: 'pn1' }, { p: [[58, 0], [100, 0], [100, 34], [49, 46]], from: [70, -60], c: 'pn2' },
    { p: [[0, 40], [49, 46], [34, 100], [0, 100]], from: [-70, 70], c: 'pn3' }, { p: [[49, 46], [100, 34], [100, 100], [34, 100]], from: [70, 70], c: 'pn4' }
  ];
  const poly = a => `polygon(${a.map(q => `${q[0].toFixed(2)}% ${q[1].toFixed(2)}%`).join()})`;
  const comic = () => {
    const l = layer('tr-comic'), ps = PANELS.map(d => {
      const x = d.p.reduce((s, q) => s + q[0], 0) / 4, y = d.p.reduce((s, q) => s + q[1], 0) / 4, n = el('pn'), i = el(d.c);
      n.style.clipPath = poly(d.p); i.style.clipPath = poly(d.p.map(q => [q[0] + (x - q[0]) * .035, q[1] + (y - q[1]) * .035])); n.append(i); l.append(n); return n;
    });
    let s = ''; for (let i = 0; i < 28; i++) { const a = i * Math.PI / 14, r = i % 2 ? 62 : i % 4 ? 96 : 84; s += `${(110 + Math.cos(a) * r * 1.12).toFixed(1)},${(100 + Math.sin(a) * r * .92).toFixed(1)} `; }
    const star = el('bam', `<svg viewBox="0 0 220 200"><polygon points="${s}"/><text x="110" y="117">BAM!</text></svg>`); l.append(star);
    return {
      out: async () => {
        star.style.opacity = 0;
        ps.forEach((n, i) => move(n, [{ transform: `translate(${PANELS[i].from[0]}%,${PANELS[i].from[1]}%) scale(1.3)` }, { transform: 'none' }], 230, { delay: i * 105, easing: 'cubic-bezier(.5,0,1,.6)' }));
        [230, 335, 440, 545].forEach(t => setTimeout(() => l.animate([{ transform: 'none' }, { transform: 'translate(7px,-6px)' }, { transform: 'translate(-5px,4px)' }, { transform: 'none' }], 110), t * pace));
        await wait(500); star.style.opacity = 1;
        await move(star, [{ transform: 'scale(0) rotate(-40deg)' }, { transform: 'scale(1.25) rotate(6deg)', offset: .6 }, { transform: 'scale(1) rotate(-5deg)' }], 330); await wait(140);
      },
      in: async () => {
        star.style.transform = 'rotate(-5deg)'; await wait(90);
        move(star, [{ transform: 'rotate(-5deg)', opacity: 1 }, { transform: 'scale(3.2) rotate(14deg)', opacity: 0 }], 380);
        await Promise.all(ps.map((n, i) => move(n, [{ transform: 'none' }, { transform: `translate(${PANELS[i].from[0] * 1.5}%,${PANELS[i].from[1] * 1.6}%) rotate(${i % 2 ? 9 : -9}deg)` }], 520, { delay: 90 + i * 55, easing: 'cubic-bezier(.6,0,.9,.5)' })));
      }
    };
  };

  /* ---------- Novel: the page turns over like a book ---------- */
  const TURN = [{ transform: 'perspective(2200px) rotateY(0) skewY(0)' }, { transform: 'perspective(2200px) rotateY(-38deg) skewY(-3.5deg)', offset: .45 }, { transform: 'perspective(2200px) rotateY(-100deg) skewY(0)' }];
  const sheet = () => { const n = layer('sheet'), col = `<p>${'<i></i>'.repeat(11)}</p>`; n.innerHTML = `${col}${col}<b></b>`; return n; };
  const novel = () => {
    const under = sheet(); let mid;
    return {
      out: async () => {
        mid = sheet(); under.style.zIndex = -2; mid.style.zIndex = -1; root.classList.add('turning');
        const shade = el('shade'); shade.style.top = scrollY + 'px'; body.append(shade);
        body.style.transformOrigin = `0 ${scrollY + innerHeight / 2}px`;
        move(shade, [{ opacity: 0 }, { opacity: 1 }], 620); move(mid.querySelector('b'), [{ opacity: 0 }, { opacity: 1 }], 560, { delay: 330 });
        await Promise.all([move(body, TURN, 640, { easing: 'cubic-bezier(.45,0,.6,1)' }), move(mid, TURN, 580, { delay: 330, easing: 'cubic-bezier(.45,0,.6,1)' })]);
      },
      in: async () => { move(under.querySelector('b'), [{ opacity: 0 }, { opacity: 1 }], 700, { delay: 60 }); await move(under, TURN, 720, { delay: 60, easing: 'cubic-bezier(.45,0,.6,1)' }); }
    };
  };

  /* ---------- Music: sound bars rise, a record rolls through ---------- */
  const music = () => {
    const l = layer('tr-music'), n = innerWidth < 700 ? 8 : 14, cols = ['#ef3e63', '#ffc720', '#3a4fe0', '#2cc4a4'];
    const bars = Array.from({ length: n }, (_, i) => { const b = el('br'); b.style.background = cols[i % 4]; l.append(b); return b; });
    const disc = el('rec', '<svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="96" fill="#1a1433" stroke="#fff" stroke-width="4"/><g fill="none" stroke="#443b6b" stroke-width="2"><circle cx="100" cy="100" r="80"/><circle cx="100" cy="100" r="66"/><circle cx="100" cy="100" r="52"/></g><path d="M100 18a82 82 0 0 1 64 31M100 182a82 82 0 0 1-64-31" fill="none" stroke="#8d84bd" stroke-width="5" stroke-linecap="round"/><circle cx="100" cy="100" r="34" fill="#ffc720"/><path d="M112 82v28a9 7.500 0 1 1-5-7V88l-16 4v23a9 7.500 0 1 1-5-7V84z" fill="#1a1433"/></svg>'.replace(/\.500/g, '.5')); l.append(disc);
    const up = i => .3 + .55 * Math.abs(Math.sin(i * 2.3 + 1));
    return {
      out: async () => {
        move(disc, [{ transform: `translateX(${-innerWidth * .75}px) rotate(-560deg)` }, { transform: 'none' }], 820, { easing: 'cubic-bezier(.2,.6,.3,1)' });
        await Promise.all(bars.map((b, i) => move(b, [{ transform: 'scaleY(0)' }, { transform: `scaleY(${up(i)})` }, { transform: `scaleY(${up(i) * .45})` }, { transform: `scaleY(${up(i + 3)})` }, { transform: `scaleY(${up(i + 3) * .6})` }, { transform: 'scaleY(1)' }], 860, { easing: 'ease-in-out' }))); await wait(60);
      },
      in: async () => {
        move(disc, [{ transform: 'none' }, { transform: `translateX(${innerWidth * .8}px) rotate(600deg)` }], 760, { easing: 'cubic-bezier(.6,0,.9,.6)' });
        await Promise.all(bars.map((b, i) => move(b, [{ transform: 'scaleY(1)' }, { transform: `scaleY(${up(i)})` }, { transform: `scaleY(${Math.min(.95, up(i) * 1.25)})` }, { transform: `scaleY(${up(i + 5) * .4})` }, { transform: 'scaleY(0)' }], 780, { delay: 40, easing: 'ease-in-out' })));
      }
    };
  };

  /* ---------- Animation: one character pushes the old page out, another pulls the new one in ---------- */
  const person = (g, x, y, s, dir, band, lean, arms, ph, t) => {
    const st = (p, len, d) => [p[0] + Math.sin(d * RAD) * len, p[1] + Math.cos(d * RAD) * len], line = (pts, w, c) => { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.stroke(); };
    const leg = f => { const a = Math.sin(f) * 44 - 8, k = st([0, 0], 10, a), e = st(k, 10.5, a - 10 - Math.max(0, Math.cos(f)) * 62); return [[0, 0], k, e]; };
    const l1 = leg(ph), l2 = leg(ph + Math.PI), hip = -Math.max(l1[2][1], l2[2][1]) - 2, neck = st([0, 0], -15, -lean), head = st(neck, -6.5, -lean * .7), sh = [neck[0], neck[1] + 2];
    const arm = o => { const e = st(sh, 7.5, arms[0] + o), h = st(e, 7.5, arms[1] + o); return [sh, e, h]; }, a1 = arm(0), a2 = arm(10);
    g.save(); g.translate(x, y); g.scale(s * dir, s); g.fillStyle = 'rgba(26,20,51,.2)'; g.beginPath(); g.ellipse(0, 0, 15, 2, 0, 0, 7); g.fill(); g.translate(0, hip); g.lineCap = g.lineJoin = 'round';
    line(a2, 3.6, INK); line(l2, 4.4, INK); line([[0, 0], neck], 6.4, INK); line([[-3, 0], [3, 0]], 3, band); line(l1, 4.4, INK); line(a1, 3.6, INK);
    g.fillStyle = INK; g.beginPath(); g.arc(head[0], head[1], 5.6, 0, 7); g.fill(); line([[head[0] - 5, head[1] - 1.5], [head[0] + 5, head[1] - 1.5]], 2.6, band);
    const w = Math.sin(t * 16) * 2.5; [[17, 0], [13, 4]].forEach(([d, o]) => { g.lineWidth = 2.3; g.strokeStyle = band; g.beginPath(); g.moveTo(head[0] - 5, head[1] - 1.5); g.quadraticCurveTo(head[0] - d * .6, head[1] - 4 + w + o, head[0] - d, head[1] - 1 - w + o); g.stroke(); });
    g.restore(); return [x + a1[2][0] * s * dir, y + (hip + a1[2][1]) * s];
  };
  const animation = () => {
    const back = layer('tr-anim'), cv = document.createElement('canvas'); cv.className = 'tr tr-cast'; root.append(cv);
    const g = cv.getContext('2d'), dpr = Math.min(devicePixelRatio || 1, 2), W = innerWidth, H = innerHeight, size = Math.min(H * .36, W * .42), s = size / 46, floor = H * .84;
    cv.width = W * dpr; cv.height = H * dpr;
    const run = (ms, f) => new Promise(done => { ms *= pace; const t0 = performance.now(); const tick = now => { const t = Math.max(0, now - t0), q = Math.min(1, t / ms); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); f(q, t / 1000); q < 1 ? requestAnimationFrame(tick) : done(); }; requestAnimationFrame(tick); });
    const puff = (x, t) => { g.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 5; i++) { const q = (t * 2.6 + i * .2) % 1; g.globalAlpha = 1 - q; g.beginPath(); g.arc(x + (10 + q * 34) * s * .5 + i * 3, floor - q * 9 * s * .5, (2.4 + q * 2.6) * s * .5, 0, 7); g.fill(); } g.globalAlpha = 1; };
    const place = (x, tilt) => { body.style.transform = `translateX(${x}px) rotate(${tilt}deg)`; };
    return {
      out: () => {
        root.classList.add('pushing'); back.style.zIndex = -1; body.style.transformOrigin = `0 ${scrollY + H * .84}px`;
        return run(1150, (q, t) => {
          const far = W + size * 1.1; // two shoves, a moment of strain, then a run
          const x = q < .16 ? -.13 * far * Math.sin(q / .16 * Math.PI / 2) : q < .3 ? -.13 * far : q < .44 ? -far * (.13 + .15 * Math.sin((q - .3) / .14 * Math.PI / 2)) : q < .52 ? -.28 * far : -far * (.28 + .72 * ((q - .52) / .48) ** 1.7);
          const strain = (q > .16 && q < .3) || (q > .44 && q < .52); place(x, strain ? Math.sin(t * 60) * .25 : -.6);
          const px = W + x + 15 * s; puff(px + 6 * s, t); person(g, px, floor, s, -1, '#ef3e63', strain ? 44 : 36, [82, 92], strain ? t * 6 : t * 17, t);
        });
      },
      in: async () => {
        root.classList.add('pushing'); back.style.zIndex = -1; const far = W + 40 * s;
        await run(1000, (q, t) => {
          const e = 1 - (1 - q) ** 2.1, x = far * (1 - e) + (q < 1 ? Math.sin(t * 13) * 7 * (1 - e) : 0); place(x, 0);
          const px = x - 34 * s; puff(px + 6 * s, t); const h = person(g, px, floor, s, -1, '#3a4fe0', 40, [-62, -78], t * 17, t);
          g.strokeStyle = INK; g.lineWidth = Math.max(3, s * 1.1); g.lineCap = 'round'; g.beginPath(); g.moveTo(...h); g.quadraticCurveTo((h[0] + x) / 2, h[1] + 3 * s * Math.abs(Math.sin(t * 13)), x + 4, h[1]); g.stroke();
          g.fillStyle = '#ffc720'; g.lineWidth = 3; g.beginPath(); g.arc(x + 5, h[1], 2.6 * s, 0, 7); g.fill(); g.stroke();
        });
      }
    };
  };

  const KIND = { comic, novel, music, animation };
  const clean = () => { document.querySelectorAll('.tr,.shade').forEach(n => n.remove()); body.getAnimations().forEach(a => a.cancel()); body.style.transform = body.style.transformOrigin = ''; root.classList.remove('going', 'turning', 'pushing', 'enter', 'enter-comic', 'enter-novel', 'enter-music', 'enter-animation'); };

  // our own animation replaces the browser's page fade
  ['pageswap', 'pagereveal'].forEach(n => addEventListener(n, e => { if (e.viewTransition && (root.classList.contains('going') || /enter-/.test(root.className))) e.viewTransition.skipTransition(); }));

  /* Leaving */
  let busy = false;
  if (!still) document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href]'); if (!a || a.target || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const m = a.getAttribute('href').match(/^(comic|novel|music|animation)\.html$/); if (!m || a.dataset.pass) return;
    if (body.className.split(' ')[0] === m[1]) return; // already there
    e.preventDefault(); if (busy) return; busy = true; pace = seen(m[1]) ? AGAIN : FIRST; root.classList.add('going');
    const go = () => { store(m[1]); a.dataset.pass = 1; a.click(); delete a.dataset.pass; };
    Promise.race([KIND[m[1]]().out(), limit(1900)]).catch(() => {}).then(go);
    setTimeout(() => { if (busy) { busy = false; clean(); } }, 6000); // if the next page never loads, give this one back
  });
  // GitHub lets browsers keep a page for 10 minutes. Asking again (a tiny "has it changed?" request) means an update reaches every page at once, never half of them.
  const PAGES = ['index.html', ...Object.keys(KIND).map(k => k + '.html')], fresh = h => fetch(h, { cache: 'no-cache' }).then(r => r.text()).catch(() => {});
  if (location.protocol !== 'file:') {
    addEventListener('load', () => setTimeout(() => PAGES.forEach(fresh), 400));
    document.querySelectorAll('a[href*=".html"]').forEach(a => a.addEventListener('pointerenter', () => { const h = a.getAttribute('href').split(/[?#]/)[0]; if (PAGES.includes(h)) fresh(h); }, { once: true }));
  }

  /* Arriving */
  const from = (root.className.match(/enter-(\w+)/) || [])[1]; store(null);
  if (from && KIND[from] && !still) {
    pace = seen(from) ? AGAIN : FIRST; try { sessionStorage.setItem('aa-seen', (sessionStorage.getItem('aa-seen') || '') + ' ' + from); } catch (e) {}
    const t = KIND[from](); if (from === 'animation') body.style.transform = `translateX(${innerWidth * 2}px)`;
    root.classList.remove('enter'); requestAnimationFrame(() => requestAnimationFrame(() => Promise.race([t.in(), limit(2200)]).catch(() => {}).then(clean)));
  } else clean();
  addEventListener('pageshow', e => { if (e.persisted) { busy = false; clean(); } }); // browser Back button
})();
