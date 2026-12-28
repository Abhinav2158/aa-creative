/* AA. Creative: fills every page from content.js */
(() => {
  const data = window.CREATIVE || {}, list = k => data[k] || [];
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
  const page = document.body.className, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NAME = { comic: 'Comic', novel: 'Novel', music: 'Music', animation: 'Animation' };
  const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`, unit = k => ({ music: 'song', animation: 'animation' })[k] || 'chapter';

  $$('.eq').forEach(e => { for (let i = 0; i < 32; i++) { const b = el('i'); b.style.setProperty('--h', (.3 + .7 * Math.abs(Math.sin(i * 1.7))).toFixed(2)); b.style.animationDelay = `${-(i * 0.37) % 1.4}s`; e.append(b); } });

  /* ---------- Comic, Novel, Music pages (an empty list keeps "Coming soon") ---------- */
  const PARTS = {
    comic: ['grid', (a, it, i) => {
      const c = el('span', 'cover tall'), src = (it.pages || [])[0];
      if (src) { const im = el('img'); im.src = src; im.alt = ''; c.append(im); } else c.textContent = i + 1;
      a.append(c, el('b', '', it.title), el('small', '', `Chapter ${i + 1}`));
    }],
    novel: ['toc', (a, it, i) => a.append(el('span', '', String(i + 1)), el('b', '', it.title))],
    music: ['grid', (a, it, i, kindOf = page) => {
      const c = el('span', 'cover wide'), id = (String(it.url).match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([\w-]{11})/) || [])[1];
      if (it.cover) { c.className = kindOf === 'music' ? 'cover square' : 'cover wide'; const im = el('img'); im.src = it.cover; im.alt = ''; c.append(im); }
      else if (id) c.style.backgroundImage = `url(https://i.ytimg.com/vi/${id}/hqdefault.jpg)`;
      c.append(el('i', 'play')); a.append(c, el('b', '', it.title)); if (it.note) a.append(el('small', '', it.note));
    }]
  };
  PARTS.animation = PARTS.music;
  list('novel').forEach(it => { if (it.file && !it.text) { it.pdf = it.file; delete it.file; } }); // a chapter that is only a PDF opens in the page reader
  const pdfLink = it => { const a = el('a', 'pdf', 'Download PDF'); a.href = it.pdf; a.setAttribute('download', ''); a.setAttribute('aria-label', `Download PDF: ${it.title}`); return a; };
  const make = PARTS[page];
  const tracks = page === 'music' ? list('music').filter(t => t.file).reverse() : []; // newest first
  if (make && list(page).length && !tracks.length && page !== 'animation') {
    $('.count').textContent = plural(list(page).length, unit(page));
    const w = el('div', make[0]);
    list(page).forEach((it, i) => {
      const a = el('a'), out = it.url || it.file;
      a.href = out || `#chapter-${i + 1}`; if (out) { a.target = '_blank'; a.rel = 'noopener'; }
      make[1](a, it, i);
      if (it.volume && it.volume !== (list(page)[i - 1] || {}).volume) w.append(el('h3', '', it.volume));
      w.append(a);
      if (it.pdf) { const g = el('div', 'ways'), r = el('a', 'pdf', 'Read as PDF'); r.href = `#chapter-${i + 1}-pdf`; g.append(r, pdfLink(it)); w.append(g); }
    });
    $('.body').replaceChildren(w);
  }

  /* ---------- Animation theatre: one big screen, a strip of episodes, and the section takes each episode's colours ---------- */
  if (page === 'animation' && list('animation').length) {
    const eps = list('animation'), sec = $('.block'), info = data.animationInfo || {};
    const seas = it => it.season || 1, num = i => eps.slice(0, i + 1).filter(e => seas(e) === seas(eps[i])).length, all = [...new Set(eps.map(seas))].sort((a, b) => b - a);
    const idOf = it => (String(it.url).match(/(?:v=|youtu\.be\/|embed\/)([\w-]{11})/) || [])[1];
    const pic = it => it.cover || (idOf(it) ? `https://i.ytimg.com/vi/${idOf(it)}/hqdefault.jpg` : '');
    const img = it => { const m = el('img'); m.src = pic(it); m.alt = ''; m.decoding = 'async'; return m; };
    sec.classList.add('theatre');
    if (info.title) $('.head h2').textContent = info.title;
    $('.count').textContent = [plural(all.length, 'season'), plural(eps.length, 'episode')].join(', ');
    const scr = el('div', 'big-screen'), say = el('div', 'now'), h = el('h3'), meta = el('p', 'meta'), blurb = el('p', 'blurb'), acts = el('div', 'acts'), next = el('button', 'btn-next'), strips = el('div'), thumbs = [];
    next.type = 'button'; say.setAttribute('aria-live', 'polite');
    let at = 0;
    const play = () => {
      const it = eps[at], id = idOf(it), n = el(id ? 'iframe' : 'video');
      if (id) { n.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`; n.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; n.allowFullscreen = true; n.referrerPolicy = 'strict-origin-when-cross-origin'; }
      else { n.src = it.file; n.poster = pic(it); n.controls = n.autoplay = n.playsInline = true; }
      n.title = it.title; scr.replaceChildren(n); n.focus();
    };
    const show = (i, start) => {
      at = i; const it = eps[i], b = el('button', 'poster');
      sec.style.setProperty('--a', (it.colors || [])[0] || '#12a78c'); sec.style.setProperty('--b', (it.colors || [])[1] || '#27c9a9');
      sec.classList.toggle('light', !!it.light);
      b.type = 'button'; b.setAttribute('aria-label', `Play ${it.title}`); b.append(img(it), el('i', 'play')); b.addEventListener('click', play); scr.replaceChildren(b);
      h.textContent = it.title; meta.textContent = [`Season ${seas(it)}, episode ${num(i)}`, it.time].filter(Boolean).join(', '); blurb.textContent = it.blurb || it.note || '';
      next.textContent = i + 1 < eps.length ? `Next: ${eps[i + 1].title}` : 'Back to the first episode';
      thumbs.forEach((q, k) => { if (k === i) q.setAttribute('aria-current', 'true'); else q.removeAttribute('aria-current'); });
      if (start) { play(); const r = scr.getBoundingClientRect(); if (r.top < 70 || r.bottom > innerHeight) window.scrollTo({ top: scrollY + r.top - 90, behavior: still ? 'auto' : 'smooth' }); }
    };
    for (const n of all) {
      const strip = el('ol', 'eps'); strips.append(el('h3', 'season', `Season ${n}`), strip);
      eps.forEach((it, i) => {
      if (seas(it) !== n) return;
      const li = el('li'), b = el('button'), c = el('span', 'thumb'); b.type = 'button';
      c.append(img(it)); if (it.time) c.append(el('em', '', it.time));
      b.append(c, el('small', '', `Episode ${num(i)}`), el('b', '', it.title)); b.addEventListener('click', () => show(i, true)); thumbs[i] = b; li.append(b); strip.append(li);
      });
    }
    next.addEventListener('click', () => show((at + 1) % eps.length, true));
    acts.append(next);
    for (const [label, url] of info.links || []) { const a = el('a', '', label); a.href = url; a.target = '_blank'; a.rel = 'noopener'; acts.append(a); }
    say.append(meta, h, blurb, acts);
    const room = el('div', 'room'); room.append(scr, say);
    $('.body').replaceChildren(room, strips); show(eps.length - 1);
  }

  /* ---------- Music player ---------- */
  if (tracks.length) {
    const I = p => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
    const ring = d => I(`<g transform="${d}"><path class="st" d="M12 5a8 8 0 1 1-7.6 5.5"/><path d="M13 1v8L7.6 5z"/></g><text x="12" y="16.4">10</text>`);
    const ICON = {
      shuffle: I('<path class="st" d="M3 7h3.5c5 0 6 10 11 10H20M3 17h3.5c1.8 0 3-1.300 3.900-2.900M13.800 9.800C14.700 8.300 15.900 7 17.500 7H20"/><path d="M19 3.500 23 7l-4 3.500zM19 13.500l4 3.500-4 3.500z"/>'),
      prev: I('<path d="M5 5h2.600v14H5zM20 5v14L9 12z"/>'), next: I('<path d="M16.400 5H19v14h-2.600zM4 5v14l11-7z"/>'),
      back: ring(''), fwd: ring('translate(24) scale(-1 1)'),
      play: I('<path d="M7 4v16l13-8z"/>'), pause: I('<path d="M6 4h4.200v16H6zM13.800 4H18v16h-4.200z"/>'),
      loop: I('<path class="st" d="M4 12V9.500A3.500 3.500 0 0 1 7.500 6H18M20 12v2.500a3.500 3.500 0 0 1-3.500 3.500H6"/><path d="M17 2.500 21.500 6 17 9.500zM7 14.500 2.500 18 7 21.500z"/>'),
      vol: I('<path d="M3 9v6h4l5 4.500v-15L7 9z"/><path class="st" d="M15.500 8.500a5 5 0 0 1 0 7M18 6a8.500 8.500 0 0 1 0 12"/>'), mute: I('<path d="M3 9v6h4l5 4.500v-15L7 9z"/><path class="st" d="m16 9 6 6m0-6-6 6"/>')
    };
    const box = el('div', 'player');
    box.innerHTML = `<div class="screen"><video playsinline preload="metadata"></video></div>
      <div class="deck"><h2 id="p-title"></h2><p id="p-by"></p>
        <input id="p-seek" class="range" type="range" min="0" max="1000" value="0" aria-label="Song position">
        <div class="times"><span id="p-now">0:00</span><span id="p-all">0:00</span></div>
        <div class="keys">
          <button data-k="shuffle" aria-pressed="false" aria-label="Shuffle" title="Shuffle">${ICON.shuffle}</button>
          <button data-k="prev" aria-label="Previous song" title="Previous">${ICON.prev}</button>
          <button data-k="back" aria-label="Back 10 seconds" title="Back 10 seconds">${ICON.back}</button>
          <button data-k="play" class="big" aria-label="Play" title="Play">${ICON.play}</button>
          <button data-k="fwd" aria-label="Forward 10 seconds" title="Forward 10 seconds">${ICON.fwd}</button>
          <button data-k="next" aria-label="Next song" title="Next">${ICON.next}</button>
          <button data-k="loop" aria-pressed="false" aria-label="Loop: off" title="Loop: off">${ICON.loop}<i>1</i></button>
        </div>
        <div class="vol"><button data-k="mute" aria-label="Mute" title="Mute">${ICON.vol}</button><input id="p-vol" class="range" type="range" min="0" max="100" value="100" aria-label="Volume"></div>
        <p class="p-err" role="status"></p></div>`;
    const songs = el('div', 'songs'); songs.append(el('h3', '', plural(tracks.length, 'song')));
    const ol = el('ol'); songs.append(ol);
    $('.head').hidden = true; $('.body').replaceChildren(box, songs);
    const others = list('music').filter(t => !t.file); // YouTube links stay as cards below
    if (others.length) { const g = el('div', 'grid'); others.forEach((it, i) => { const a = el('a'); a.href = it.url; a.target = '_blank'; a.rel = 'noopener'; PARTS.music[1](a, it, i); g.append(a); }); $('.body').append(g); }

    const v = box.querySelector('video'), seek = $('#p-seek'), vol = $('#p-vol'), key = k => box.querySelector(`[data-k=${k}]`);
    const time = t => isFinite(t) ? `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}` : '0:00';
    const fill = r => r.style.setProperty('--p', `${(r.value - r.min) / (r.max - r.min) * 100}%`);
    const label = (b, t) => { b.setAttribute('aria-label', t); b.title = t; };
    let cur = 0, shuffle = false, loop = 'off', drag = false, past = [];
    const rows = tracks.map((t, i) => {
      const li = el('li'), b = el('button'), im = el('img'), tx = el('span'), d = el('span', 'len');
      if (t.cover) im.src = t.cover; im.alt = ''; tx.append(el('b', '', t.title), el('small', '', t.note || ''));
      b.append(im, tx, d); li.append(b); ol.append(li);
      b.addEventListener('click', () => i === cur ? toggle() : load(i, true));
      const probe = el('video'); probe.preload = 'metadata'; probe.src = t.file; probe.onloadedmetadata = () => { d.textContent = time(probe.duration); probe.removeAttribute('src'); };
      return b;
    });
    const play = () => v.play().catch(e => { if (e.name !== 'AbortError') $('.p-err').textContent = 'This song could not be played here.'; });
    const toggle = () => v.paused ? play() : v.pause();
    const load = (i, go) => {
      cur = i; const t = tracks[i];
      $('.p-err').textContent = ''; $('.screen').style.backgroundImage = t.cover ? `url(${t.cover})` : ''; v.poster = t.cover || ''; v.src = t.file; $('#p-title').textContent = t.title; $('#p-by').textContent = t.note || '';
      seek.value = 0; fill(seek); $('#p-now').textContent = '0:00';
      rows.forEach((r, n) => n === i ? r.setAttribute('aria-current', 'true') : r.removeAttribute('aria-current'));
      if ('mediaSession' in navigator && window.MediaMetadata) navigator.mediaSession.metadata = new MediaMetadata({ title: t.title, artist: 'AA. Music', artwork: t.cover ? [{ src: new URL(t.cover, location.href).href }] : [] });
      if (go) play();
    };
    const step = (dir, auto) => {
      const n = tracks.length;
      if (dir < 0 && (v.currentTime > 3 || n === 1)) { v.currentTime = 0; return; }
      if (dir < 0 && shuffle && past.length) return load(past.pop(), true);
      if (n === 1) { v.currentTime = 0; if (!auto || loop !== 'off') play(); return; }
      let to = cur + dir;
      if (shuffle) { do to = Math.floor(Math.random() * n); while (to === cur); past.push(cur); }
      else if (auto && to >= n && loop === 'off') return;
      load((to + n) % n, true);
    };
    const skip = s => { v.currentTime = Math.max(0, Math.min((v.duration || 0) - .1, v.currentTime + s)); };
    const DO = {
      play: toggle, prev: () => step(-1), next: () => step(1), back: () => skip(-10), fwd: () => skip(10),
      shuffle: () => { shuffle = !shuffle; past = []; key('shuffle').setAttribute('aria-pressed', shuffle); label(key('shuffle'), `Shuffle: ${shuffle ? 'on' : 'off'}`); },
      loop: () => {
        loop = tracks.length === 1 ? (loop === 'off' ? 'one' : 'off') : { off: 'all', all: 'one', one: 'off' }[loop];
        const b = key('loop'); b.setAttribute('aria-pressed', loop !== 'off'); b.classList.toggle('one', loop === 'one'); label(b, `Loop: ${{ off: 'off', all: 'all songs', one: 'this song' }[loop]}`);
      },
      mute: () => { v.muted = !v.muted; }
    };
    box.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) DO[b.dataset.k](); });
    v.addEventListener('click', toggle);
    ['play', 'pause'].forEach(n => v.addEventListener(n, () => { const on = !v.paused, b = key('play'); b.innerHTML = on ? ICON.pause : ICON.play; label(b, on ? 'Pause' : 'Play'); document.body.classList.toggle('playing', on); }));
    v.addEventListener('ended', () => { if (loop === 'one') { v.currentTime = 0; play(); } else step(1, true); });
    v.addEventListener('loadedmetadata', () => { $('#p-all').textContent = time(v.duration); });
    v.addEventListener('error', () => { $('.p-err').textContent = 'This song could not be loaded.'; });
    const tick = () => { if (drag || !v.duration) return; seek.value = v.currentTime / v.duration * 1000; fill(seek); $('#p-now').textContent = time(v.currentTime); seek.setAttribute('aria-valuetext', `${time(v.currentTime)} of ${time(v.duration)}`); };
    v.addEventListener('timeupdate', tick); v.addEventListener('seeked', tick);
    seek.addEventListener('input', () => { drag = true; fill(seek); $('#p-now').textContent = time(seek.value / 1000 * (v.duration || 0)); });
    seek.addEventListener('change', () => { drag = false; if (v.duration) v.currentTime = seek.value / 1000 * v.duration; });
    vol.addEventListener('input', () => { v.volume = vol.value / 100; v.muted = false; });
    v.addEventListener('volumechange', () => { const off = v.muted || !v.volume; vol.value = v.muted ? 0 : v.volume * 100; fill(vol); key('mute').innerHTML = off ? ICON.mute : ICON.vol; label(key('mute'), off ? 'Unmute' : 'Mute'); });
    if ('mediaSession' in navigator) [['play', play], ['pause', () => v.pause()], ['previoustrack', DO.prev], ['nexttrack', DO.next], ['seekbackward', DO.back], ['seekforward', DO.fwd]].forEach(([n, f]) => { try { navigator.mediaSession.setActionHandler(n, f); } catch (e) {} });
    fill(vol); load(0);
  }

  /* ---------- Home: overview lines and upcoming list ---------- */
  const FIRST = { comic: 'Chapter 1', novel: 'The Seventh Road, Chapter 1', music: 'First song', animation: 'First animation' };
  const strip = $('.strip');
  if (strip) {
    // Latest work inside each bar
    ['comic', 'novel', 'music', 'animation'].forEach(k => {
      const n = list(k).length, it = list(k)[n - 1], d = $('#d-' + k); if (!it) return;
      if (k === 'novel') { d.querySelector('.status').textContent = `Latest: chapter ${n}, ${it.title}`; return; }
      d.querySelector('.latest').textContent = it.title;
      d.querySelector('.status').textContent = k === 'comic' ? `Latest: chapter ${n}` : `Latest ${unit(k)}`;
      const tmp = el('a'); PARTS[k][1](tmp, it, n - 1, k); d.querySelector('.art').replaceChildren(tmp.querySelector('.cover'));
    });
    // Click a bar to open it, click again to minimise it. One stays open at a time.
    const panels = $$('.panel'), box = $('.drawers'), small = matchMedia('(max-width:860px)');
    const drawer = p => document.getElementById(p.getAttribute('aria-controls'));
    const arrange = () => panels.forEach(p => small.matches ? p.after(drawer(p)) : box.append(drawer(p))); // phones: each drawer sits under its own bar
    arrange(); small.addEventListener('change', arrange);
    panels.forEach(p => p.addEventListener('click', () => {
      const open = p.getAttribute('aria-expanded') !== 'true';
      panels.forEach(q => { const on = q === p && open; q.setAttribute('aria-expanded', on); drawer(q).classList.toggle('open', on); });
      strip.classList.toggle('open', open);
      if (open) setTimeout(() => {
        const t = small.matches ? p : drawer(p), r = t.getBoundingClientRect(), top = $('.bar').offsetHeight;
        if (small.matches ? r.top < top || r.top > innerHeight * .5 : r.bottom > innerHeight) scrollBy({ top: small.matches ? r.top - top : strip.getBoundingClientRect().top - top, behavior: still ? 'auto' : 'smooth' });
      }, 620);
    }));
  }
  const ul = $('.next');
  if (ul) {
    let next = list('upcoming');
    if (!next.length) next = ['novel', 'comic', 'music', 'animation'].filter(k => !list(k).length).map(k => ({ type: k, title: FIRST[k] }));
    if (!next.length) ul.append(el('li', 'none', 'New releases will be announced here.'));
    next.forEach(u => { const li = el('li'); li.append(el('span', '', NAME[u.type] || u.type), el('b', '', u.title), el('span', '', u.when || 'Date to be announced')); ul.append(li); });
  }

  /* ---------- Home: news strip, floating drawings, scene ---------- */
  const run = $('.run');
  if (run) {
    const last = k => list(k)[list(k).length - 1], nov = last('novel'), com = last('comic'), ani = last('animation');
    const news = [
      ['novel.html', nov ? `The Seventh Road: ${nov.title} is out now` : 'The Seventh Road is coming soon'],
      ['animation.html', ani ? `Animation: ${ani.title} is out now` : 'Animations are coming soon'],
      ['comic.html', com ? `Comic: ${com.title} is out now` : 'A new comic is on the way']
    ];
    for (let i = 0; i < 8; i++) news.forEach(([href, t]) => { const a = el('a', '', t); a.href = href; if (i) { a.tabIndex = -1; a.setAttribute('aria-hidden', 'true'); } run.append(a); });
    if (still) $('.scene svg').pauseAnimations();
    if (!still) {
      const top = $('.hero-top'), scene = $('.scene');
      if (matchMedia('(pointer:fine)').matches) addEventListener('pointermove', e => { top.style.setProperty('--mx', (e.clientX / innerWidth - .5) * 2); top.style.setProperty('--my', (e.clientY / innerHeight - .5) * 2); }, { passive: true });
      const move = () => { const r = scene.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) scene.style.setProperty('--s', (r.top / innerHeight).toFixed(3)); };
      addEventListener('scroll', move, { passive: true }); move();
    }
  }

  /* ---------- Home: one advert, two slides (the animation and the novel) ---------- */
  const ad = $('.ad');
  if (ad) {
    const sl = $$('.slide-ad'), dots = $$('.ad-nav button'), lines = data.overheard || [], q = $('.ad-novel blockquote'), src = $('.ad-novel a');
    let at = -1, k = 0, timer = 0, hold = false, seen = false, film = null;
    $('#ad-count').textContent = (a => { const n = Math.max(...a.map(e => e.season || 1)); return n > 1 ? `Season ${n} is out now` : `${plural(a.length, 'episode')}, out now`; })(list('animation'));
    const talk = () => { const it = lines[k++ % lines.length]; if (!it) return; q.replaceChildren(...it.say.map((t, i) => { const p = el('p', '', t); p.style.setProperty('--i', i); return p; })); src.href = `novel.html#chapter-${it.chapter}`; src.textContent = `Read Chapter ${it.chapter}`; };
    const show = n => { at = n; if (n === 1) talk(); sl.forEach((e, i) => { e.inert = i !== n; }); ad.style.setProperty('--at', n); dots.forEach((d, i) => d.setAttribute('aria-current', i === n)); if (film && n === 0) film.restart(); run(); wait(); };
    const run = () => { if (film) film[seen && at === 0 ? 'play' : 'pause'](); };
    const wait = () => { clearTimeout(timer); if (!still && !hold && seen) timer = setTimeout(() => show((at + 1) % sl.length), at === 0 && film ? film.length : 7000); };
    dots.forEach((d, i) => d.addEventListener('click', () => show(i)));
    ['pointerenter', 'focusin'].forEach(n => ad.addEventListener(n, e => { if (e.pointerType === 'touch') return; hold = true; wait(); }));
    ['pointerleave', 'focusout'].forEach(n => ad.addEventListener(n, () => { hold = false; wait(); }));
    let x0 = null; ad.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    ad.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 45) show((at + (d < 0 ? 1 : sl.length - 1)) % sl.length); }, { passive: true });
    new IntersectionObserver(es => { seen = es[0].isIntersecting; run(); wait(); }, { threshold: .3 }).observe(ad);
    const near = new IntersectionObserver(es => { if (!es[0].isIntersecting || !window.stickChase) return; near.disconnect(); $('.ad-fight').classList.add('staged'); film = stickChase($('.chase'), still); film.ready.then(() => { if (at === 0) { film.restart(); run(); wait(); } }); ad.film = film; }, { rootMargin: '700px' }); near.observe(ad);
    show(0);
  }

  /* ---------- Novel: the cast. Choose a figure, read about them below ---------- */
  const line = $('.cast .row');
  if (line) {
    const tabs = [...line.children], bios = $('.bios'); bios.classList.add('tabs');
    const pick = t => tabs.forEach(b => { const on = b === t; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; document.getElementById(b.getAttribute('aria-controls')).classList.toggle('on', on); });
    const centre = t => line.scrollTo({ left: t.offsetLeft - (line.clientWidth - t.offsetWidth) / 2, behavior: still ? 'auto' : 'smooth' });
    tabs.forEach((b, i) => {
      b.addEventListener('click', () => { pick(b); centre(b); const r = bios.getBoundingClientRect(); if (r.top > innerHeight * .72) scrollBy({ top: r.top - innerHeight * .5, behavior: still ? 'auto' : 'smooth' }); });
      b.addEventListener('keydown', e => { const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key]; if (to === undefined) return; e.preventDefault(); const t = tabs[(to + tabs.length) % tabs.length]; pick(t); centre(t); t.focus({ preventScroll: true }); });
    });
    const first = tabs.find(b => b.getAttribute('aria-selected') === 'true'); pick(first); line.scrollLeft = first.offsetLeft - (line.clientWidth - first.offsetWidth) / 2;
    line.style.setProperty('--full', line.scrollWidth + 'px');
  }

  /* ---------- Reader: novel.html#chapter-1, comic.html#chapter-2 ---------- */
  const site = $('#site'), reader = $('#reader');
  /* PDF pages: two at a time like an open book, one at a time on phones */
  const PDFJS = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/legacy/build/'; // Mozilla's PDF engine
  /* Reading: page colour, progress, and carrying on where you stopped (kept in this browser only) */
  const root = document.documentElement, keep = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } };
  const places = keep('aa-read') || {}, barLine = el('div', 'progress'), tools = el('div', 'read-tools'), pct = el('span', 'pct');
  const started = n => { const s = places[n]; return !!s && s.pct > 1 && s.pct < 99; };
  const setPct = v => { barLine.style.transform = `scaleX(${v / 100})`; barLine.setAttribute('aria-valuenow', v); pct.textContent = v + '%'; };
  const save = (n, more) => { places[n] = { ...places[n], ...more }; places.last = n; keep('aa-read', places); };
  const setPaper = k => { root.classList.remove('paper-light', 'paper-sepia', 'paper-dark'); if (k) root.classList.add('paper-' + k); tools.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.paper === k)); };
  const inky = (src, limit) => { // true for photos and shaded art, which should not be inverted on a dark page
    try { const c = el('canvas'), x = c.getContext('2d'); c.width = 80; c.height = 80; x.imageSmoothingQuality = 'high'; x.fillStyle = '#fff'; x.fillRect(0, 0, 80, 80); x.drawImage(src, 0, 0, 80, 80); const d = x.getImageData(0, 0, 80, 80).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11 < 150) n++; return n > limit; } catch (e) { return true; }
  };
  if (page === 'novel') {
    barLine.setAttribute('role', 'progressbar'); barLine.setAttribute('aria-label', 'Chapter progress'); barLine.setAttribute('aria-valuemin', 0); barLine.setAttribute('aria-valuemax', 100);
    const g = el('div', 'papers'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', 'Page colour');
    ['light', 'sepia', 'dark'].forEach(k => { const b = el('button', '', 'A'), t = k[0].toUpperCase() + k.slice(1) + ' page'; b.type = 'button'; b.dataset.paper = k; b.title = t; b.setAttribute('aria-label', t); b.addEventListener('click', () => { keep('aa-paper', k); setPaper(k); }); g.append(b); });
    tools.append(g, pct); $('.brand').after(tools); $('.bar').append(barLine);
  }
  let stopRead = () => {};
  const notice = (body, text, again) => { const p = el('p', 'resumed', text + ' '), b = el('button', '', 'Start from the beginning'); b.type = 'button'; b.addEventListener('click', () => { p.remove(); again(); }); p.append(b); body.before(p); };
  const trackText = (body, n) => { // remembers the paragraph at the top of the screen
    const parts = [...body.querySelectorAll('p,figure')], top = () => $('.bar').offsetHeight, s = places[n]; let raf = 0, busy = true, far = 0, rest = 0;
    const note = () => {
      raf = 0; const r = body.getBoundingClientRect(), v = Math.round(100 * Math.max(0, Math.min(1, (top() - r.top) / Math.max(1, r.height - innerHeight + top())))); setPct(v); clearTimeout(rest); if (busy || v < 2) return;
      const mark = () => { const i = parts.findIndex(p => p.getBoundingClientRect().bottom > top() + 8); far = v; save(n, { pct: v, at: i < 0 ? 0 : i, pdf: false }); };
      if (v >= far) mark(); else if (far < 99) rest = setTimeout(mark, 6000); // scrolling back up only counts if they stay there to read
    };
    const scroll = () => { if (!raf) raf = requestAnimationFrame(note); };
    const jump = () => { const p = parts[s.at]; if (p) scrollTo({ top: scrollY + p.getBoundingClientRect().top - top() - 24, behavior: 'instant' }); };
    addEventListener('scroll', scroll, { passive: true }); addEventListener('resize', scroll);
    stopRead = () => { stopRead = () => {}; cancelAnimationFrame(raf); clearTimeout(rest); removeEventListener('scroll', scroll); removeEventListener('resize', scroll); };
    const go = started(n) && !s.pdf && s.at > 0, ready = () => { busy = false; if (go) far = s.pct; note(); };
    if (!go) return requestAnimationFrame(ready);
    notice(body, `Continued from ${s.pct}%.`, () => { far = 0; save(n, { pct: 0, at: 0 }); scrollTo({ top: 0, behavior: 'instant' }); });
    const pics = [...body.querySelectorAll('img')]; pics.forEach(i => { i.loading = 'eager'; }); jump(); // pictures above change the height, so settle once they are in
    Promise.race([Promise.all(pics.map(i => i.decode().catch(() => {}))), new Promise(r => setTimeout(r, 2500))]).then(() => { if (!reader.hidden && body.contains(parts[0])) { jump(); ready(); } });
  };
  const showPlaces = () => { // "Read Chapter 1" becomes "Continue Chapter 1"
    const n = started(places.last) && list('novel')[places.last - 1] ? places.last : 0;
    const done = places.last && places[places.last].pct > 98 && list('novel')[places.last] ? places.last + 1 : 1; // finished one? offer the next
    $$('#site a.go').forEach(a => { a.textContent = n ? `Continue Chapter ${n}` : `Read Chapter ${done}`; a.href = `#chapter-${n || done}${n && places[n].pdf ? '-pdf' : ''}`; });
    $$('.toc > a').forEach((a, i) => { const s = places[i + 1], old = a.querySelector('small'); if (old) old.remove(); if (s && s.pct > 1) a.append(el('small', '', s.pct > 98 ? 'Finished' : `${s.pct}% read`)); });
  };
  let closeBook = () => {};
  const openBook = (home, ch, from, onPage) => {
    let gone = false, doc = null, at = 1, job = 0;
    const box = el('div', 'book-view'), stage = el('div', 'spread'), bar = el('div', 'book-bar'), count = el('span', 'where', 'Loading the book…');
    count.setAttribute('role', 'status'); stage.append(el('p', 'wait', 'Loading the book…'));
    const button = (cls, t, f) => { const b = el('button', cls, t); b.type = 'button'; b.addEventListener('click', f); return b; };
    const pair = () => box.clientWidth >= 760, first = p => pair() && p > 1 ? p - p % 2 : p; // the cover stands alone, then 2-3, 4-5...
    const shown = () => pair() && at > 1 ? [at, at + 1].filter(p => p <= doc.numPages) : [at];
    const turn = d => { if (!doc) return; const s = shown(), to = d > 0 ? s[s.length - 1] + 1 : first(Math.max(1, at - 1)); if (to < 1 || to > doc.numPages || to === at) return; at = to; draw(d); };
    const back = button('', 'Previous', () => turn(-1)), next = button('', 'Next', () => turn(1));
    const full = button('full', 'Full screen', () => document.fullscreenElement ? document.exitFullscreen() : box.requestFullscreen());
    if (!box.requestFullscreen) full.hidden = true;
    bar.append(back, count, next, full); box.append(stage, bar); home.append(box);
    const draw = async d => {
      const mine = ++job, nums = shown(), pages = await Promise.all(nums.map(p => doc.getPage(p))); if (gone || mine !== job) return;
      const base = pages[0].getViewport({ scale: 1 }), slots = pair() ? 2 : 1, isFull = document.fullscreenElement === box;
      const high = isFull ? box.clientHeight : slots === 2 ? Math.max(480, innerHeight - 150) : 1e4;
      const w = Math.floor(Math.min(box.clientWidth / slots, high * base.width / base.height)), sharp = Math.min(3, Math.max(2, devicePixelRatio || 1));
      const sheets = await Promise.all(pages.map(async (p, i) => {
        const v = p.getViewport({ scale: w * sharp / base.width }), c = el('canvas'); c.width = v.width; c.height = v.height; c.style.width = w + 'px';
        c.setAttribute('role', 'img'); c.setAttribute('aria-label', `Page ${nums[i]} of the PDF`);
        await p.render({ canvasContext: c.getContext('2d'), viewport: v }).promise; if (inky(c, 300)) c.classList.add('art'); return c;
      }));
      if (gone || mine !== job) return;
      stage.classList.toggle('two', sheets.length === 2); stage.replaceChildren(...sheets);
      if (d && !still) stage.animate([{ opacity: .2, transform: `translateX(${d * 26}px)` }, { opacity: 1, transform: 'none' }], { duration: 240, easing: 'ease-out' });
      count.textContent = `${nums.length === 2 ? `Pages ${nums[0]}–${nums[1]}` : `Page ${nums[0]}`} of ${doc.numPages}`;
      onPage(at, nums[nums.length - 1], doc.numPages);
      back.disabled = at === 1; next.disabled = nums[nums.length - 1] === doc.numPages;
      const after = nums[nums.length - 1] + 1; if (after <= doc.numPages) doc.getPage(after); // fetch ahead
    };
    home.addEventListener('first-page', () => { if (doc) { at = 1; draw(-1); } });
    const keys = e => { if (e.target.closest && e.target.closest('input,textarea') || e.altKey || e.ctrlKey || e.metaKey) return; if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); turn(e.key === 'ArrowRight' ? 1 : -1); } };
    let wide = 0, timer = 0; const fit = () => { clearTimeout(timer); timer = setTimeout(() => { if (!doc || box.clientWidth === wide && !document.fullscreenElement) return; wide = box.clientWidth; at = first(at); draw(); }, 150); };
    const screen = () => { full.textContent = document.fullscreenElement ? 'Exit full screen' : 'Full screen'; full.blur(); bar.classList.remove('show'); wide = 0; fit(); };
    box.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') bar.classList.toggle('show', e.clientY > innerHeight - 90); }); // full screen: the buttons stay hidden until the mouse reaches the bottom, or a tap
    let sx = 0, sy = 0; const zoomed = () => window.visualViewport && visualViewport.scale > 1.05;
    stage.addEventListener('touchstart', e => { sx = e.touches.length === 1 ? e.touches[0].clientX : NaN; sy = e.touches[0].clientY; }, { passive: true });
    stage.addEventListener('touchend', e => { const x = e.changedTouches[0].clientX - sx, y = e.changedTouches[0].clientY - sy; if (!zoomed() && Math.abs(x) > 45 && Math.abs(x) > Math.abs(y) * 1.6) turn(x < 0 ? 1 : -1); }, { passive: true });
    stage.addEventListener('click', e => { if (doc && matchMedia('(hover:hover)').matches) { const r = stage.getBoundingClientRect(); turn(e.clientX > r.left + r.width / 2 ? 1 : -1); } else if (document.fullscreenElement) bar.classList.toggle('show'); });
    addEventListener('keydown', keys); addEventListener('resize', fit); document.addEventListener('fullscreenchange', screen);
    closeBook = () => { gone = true; closeBook = () => {}; removeEventListener('keydown', keys); removeEventListener('resize', fit); document.removeEventListener('fullscreenchange', screen); if (doc) doc.loadingTask.destroy(); };
    (async () => {
      try {
        const lib = await import(PDFJS + 'pdf.min.mjs');
        lib.GlobalWorkerOptions.workerSrc = PDFJS + 'pdf.worker.min.mjs';
        const d = await lib.getDocument({ url: new URL(ch.pdf, document.baseURI).href, isEvalSupported: false }).promise;
        if (gone) return d.loadingTask.destroy(); doc = d; wide = box.clientWidth; at = first(Math.min(from, doc.numPages)); await draw();
      } catch (e) {
        if (gone) return; const p = el('p', 'wait', 'The pages could not be shown here. '), a = el('a', '', 'Open the PDF'); a.href = ch.pdf; a.target = '_blank'; a.rel = 'noopener'; p.append(a); stage.replaceChildren(p); bar.hidden = true;
      }
    })();
  };
  const route = () => {
    if (!reader) return;
    const m = location.hash.match(/^#chapter-(\d+)(-pdf)?$/), n = m && +m[1], ch = m && list(page)[n - 1], open = !!ch && !ch.file, was = !reader.hidden;
    site.hidden = open; reader.hidden = !open; root.classList.toggle('reading', open); stopRead(); $$('.resumed').forEach(p => p.remove()); if (page === 'novel') { setPaper(open ? keep('aa-paper') || 'light' : ''); setPct(0); if (!open) showPlaces(); }
    if (!open) { closeBook(); if (was) $('.body').closest('section').scrollIntoView({ behavior: 'instant' }); return; }
    $('#r-kind').textContent = page === 'novel' ? `${ch.volume || 'The Seventh Road'}, Chapter ${n}` : `Comic, chapter ${n}`; $('#r-title').textContent = ch.title;
    const body = $('#r-body'); body.className = 'r-' + page; body.replaceChildren();
    const asPdf = page === 'novel' && ch.pdf && (m[2] || !ch.text); closeBook(); reader.classList.toggle('wide', !!asPdf);
    if (page === 'novel' && ch.pdf && ch.text) {
      const s = el('div', 'modes'); s.setAttribute('role', 'group'); s.setAttribute('aria-label', 'How to read');
      [['Text', '', !asPdf], ['PDF pages', '-pdf', asPdf]].forEach(([t, h, on]) => { const a = el('a', '', t); a.href = `#chapter-${n}${h}`; if (on) a.setAttribute('aria-current', 'true'); s.append(a); });
      body.append(s);
    }
    if (asPdf) {
      const s = places[n], from = started(n) && s.page > 1 ? s.page : 1;
      const spot = el('div'); body.append(spot); if (from > 1) notice(body, `Continued from page ${from}.`, () => spot.dispatchEvent(new Event('first-page')));
      openBook(spot, ch, from, (p, last, all) => { const v = Math.round(100 * last / all); setPct(v); if (p > 1) save(n, { pct: v, page: p, pdf: true }); }); // looking at the cover does not move the saved place body.append(pdfLink(ch));
    }
    else if (page === 'novel') {
      String(ch.text || '').trim().split(/\n\s*\n/).forEach(raw => {
        const t = raw.trim().replace(/\s*\n\s*/g, ' '), pic = t.match(/^!\[(.*?)\]\((.*?)\)$/);
        if (pic) { const f = el('figure'), im = el('img'); im.src = pic[2]; im.alt = pic[1]; im.loading = 'lazy'; im.addEventListener('load', () => { if (inky(im, 1200)) im.classList.add('art'); }); f.append(im); return body.append(f); }
        if (t === '✦') { const b = el('p', 'break', '✦'); b.setAttribute('role', 'separator'); return body.append(b); }
        const p = el('p'); t.split(/\*([^*]+)\*/).forEach((s, i) => s && p.append(i % 2 ? el('em', '', s) : s)); body.append(p); // *italic*
      });
      if (ch.pdf) body.append(pdfLink(ch));
    }
    else { if (window.CREATIVE.comicNote) body.append(el('p', 'ai-note', window.CREATIVE.comicNote)); (ch.pages || []).forEach((src, i) => { const im = el('img'); if (i > 1) im.loading = 'lazy'; im.src = src; im.alt = `${ch.title}, page ${i + 1}`; body.append(im); }); }
    const nav = $('#r-nav'); nav.replaceChildren();
    [[n - 1, 'Previous chapter'], [n + 1, 'Next chapter']].forEach(([k, label]) => { const c = list(page)[k - 1]; if (!c || c.file) return; const a = el('a', k > n ? 'fwd' : '', label); a.href = `#chapter-${k}`; nav.append(a); });
    scrollTo({ top: 0, behavior: 'instant' });
    if (page === 'novel' && !asPdf) trackText(body, n);
  };
  if (page === 'comic' && list('comic').length && window.CREATIVE.comicNote) $('.body').after(el('p', 'ai-note', window.CREATIVE.comicNote));
  if ('scrollRestoration' in history && page === 'novel' && location.hash.startsWith('#chapter-')) history.scrollRestoration = 'manual';
  addEventListener('hashchange', route); route();

  /* ---------- Novel: the map of the six roads ---------- */
  const map = $('.map'), roads = list('roads');
  if (map && roads.length) {
    const box = $('.road-list'), info = $('.road-info'), lamp = map.querySelector('.lamp'), ways = [...map.querySelectorAll('.way')];
    const total = roads.reduce((s, r) => s + r.km, 0), from = i => roads.slice(0, i).reduce((s, r) => s + r.km, 0);
    let where = 0, raf = 0;
    const spot = km => { let i = 0; while (i < roads.length - 1 && km > roads[i].km) km -= roads[i++].km; const w = ways[i], p = w.getPointAtLength(w.getTotalLength() * km / roads[i].km); lamp.setAttribute('cx', p.x); lamp.setAttribute('cy', p.y); };
    const go = km => { // the lantern walks to the end of the chosen road
      cancelAnimationFrame(raf); const a = where, t0 = performance.now(), ms = still ? 0 : 500 + Math.abs(km - a) * 2.2;
      const step = t => { const k = ms ? Math.min(1, (t - t0) / ms) : 1, e = k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2; where = a + (km - a) * Math.max(0, e); spot(where); if (k < 1) raf = requestAnimationFrame(step); };
      step(t0);
    };
    const btns = roads.map((r, i) => { const b = el('button', 'rb-' + r.road.toLowerCase()); b.type = 'button'; b.append(el('i'), el('b', '', r.road), el('span', '', r.region), el('small', '', `${r.km} km`)); b.addEventListener('click', () => pick(i)); box.append(b); return b; });
    const pick = i => {
      const r = roads[i], end = from(i) + r.km; map.classList.add('chosen');
      btns.forEach((b, n) => b.setAttribute('aria-pressed', n === i));
      map.querySelectorAll('[data-road]').forEach(n => n.classList.toggle('on', +n.dataset.road === i));
      info.replaceChildren(el('p', 'song', r.song)); if (r.about) info.append(el('p', '', r.about));
      info.append(el('p', 'far', `${end} of ${total} km from the academy`)); go(end);
    };
    map.addEventListener('click', e => { const n = e.target.closest('[data-road]'); if (n) pick(+n.dataset.road); });
    info.append(el('p', 'song', 'The academy’s shoe song has one line for each road.'));
    new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { map.classList.add('drawn'); o.disconnect(); } }, { threshold: .25 }).observe(map);
  }

  /* ---------- Sliding highlight in the navbar ---------- */
  const links = $$('.bar nav a'), slide = $('.slide'), nav = $('.bar nav');
  links.forEach(a => { a.dataset.go = a.textContent.trim().toLowerCase(); }); // each link carries its section's colour
  let over = null; // the highlight previews the link under the mouse, then slides home
  const place = () => {
    const a = over || $('.bar nav a.on'); if (!a) return;
    links.forEach(l => l.classList.toggle('lit', l === a));
    slide.dataset.go = a.dataset.go; slide.style.width = a.offsetWidth + 'px'; slide.style.transform = `translateX(${a.offsetLeft}px) skewX(-7deg)`;
  };
  if (matchMedia('(hover:hover)').matches) {
    links.forEach(a => a.addEventListener('pointerenter', () => { over = a; place(); }));
    nav.addEventListener('pointerleave', () => { over = null; place(); });
  }
  place(); addEventListener('resize', place);

  /* ---------- Phone menu ---------- */
  const menu = el('button', 'menu'); menu.type = 'button'; menu.append(el('i'), el('i'), el('i')); nav.id = 'menu'; menu.setAttribute('aria-controls', 'menu');
  const setMenu = open => { document.documentElement.classList.toggle('menu-open', open); menu.setAttribute('aria-expanded', open); menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); };
  setMenu(false); nav.before(menu);
  menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
  links.forEach((a, i) => { a.style.setProperty('--i', i); a.addEventListener('click', () => setMenu(false)); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') { setMenu(false); menu.focus(); } });
  matchMedia('(min-width:861px)').addEventListener('change', () => setMenu(false));
  if (document.fonts) document.fonts.ready.then(() => { place(); requestAnimationFrame(() => slide.classList.add('ready')); });
  if (page === 'home') {
    let lock = null, timer = 0; // after a click the highlight glides straight to its target
    const unlock = () => { clearTimeout(timer); if (lock) { lock = null; mark(); } };
    const mark = () => {
      let cur = lock || 'home';
      if (!lock) {
        ['upcoming', 'contact'].forEach(id => { if ($('#' + id).getBoundingClientRect().top < innerHeight * .4) cur = id; });
        if (scrollY > 0 && innerHeight + scrollY >= document.documentElement.scrollHeight - 4) cur = 'contact';
      }
      links.forEach(a => { const on = a.getAttribute('href') === '#' + cur; a.classList.toggle('on', on); on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
      place();
    };
    $$('a[href^="#"]').forEach(a => a.addEventListener('click', () => { lock = a.getAttribute('href').slice(1); mark(); clearTimeout(timer); timer = setTimeout(unlock, 600); }));
    ['wheel', 'touchmove'].forEach(e => addEventListener(e, unlock, { passive: true }));
    addEventListener('scroll', () => { if (lock) { clearTimeout(timer); timer = setTimeout(unlock, 200); } mark(); }, { passive: true });
    mark();
  }

  /* ---------- Rain over the novel cover ---------- */
  const cv = $('#rain');
  if (cv && !still) {
    const x = cv.getContext('2d'); let W, H, drops, raf = 0;
    const size = () => { W = cv.width = cv.offsetWidth; H = cv.height = cv.offsetHeight; drops = Array.from({ length: Math.round(W * H / 6500) }, () => ({ x: Math.random() * W * 1.1, y: Math.random() * H, l: 10 + Math.random() * 18, v: 7 + Math.random() * 7 })); };
    const draw = () => {
      x.clearRect(0, 0, W, H); x.strokeStyle = 'rgba(205,225,230,.2)'; x.lineWidth = 1; x.beginPath();
      for (const d of drops) { x.moveTo(d.x, d.y); x.lineTo(d.x - d.l * .16, d.y + d.l); d.y += d.v; d.x -= d.v * .16; if (d.y > H) { d.y = -d.l; d.x = Math.random() * W * 1.1; } }
      x.stroke(); raf = requestAnimationFrame(draw);
    };
    size(); addEventListener('resize', size);
    new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); if (e.isIntersecting) draw(); }).observe(cv);
  }

  $('#yr').textContent = new Date().getFullYear();
})();
