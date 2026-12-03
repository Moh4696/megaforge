/* MEGAFORGE landing page.
   One pinned "theatre" (CSS sticky) holds the hero and the three transformations; a single
   scrubbed GSAP timeline drives it. Each toy box is a real CSS 3D box; during its chapter the
   box window becomes the stage and its clip is scrubbed frame by frame with the scroll. */
(() => {
  'use strict';
  const { chapters, products } = window.MF;
  const gsap = window.gsap, ST = window.ScrollTrigger;
  gsap.registerPlugin(ST);
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse = matchMedia('(hover: none) and (pointer: coarse)').matches;
  const isMobile = () => innerWidth <= 760;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const pad = n => String(n).padStart(2, '0');

  /* ------------------------------------------------------------------ build boxes */
  const boxesEl = $('#boxes');
  const boxes = chapters.map((c, i) => {
    const el = document.createElement('div');
    el.className = 'box is-hero';
    el.dataset.i = i;
    el.style.setProperty('--c', c.bg);
    el.style.setProperty('--box', c.box);
    el.style.setProperty('--band', c.band);
    el.style.setProperty('--accent', c.accent);
    el.setAttribute('role', 'button');
    el.setAttribute('aria-label', `Watch ${c.name} transform`);
    el.tabIndex = 0;
    el.innerHTML = `
      <div class="box-intro"><div class="box-tilt"><div class="cube">
        <div class="box-shadow"></div>
        <div class="face side r"><div class="stripe"></div><div class="tag"></div><div class="vt">ROBOTS BUILT TO CHANGE</div></div>
        <div class="face side l"><div class="stripe"></div><div class="tag"></div><div class="vt">MEGAFORGE No.${c.no}</div></div>
        <div class="face back"><div class="bk-h">${c.name}</div><div class="bk-pair"><div style="background-image:url(${c.art})"></div><div style="background-image:url(${c.vehicle})"></div></div><div class="bk-row"><span>Robot to vehicle<br>${c.steps} steps</span><div class="bars"></div></div></div>
        <div class="face topf"></div>
        <!-- front face last: renderers that flatten 3D paint it on top instead of the mirrored back -->
        <div class="face front">
          <div class="tab"><i></i></div>
          <div class="band-top"><svg><use href="#crest"/></svg><span class="wm">MEGAFORGE</span><span class="no">No.${c.no}</span></div>
          <div class="window"><img src="${c.art}" alt="${c.name} in robot mode" decoding="async"><video muted playsinline preload="none" disablepictureinpicture></video><div class="glare"></div></div>
          <div class="band-bot"><b class="nm">${c.name}</b><span class="cls">${c.cls} &middot; ${c.steps} STEPS</span><span class="age">AGES 8+</span></div>
        </div>
      </div></div></div>`;
    boxesEl.appendChild(el);
    return el;
  });
  const intros = boxes.map(b => $('.box-intro', b));
  const tilts = boxes.map(b => $('.box-tilt', b));
  const windows = boxes.map(b => $('.window', b));

  /* chapter step lists */
  const copies = $$('.ch-copy');
  copies.forEach((el, i) => {
    $('.ch-steps', el).innerHTML = chapters[i].stepNames.map(s => `<li>${s}</li>`).join('');
  });
  const stepLis = copies.map(el => $$('.ch-steps li', el));
  const stepNs = copies.map(el => $('.step-n', el));
  const meters = copies.map(el => $('.meter-bar i', el));
  const bignames = $$('.bigname');

  /* parts tags (chapter 3) */
  const partsEl = $('#parts');
  const partTags = (chapters[2].parts || []).map(p => {
    const t = document.createElement('div');
    t.className = 'part';
    t.style.left = p.x + '%';
    t.style.top = p.y + '%';
    t.innerHTML = `<b>${p.n}</b><span>${p.label}</span>`;
    partsEl.appendChild(t);
    return t;
  });

  /* ------------------------------------------------------------------ layout */
  const theatre = $('#theatre'), track = $('#transform');
  const SEG = { T1: 0.15, S1: 1.15, T2: 4.15, S2: 5.25, T3: 8.25, S3: 9.35, OUT: 12.35, END: 12.95 };
  const S_START = [SEG.S1, SEG.S2, SEG.S3];
  const FH = 2.12;          // box front height / width
  const TAB = 0.12;         // hang tab height / width
  let L = {};

  function layout() {
    const vw = theatre.clientWidth || innerWidth, vh = theatre.clientHeight || innerHeight;
    const nav = isMobile() ? 60 : 72, mob = isMobile();
    let bw, cx, top;
    if (mob) {
      const avail = vh - nav - 200;
      bw = Math.min(avail / (FH + TAB), vw * 0.62);
      cx = vw / 2;
      top = nav + 8 + bw * TAB;
    } else {
      const avail = vh - nav - vh * 0.06;
      bw = Math.min(avail / (FH + TAB), vw * 0.3);
      cx = vw * 0.63;
      top = nav + vh * 0.02 + bw * TAB;
    }
    const fh = bw * FH;
    // hero shelf: front box about 44% of the viewport tall on desktop, bottom-right corner
    const hs = mob ? (vh * 0.34) / fh : (vh * 0.46) / fh;
    const hbw = bw * hs;
    const hx0 = mob ? vw - hbw * 0.62 : vw - Math.max(hbw * 0.75, vw * 0.07);
    const hby = vh - (mob ? vh * 0.035 : vh * 0.045);
    return {
      vw, vh, bw, fh, mob,
      stage: { cx, by: top + fh },
      hero: [
        { cx: hx0, by: hby, s: hs, ry: -18, rz: 2 },
        { cx: hx0 - hbw * 0.72, by: hby - vh * 0.012, s: hs * 0.93, ry: -14, rz: -3 },
        { cx: hx0 - hbw * 1.42, by: hby - vh * 0.024, s: hs * 0.86, ry: -10, rz: -6 }
      ],
      win: {
        left: cx - bw / 2 + bw * 0.03, top: top + bw * (0.03 + 0.14 + 0.025),
        w: bw * 0.94, h: bw * 0.94 * 16 / 9
      }
    };
  }
  const pose = (cx, by, s, ry, rz = 0, rx = 0) => ({ x: cx - L.bw / 2, y: by - L.fh, scale: s, rotationY: ry, rotationZ: rz, rotationX: rx });
  const heroPose = i => { const h = L.hero[i]; return pose(h.cx, h.by, h.s, h.ry, h.rz); };
  const stagePose = (ry = -12) => pose(L.stage.cx, L.stage.by, 1, ry, 0);
  const parkPose = i => { const h = L.hero[i]; return pose(h.cx + L.vw * 0.2, h.by + L.vh * 0.9, h.s, h.ry - 30, h.rz + 14); };
  const enterPose = () => pose(L.vw + L.bw * 0.9, L.stage.by + L.vh * 0.08, 0.92, 190, 8);
  const exitPose = () => pose(-L.bw * 0.9, L.stage.by + L.vh * 0.12, 0.85, 60, -10);

  function applyLayout() {
    L = layout();
    track.style.height = Math.round((SEG.END + 1) * L.vh) + 'px';
    boxesEl.style.setProperty('--bw', L.bw.toFixed(2) + 'px');
    Object.assign(partsEl.style, { left: L.win.left + 'px', top: L.win.top + 'px', width: L.win.w + 'px', height: L.win.h + 'px' });
    gsap.set(copies, { yPercent: L.mob ? 0 : -46 });
    gsap.set(bignames, { yPercent: -50 });
    resizeSparks();
  }

  /* ------------------------------------------------------------------ video scrub */
  const vids = chapters.map((c, i) => {
    const el = $('video', windows[i]);
    const v = { el, want: 0, ready: false, dur: 0, loading: false, p: 0 };
    el.addEventListener('loadedmetadata', () => { v.dur = el.duration || 0; });
    el.addEventListener('loadeddata', () => { v.ready = true; v.dur = el.duration || v.dur; seek(v, true); });
    el.addEventListener('seeked', () => { windows[i].classList.add('live'); seek(v); });
    return v;
  });
  function seek(v, force) {
    if (!v.ready || (v.el.seeking && !force)) return;
    const t = clamp(v.p, 0, 1) * Math.max(0, v.dur - 0.05);
    if (force || Math.abs(v.el.currentTime - t) > 1 / 50) {
      try { v.el.currentTime = t; } catch (e) { /* not seekable yet */ }
    }
  }
  async function loadVideo(i) {
    const v = vids[i];
    if (v.loading) return;
    v.loading = true;
    const url = L.mob || coarse ? chapters[i].videoM : chapters[i].video;
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(res.status);
      const blob = await res.blob();       // a Blob is always seekable, no byte-range server needed
      v.el.src = URL.createObjectURL(blob);
      v.el.load();
      if (coarse) { v.el.play().then(() => v.el.pause()).catch(() => {}); }
    } catch (e) {
      // clip missing or the network dropped: the still art stays in the window; try again in a while, not on every scroll tick
      setTimeout(() => { v.loading = false; }, 15000);
    }
  }

  /* hook for tools/record.py: load every clip up front and report when they are idle */
  window.__megaforge = {
    loadAll: () => chapters.forEach((c, i) => loadVideo(i)),
    clips: () => vids.map(v => ({ ready: v.ready, seeking: v.el.seeking }))
  };

  /* ------------------------------------------------------------------ sparks */
  const cvs = $('#sparks'), ctx = cvs.getContext('2d');
  let sparks = [], sparkRAF = 0, dpr = 1;
  function resizeSparks() {
    dpr = Math.min(2, devicePixelRatio || 1);
    cvs.width = Math.round(L.vw * dpr);
    cvs.height = Math.round(L.vh * dpr);
  }
  const SPARK_COLS = ['#ffffff', '#FFC803', '#2FE6D8', '#ffe9a6'];
  function emit(n) {
    if (reduce) return;
    const w = L.win;
    for (let k = 0; k < n; k++) {
      const edge = Math.random();
      const x = w.left + w.w * (0.15 + Math.random() * 0.7);
      const y = w.top + w.h * (0.25 + Math.random() * 0.55);
      const a = Math.random() * Math.PI * 2, sp = 4 + Math.random() * 9;
      sparks.push({ x, y, vx: Math.cos(a) * sp + (edge > 0.5 ? 3 : -3), vy: Math.sin(a) * sp - 4, life: 1, d: 0.022 + Math.random() * 0.03, c: SPARK_COLS[(Math.random() * SPARK_COLS.length) | 0], w: 1.5 + Math.random() * 2.5 });
    }
    if (sparks.length > 260) sparks.splice(0, sparks.length - 260);
    if (!sparkRAF) sparkRAF = requestAnimationFrame(drawSparks);
  }
  function drawSparks() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, L.vw, L.vh);
    ctx.lineCap = 'round';
    for (const s of sparks) {
      s.vy += 0.42; s.vx *= 0.985; s.x += s.vx; s.y += s.vy; s.life -= s.d;
      ctx.globalAlpha = clamp(s.life, 0, 1);
      ctx.strokeStyle = '#14152a';
      ctx.lineWidth = s.w + 2.5;
      ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - s.vx * 2.2, s.y - s.vy * 2.2); ctx.stroke();
      ctx.strokeStyle = s.c;
      ctx.lineWidth = s.w;
      ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - s.vx * 2.2, s.y - s.vy * 2.2); ctx.stroke();
    }
    sparks = sparks.filter(s => s.life > 0);
    ctx.globalAlpha = 1;
    sparkRAF = sparks.length ? requestAnimationFrame(drawSparks) : 0;
    if (!sparks.length) ctx.clearRect(0, 0, L.vw, L.vh);
  }

  /* ------------------------------------------------------------------ master timeline */
  const prog = [{ p: 0 }, { p: 0 }, { p: 0 }];
  const bg = $('#thBg'), wipe = $('#thWipe'), grid = $('#thGrid'), crest = $('#crestGiant');
  const heroCopy = $('#heroCopy'), cue = $('#scrollCue'), hud = $('#hud'), nav = $('#nav');
  const hudSpans = $$('span', hud);
  let tl;

  function wipeTo(t, color, dur = 1) {
    tl.set(wipe, { backgroundColor: color }, t);
    tl.fromTo(wipe, { xPercent: 110 }, { xPercent: 0, ease: 'power2.in', duration: dur * 0.5, immediateRender: false }, t);
    tl.set(bg, { backgroundColor: color }, t + dur * 0.5);
    tl.fromTo(wipe, { xPercent: 0 }, { xPercent: -125, ease: 'power2.out', duration: dur * 0.5, immediateRender: false }, t + dur * 0.5);
  }

  function buildTimeline() {
    gsap.set(boxes, { transformOrigin: '50% 100%', force3D: true });
    boxes.forEach((b, i) => gsap.set(b, { ...heroPose(i), zIndex: 3 - i }));
    gsap.set(bignames, { autoAlpha: 0 });
    gsap.set(copies, { autoAlpha: 0 });
    gsap.set(crest, { xPercent: -50 });
    gsap.set(wipe, { x: 0, xPercent: 110 });   // the CSS translateX(110%) would otherwise be read as a fixed px offset

    tl = gsap.timeline({ paused: true, defaults: { ease: 'power3.inOut' } });
    tl.to({}, { duration: SEG.END }, 0);   // fixes the total length

    /* T1: hero -> chapter 1 */
    const T1 = SEG.T1;
    wipeTo(T1, chapters[0].bg, 1);
    tl.to(heroCopy, { autoAlpha: 0, x: -90, duration: 0.45, ease: 'power2.in' }, T1);
    tl.to(cue, { autoAlpha: 0, duration: 0.2 }, T1);
    tl.to(crest, { scale: 1.5, autoAlpha: 0, y: -L.vh * 0.1, duration: 0.6, ease: 'power2.in' }, T1);
    tl.fromTo(boxes[0], { ...heroPose(0) }, { ...stagePose(-14), duration: 1, immediateRender: false }, T1);
    tl.fromTo(boxes[1], { ...heroPose(1) }, { ...parkPose(1), duration: 0.7, ease: 'power2.in', immediateRender: false }, T1);
    tl.fromTo(boxes[2], { ...heroPose(2) }, { ...parkPose(2), duration: 0.6, ease: 'power2.in', immediateRender: false }, T1 + 0.05);
    tl.set(boxes, { className: 'box' }, T1 + 0.01);
    tl.to(hud, { autoAlpha: 1, duration: 0.3 }, T1 + 0.6);

    chapters.forEach((c, i) => {
      const S = S_START[i];
      const T = S - (i === 0 ? 1 : 1.1);
      const next = i < 2 ? S_START[i + 1] - 1.1 : SEG.OUT;
      /* chapter copy and giant name in */
      tl.fromTo(copies[i], { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power3.out', immediateRender: false }, T + 0.6);
      tl.fromTo(bignames[i], { autoAlpha: 0, x: L.vw * 0.35 }, { autoAlpha: 1, x: L.vw * 0.08, duration: 0.5, ease: 'power3.out', immediateRender: false }, T + 0.55);
      /* scrub */
      tl.fromTo(prog[i], { p: 0 }, { p: 1, ease: 'none', duration: 3, immediateRender: false }, S);
      tl.fromTo(boxes[i], { rotationY: -14 }, { rotationY: -5, ease: 'sine.inOut', duration: 3, immediateRender: false }, S);
      tl.fromTo(bignames[i], { x: L.vw * 0.08 }, { x: -L.vw * 0.32, ease: 'none', duration: 3, immediateRender: false }, S);
      /* out */
      tl.to(copies[i], { autoAlpha: 0, y: -50, duration: 0.35, ease: 'power2.in' }, next);
      tl.to(bignames[i], { autoAlpha: 0, duration: 0.3 }, next);
    });

    /* T2 / T3: box swap with a chevron wipe */
    [[0, 1, SEG.T2], [1, 2, SEG.T3]].forEach(([a, b, t]) => {
      wipeTo(t, chapters[b].bg, 1.1);
      tl.fromTo(boxes[a], { ...stagePose(-5) }, { ...exitPose(), duration: 0.75, ease: 'power3.in', immediateRender: false }, t);
      tl.set(boxes[b], { zIndex: 5 }, t);
      tl.set(boxes[a], { zIndex: 1 }, t + 0.4);
      tl.fromTo(boxes[b], { ...enterPose() }, { ...stagePose(-14), duration: 0.8, ease: 'power3.out', immediateRender: false }, t + 0.3);
    });

    /* OUT: back to the red grid, the last box lifts away into the shelf */
    wipeTo(SEG.OUT, '#EE1C47', 0.6);
    tl.to(boxes[2], { y: () => L.stage.by - L.fh - L.vh * 0.35, scale: 0.78, rotationY: 14, autoAlpha: 0, duration: 0.6, ease: 'power2.in' }, SEG.OUT);
    tl.to(hud, { autoAlpha: 0, duration: 0.2 }, SEG.OUT);

    ST.create({
      trigger: track, start: 'top top', end: 'bottom bottom',
      onUpdate: self => { tl.progress(self.progress); apply(); },
      onRefresh: self => { tl.progress(self.progress); apply(); }
    });
  }

  /* per-frame state that is not a plain tween: videos, steps, meters, HUD, nav, sparks */
  const last = [0, 0, 0];
  const STEP_AT = [0.001, 0.22, 0.45, 0.68, 0.94];
  function apply() {
    const t = tl.time();
    let active = -1;
    if (t >= SEG.T1 + 0.5) active = t < SEG.T2 + 0.55 ? 0 : t < SEG.T3 + 0.55 ? 1 : t < SEG.OUT + 0.3 ? 2 : -1;
    chapters.forEach((c, i) => {
      const p = prog[i].p;
      vids[i].p = p;
      seek(vids[i]);
      const at = c.stepAt || STEP_AT;
      stepLis[i].forEach((li, k) => li.classList.toggle('on', p >= at[Math.min(k, at.length - 1)]));
      stepNs[i].textContent = pad(Math.round(p * c.steps));
      meters[i].style.transform = `scaleX(${p.toFixed(4)})`;
      const dp = Math.abs(p - last[i]);
      if (i === active && dp > 0.0005 && p > 0.05 && p < 0.95) emit(Math.min(10, Math.ceil(dp * 500)));
      last[i] = p;
    });
    // parts diagram tags
    const pa = chapters[2].partsAt, p3 = prog[2].p;
    partTags.forEach((tag, k) => {
      const lo = pa[0] + k * 0.025, hi = pa[1] - (partTags.length - k) * 0.012;
      const o = p3 < lo ? 0 : p3 > hi ? clamp(1 - (p3 - hi) / 0.04, 0, 1) : clamp((p3 - lo) / 0.03, 0, 1);
      tag.style.opacity = o.toFixed(3);
      tag.style.transform = `translate(-50%, -50%) scale(${(0.7 + 0.3 * o).toFixed(3)})`;
    });
    hudSpans.forEach((s, i) => s.classList.toggle('on', i === active));
    hud.classList.toggle('lite', active === 2);
    nav.classList.toggle('dark', active === 0 || active === 1);
    // start loading the next clip a little early
    if (t > SEG.T1 - 0.1) loadVideo(0);
    if (t > SEG.S1 + 1) loadVideo(1);
    if (t > SEG.S2 + 1) loadVideo(2);
  }

  /* ------------------------------------------------------------------ pointer: tilt, glare, parallax */
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    mouse.tx = (e.clientX / innerWidth) * 2 - 1;
    mouse.ty = (e.clientY / innerHeight) * 2 - 1;
  }, { passive: true });
  function pointerLoop(now) {
    if (coarse) { mouse.tx = Math.sin(now / 1900) * 0.5; mouse.ty = Math.cos(now / 2600) * 0.3; }
    mouse.x += (mouse.tx - mouse.x) * 0.07;
    mouse.y += (mouse.ty - mouse.y) * 0.07;
    const mx = mouse.x, my = mouse.y;
    tilts.forEach(t => { t.style.transform = `rotateY(${(mx * 11).toFixed(2)}deg) rotateX(${(-my * 7).toFixed(2)}deg)`; });
    boxesEl.style.setProperty('--gx', (32 + mx * 28).toFixed(1) + '%');
    crest.style.translate = `${(-mx * 16).toFixed(1)}px ${(-my * 12).toFixed(1)}px`;
    grid.style.translate = `${(-mx * 10).toFixed(1)}px ${(-my * 8).toFixed(1)}px`;
    bignames.forEach(b => { b.style.translate = `${(mx * 26).toFixed(1)}px 0`; });
    requestAnimationFrame(pointerLoop);
  }

  /* ------------------------------------------------------------------ smooth scroll */
  let lenis = null;
  function startScroll() {
    if (!reduce && window.Lenis) {
      lenis = new window.Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 0.9 });
      lenis.on('scroll', ST.update);
      gsap.ticker.add(time => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    }
  }
  /* past the pinned theatre the page scrolls under the nav: give it a red backing */
  const navSolid = () => nav.classList.toggle('solid', scrollY > track.offsetTop + track.offsetHeight - innerHeight + 8);
  addEventListener('scroll', navSolid, { passive: true });
  function scrollToY(y) {
    if (lenis) lenis.scrollTo(y, { duration: 2.2, easing: t => 1 - Math.pow(1 - t, 3) });
    else scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  }
  const chapterY = i => track.offsetTop + (S_START[i] + 0.02) / (SEG.END) * (track.offsetHeight - L.vh);
  boxes.forEach((b, i) => {
    const go = () => { if (tl.time() < SEG.T1 + 0.2) scrollToY(chapterY(i)); };
    b.addEventListener('click', go);
    b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });
  $$('[data-goto]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); scrollToY(chapterY(+a.dataset.goto)); }));
  $$('a[href^="#"]:not([data-goto])').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    const target = id === '#top' ? document.body : $(id);
    if (!target) return;
    e.preventDefault();
    scrollToY(id === '#top' ? 0 : target.getBoundingClientRect().top + scrollY);
  }));

  /* ------------------------------------------------------------------ shelf cards */
  const cardsEl = $('#cards');
  products.forEach((p, i) => {
    const el = document.createElement('article');
    el.className = 'card';
    el.style.setProperty('--c', p.bg);
    el.innerHTML = `
      <div class="card-media">
        <img class="r" src="${p.robot}" alt="${p.name} in robot mode" loading="lazy">
        <img class="v" src="${p.vehicle}" alt="${p.name} in vehicle mode" loading="lazy">
        <span class="num">No.${pad(i + 1)}</span>
        ${p.steps ? '<button class="flip" type="button">Convert</button>' : ''}
      </div>
      <div class="card-body">
        <span class="cls">${p.cls}</span>
        <h3>${p.name}</h3>
        <p class="spec">${p.steps ? `${p.alt} &middot; ${p.height} &middot; ${p.steps} steps` : `${p.alt} &middot; ${p.height}`}</p>
        <div class="card-row"><b>$${p.price}</b><button class="btn btn-light add" data-sku="${p.sku}">Add to cart</button></div>
      </div>`;
    cardsEl.appendChild(el);
    const flip = $('.flip', el);
    if (flip) flip.addEventListener('click', () => el.classList.toggle('vehicle'));
    if (!coarse && !reduce) {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `rotateY(${(x * 12).toFixed(2)}deg) rotateX(${(-y * 10).toFixed(2)}deg) translateZ(10px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    }
  });
  const cards = $$('.card');
  $$('.mode-toggle button').forEach(b => b.addEventListener('click', () => {
    $$('.mode-toggle button').forEach(x => x.classList.toggle('on', x === b));
    const veh = b.dataset.mode === 'vehicle';
    cards.forEach((c, i) => { setTimeout(() => c.classList.toggle('vehicle', veh && products[i].steps > 0), i * 90); });
  }));

  /* collector poster tilt */
  const drop = $('#collector'), dropTilt = $('.drop-tilt');
  if (!coarse && !reduce) {
    drop.addEventListener('pointermove', e => {
      const r = dropTilt.getBoundingClientRect();
      const x = clamp((e.clientX - r.left) / r.width - 0.5, -0.7, 0.7), y = clamp((e.clientY - r.top) / r.height - 0.5, -0.7, 0.7);
      dropTilt.style.transform = `rotateY(${(x * 14).toFixed(2)}deg) rotateX(${(-y * 10).toFixed(2)}deg)`;
      dropTilt.style.setProperty('--gx', (30 + x * 60).toFixed(1) + '%');
    });
    drop.addEventListener('pointerleave', () => { dropTilt.style.transform = ''; });
  }

  /* ------------------------------------------------------------------ cart */
  const KEY = 'megaforge-cart';
  let cart = {};
  try { cart = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { cart = {}; }
  const bySku = Object.fromEntries(products.map(p => [p.sku, p]));
  const toastEl = $('#toast');
  let toastT = 0;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove('on'), 2400);
  }
  function renderCart() {
    const list = $('#cartList');
    const items = Object.entries(cart).filter(([sku, q]) => bySku[sku] && q > 0);
    let sum = 0, count = 0;
    list.innerHTML = items.length ? items.map(([sku, q]) => {
      const p = bySku[sku]; sum += p.price * q; count += q;
      return `<li><img src="${p.robot}" alt=""><div><div class="nm">${p.name}</div><div class="cl">${p.cls}</div><div class="qty"><button data-q="-1" data-sku="${sku}" aria-label="One fewer">-</button><span>${q}</span><button data-q="1" data-sku="${sku}" aria-label="One more">+</button></div></div><b class="pr">$${p.price * q}</b></li>`;
    }).join('') : '<li class="cart-empty">Your cart is empty. The shelf is right there.</li>';
    $('#cartSum').textContent = '$' + sum;
    $('#cartCount').textContent = count;
    try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) { /* private mode */ }
  }
  function setCart(open) {
    document.body.classList.toggle('cart-open', open);
    $('#cart').setAttribute('aria-hidden', String(!open));
    if (lenis) open ? lenis.stop() : lenis.start();
  }
  document.addEventListener('click', e => {
    const add = e.target.closest('.add');
    if (add) {
      const sku = add.dataset.sku;
      cart[sku] = (cart[sku] || 0) + 1;
      renderCart();
      const btn = $('#cartBtn');
      btn.classList.remove('bump'); void btn.offsetWidth; btn.classList.add('bump');
      toast(`${bySku[sku].name} added to cart`);
      return;
    }
    const q = e.target.closest('[data-q]');
    if (q) { cart[q.dataset.sku] = Math.max(0, (cart[q.dataset.sku] || 0) + +q.dataset.q); renderCart(); }
  });
  $('#cartBtn').addEventListener('click', () => setCart(true));
  $('#cartX').addEventListener('click', () => setCart(false));
  $('#scrim').addEventListener('click', () => setCart(false));
  addEventListener('keydown', e => { if (e.key === 'Escape') setCart(false); });
  $('#checkout').addEventListener('click', () => toast(Object.keys(cart).some(k => cart[k] > 0) ? 'Checkout opens at launch' : 'Add a figure first'));
  renderCart();

  /* newsletter (front end only; connect to the client's email tool at launch) */
  $('#news').addEventListener('submit', e => {
    e.preventDefault();
    const inp = $('#newsEmail'), msg = $('#newsMsg');
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inp.value.trim());
    msg.classList.toggle('err', !ok);
    msg.textContent = ok ? 'Sign-up opens at launch. Nothing was sent or saved.' : 'Enter a valid email address.';   // preview: not wired to a mail tool
    if (ok) inp.value = '';
  });
  $('#newsEmail').addEventListener('input', () => { $('#newsMsg').textContent = ''; });

  /* ------------------------------------------------------------------ boot */
  function preload(srcs, onStep) {
    let done = 0;
    return Promise.all(srcs.map(src => new Promise(res => {
      const im = new Image();
      im.onload = im.onerror = () => { done++; onStep(done / srcs.length); res(); };
      im.src = src;
    })));
  }
  function intro() {
    const loader = $('#loader');
    const lines = $$('.hero-title .ln > span');
    const t = gsap.timeline({ defaults: { ease: 'expo.out' } });
    t.to(loader, { yPercent: -100, duration: 0.9, ease: 'power3.inOut' })
      .set(loader, { display: 'none' })
      .from(grid, { autoAlpha: 0, duration: 0.8, ease: 'power1.out' }, 0.35)
      /* the intro moves inner elements only: the scroll timeline owns #crestGiant, #scrollCue and the boxes,
         so scrolling during the intro can't be overwritten by it */
      .from($('svg', crest), { scale: 0.55, rotation: -14, autoAlpha: 0, duration: 1.3, ease: 'back.out(1.6)' }, 0.45)
      .from(lines, { yPercent: 115, duration: 1.1, stagger: 0.09 }, 0.55)
      .from(['.hero-copy .eyebrow', '.hero-sub', '.hero-ctas'], { y: 30, autoAlpha: 0, duration: 0.9, stagger: 0.08 }, 0.8)
      .from(nav, { y: -30, autoAlpha: 0, duration: 0.8 }, 0.7)
      .from([...cue.children], { autoAlpha: 0, duration: 0.6 }, 1.4)
      .from([intros[2], intros[1], intros[0]], {
        x: () => L.vw * 0.5, y: () => L.vh * 0.6, rotationY: 200, rotationZ: 28,
        duration: 1.5, stagger: 0.16, ease: 'expo.out'
      }, 0.5);
    if (reduce) t.progress(1);
  }

  async function boot() {
    applyLayout();
    buildTimeline();
    ST.addEventListener('refreshInit', applyLayout);
    const pct = $('#loaderPct');
    const imgs = [...chapters.map(c => c.art), 'assets/img/poster.webp'];
    await Promise.race([
      Promise.all([document.fonts ? document.fonts.ready : Promise.resolve(), preload(imgs, f => { pct.textContent = Math.round(f * 100); })]),
      new Promise(r => setTimeout(r, 6000))
    ]);
    pct.textContent = '100';
    startScroll();
    requestAnimationFrame(pointerLoop);
    ST.refresh();
    apply();
    navSolid();
    intro();
    setTimeout(() => loadVideo(0), 1200);
  }
  let rT = 0, lastW = innerWidth, lastH = innerHeight;
  addEventListener('resize', () => {
    // phones fire resize when the URL bar slides; ignore height-only nudges there
    if (coarse && innerWidth === lastW && Math.abs(innerHeight - lastH) < 140) return;
    lastW = innerWidth; lastH = innerHeight;
    clearTimeout(rT);
    rT = setTimeout(() => { tl.kill(); ST.getAll().forEach(s => s.kill()); applyLayout(); buildTimeline(); ST.refresh(); }, 180);
  });
  boot();
})();
