/* Everything that moves on the page, apart from the dots (background.js). */
(() => {
  const root = document.documentElement;
  root.classList.add('js');
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (n, low = 0, high = 1) => Math.min(high, Math.max(low, n));
  const ease = (n) => n * n * (3 - 2 * n);
  const mix = (a, b, n) => a + (b - a) * n;
  const part = (p, from, to) => ease(clamp((p - from) / (to - from)));

  /* ---------- The name ---------- */
  const title = $('h1');
  const letters = $$('i', title).map((el) => ({ el, now: 0, goal: 0 }));
  let waveStart = -1;

  title.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch' || reduced.matches) return;
    letters.forEach((l) => {
      const size = parseFloat(getComputedStyle(title).fontSize);
      const dx = (e.clientX - l.x) / (size * 1.1), dy = (e.clientY - l.y) / (size * .8);
      l.goal = Math.max(0, 1 - Math.hypot(dx, dy));
    });
  });
  title.addEventListener('pointerenter', findLetters);
  title.addEventListener('pointerleave', () => letters.forEach((l) => { l.goal = 0; }));
  title.addEventListener('click', () => { waveStart = performance.now(); });

  function findLetters() {
    letters.forEach((l) => {
      const r = l.el.getBoundingClientRect();
      l.x = r.x + r.width / 2;
      l.y = r.y + r.height / 2;
    });
  }

  function drawName(now, dt) {
    letters.forEach((l, i) => {
      const age = waveStart < 0 ? -1 : (now - waveStart) / 1000 - i * .06;
      const wave = age > 0 && age < .7 ? Math.sin(age / .7 * Math.PI) : 0;
      l.now = mix(l.now, Math.max(l.goal, wave), 1 - Math.exp(-dt * 11));
      const n = l.now < .002 ? 0 : l.now;
      l.el.style.transform = n ? `translateY(${-n * .12}em) scaleY(${1 + n * .28}) rotate(${(i % 2 ? 1 : -1) * n * 5}deg)` : '';
      l.el.style.color = n ? `color-mix(in srgb, var(--pink) ${Math.round(n * 100)}%, #fff)` : '';
    });
  }

  /* ---------- The opening: name, camera, brand logos ---------- */
  const stage = $('.stage'), pin = $('.pin'), intro = $('.intro'), camera = $('.camera');
  const reelTitle = $('.reel-title'), flash = $('.flash');
  const brands = $$('.brand-card');

  // Cut-outs: across, down, width (fractions of the screen), tilt, and which way they leave.
  const CUTS_WIDE = {
    'torn-photo': [.96, .2, .15, 4, 1.4, -.3], 'black-paper': [.46, .95, .2, 8, -.2, 1.5], splat: [.62, .17, .13, 10, 0, -1.2],
    vinyl: [.73, .98, .27, 0, .4, 1.5], car: [.19, .93, .28, -2, -1.6, .3], typewriter: [.92, .83, .22, 4, 1.5, .5], microphone: [.54, .75, .085, 10, -.3, 1.5], clapperboard: [.8, .17, .15, 5, .6, -1.4],
  };
  const CUTS_NARROW = {
    'torn-photo': [.95, .5, .32, 4, 1.5, -.2], 'black-paper': [.55, .97, .4, 8, 0, 1.4], splat: [.14, .56, .26, 10, -1.5, 0],
    vinyl: [.14, .8, .5, 0, -1.6, .4], car: [.4, .94, .72, -2, -1.6, .5], typewriter: [.88, .87, .46, 4, 1.6, .5], microphone: [.33, .67, .17, 10, -1.6, 0], clapperboard: [.2, .52, .33, -5, -1.6, -.3],
  };
  const cuts = $$('.cut').map((el) => ({ el, name: el.dataset.cut }));
  // Where each logo lands: across, down, tilt.
  const SPOTS_WIDE = [[.12, .27, -5], [.265, .42, 4], [.735, .42, -4], [.88, .27, 5], [.1, .53, 4], [.25, .68, -4], [.75, .68, 4], [.9, .53, -4], [.12, .83, -3], [.5, .89, 2], [.885, .82, 3]];
  const SPOTS_NARROW = [[.18, .26, -4], [.5, .25, 3], [.82, .26, 4], [.18, .37, 3], [.5, .36, -3], [.82, .37, -4], [.18, .71, 4], [.5, .72, -3], [.82, .71, 4], [.32, .83, -3], [.68, .83, 3]];

  let w, h, narrow, progress = 0, time = 0, last = 0;

  function measure() {
    w = pin.clientWidth;
    h = pin.clientHeight;
    narrow = w < 760 || w < h * .85; // phones and upright tablets
    pin.style.setProperty('--brand', `${narrow ? Math.min(w * .28, h * .155) : Math.min(w * .145, h * .24)}px`);
  }
  const put = (el, x, y, turn, size) => { el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) rotate(${turn}deg) scale(${size})`; };

  function drawStage() {
    const p = progress;
    const leave = part(p, .07, .33);

    intro.style.transform = `translateY(${-leave * h * .9}px)`;
    intro.style.visibility = leave > .99 ? 'hidden' : '';

    const table = narrow ? CUTS_NARROW : CUTS_WIDE;
    cuts.forEach(({ el, name }, i) => {
      const [x, y, size, tilt, outX, outY] = table[name];
      const spin = name === 'vinyl' ? time * 25 : Math.sin(time * .5 + i * 2) * 2.5;
      el.style.width = `${(narrow ? w : Math.min(w, h * 1.7)) * size}px`;
      put(el, w * (x + outX * leave) + Math.sin(time * .45 + i * 1.7) * 7, h * (y + outY * leave) + Math.cos(time * .4 + i * 2.3) * 7, tilt + spin + leave * 40 * Math.sign(outX || 1), 1);
      el.style.visibility = leave > .99 ? 'hidden' : '';
    });

    // The camera takes the middle, then jolts with every shot.
    const arrive = part(p, .1, .32);
    const shots = clamp((p - .4) / .4) * brands.length;
    const jolt = shots > 0 && shots < brands.length ? Math.sin((shots % 1) * Math.PI) : 0;
    const camW = narrow ? Math.min(w * .56, h * .32) : Math.min(w * .3, h * .5);
    camera.style.width = `${camW}px`;
    put(camera,
      mix(w * (narrow ? .64 : .75), w / 2, arrive) + Math.sin(time * .5) * 8 * (1 - arrive),
      mix(h * (narrow ? .64 : .5), h * .54, arrive) + Math.cos(time * .43) * 8 * (1 - arrive) + jolt * 6,
      mix(-9, 0, arrive) + jolt * 1.5, mix(1, 1.12, arrive) - jolt * .05);

    reelTitle.style.opacity = part(p, .28, .38);
    reelTitle.style.transform = `translateY(${(1 - part(p, .28, .38)) * 40}px)`;
    flash.style.opacity = clamp(1 - Math.abs(p - .39) / .025) * .6;

    const spots = narrow ? SPOTS_NARROW : SPOTS_WIDE;
    brands.forEach((el, i) => {
      const from = .4 + i / brands.length * .4;
      const out = part(p, from, from + .09);
      const [x, y, tilt] = spots[i % spots.length];
      put(el, mix(w / 2, w * x, out), mix(h * .56, h * y, out) - Math.sin(out * Math.PI) * h * .05, mix(tilt * 7, tilt + Math.sin(time * .6 + i) * 1, out), mix(.15, 1, out));
      el.style.visibility = out > .01 ? 'visible' : 'hidden';
      el.style.zIndex = out < .6 ? 4 : 6;
    });
  }

  /* ---------- One loop drives both ---------- */
  function tick(now) {
    const dt = Math.min((now - last) / 1000, .05);
    last = now;
    const box = stage.getBoundingClientRect();
    if (box.bottom > 0) {
      if (!root.hasAttribute('data-paused')) time += dt;
      progress = mix(progress, clamp(-box.top / (stage.offsetHeight - h)), 1 - Math.exp(-dt * 9));
      drawStage();
      drawName(now, dt);
    }
    drawTimeline(dt);
    if (root.classList.contains('live')) requestAnimationFrame(tick);
  }

  function setLive(live) {
    if (root.classList.contains('live') === live) return;
    root.classList.toggle('live', live);
    if (live) {
      measure();
      last = performance.now();
      waveStart = last + 500;
      requestAnimationFrame(tick);
    } else {
      for (const el of [intro, camera, timeline, reelTitle, flash, ...brands, ...cuts.map((c) => c.el), ...letters.map((l) => l.el)]) el.removeAttribute('style');
    }
  }
  addEventListener('resize', () => { if (root.classList.contains('live')) measure(); updateRow(); });
  reduced.addEventListener('change', () => setLive(!reduced.matches));

  /* ---------- The experience timeline ---------- */
  // The line follows the scroll and each job wakes up as the line reaches it.
  const timeline = $('.timeline'), stops = $$('li', timeline);
  let drawn = 0;
  function drawTimeline(dt) {
    const box = timeline.getBoundingClientRect();
    if (box.top > innerHeight || box.bottom < 0) return;
    drawn = mix(drawn, clamp((innerHeight * .72 - box.top) / box.height), 1 - Math.exp(-dt * 6));
    timeline.style.setProperty('--drawn', drawn.toFixed(4));
    stops.forEach((li) => li.classList.toggle('reached', drawn * box.height >= li.offsetTop - 2));
  }

  /* ---------- The row ---------- */
  const row = $('.row');
  const cards = $$('.card', row), faces = cards.map((c) => $('.face', c));
  const groups = $$('.divider', row), jumps = $$('.jumps button');
  const [back, forward] = $$('[data-move]');
  const smooth = () => (reduced.matches ? 'auto' : 'smooth');

  function updateRow() {
    const left = row.getBoundingClientRect().left, width = row.clientWidth;
    if (!reduced.matches) {
      // Cards lean as they come in from the right and straighten up.
      cards.forEach((card) => {
        const x = (card.getBoundingClientRect().left - left) / width;
        card.style.setProperty('--t', clamp((x - .62) / .38).toFixed(3));
      });
    }
    back.disabled = row.scrollLeft < 4;
    forward.disabled = row.scrollLeft > row.scrollWidth - width - 4;
    const before = jumps.findIndex((b) => b.hasAttribute('aria-current'));
    let at = 0;
    groups.forEach((g, i) => { if (g.getBoundingClientRect().left - left < width * .5) at = i; });
    jumps.forEach((b, i) => (i === at ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')));
    if (at !== before) jumps[at].parentNode.scrollTo({ left: jumps[at].offsetLeft - jumps[0].offsetLeft, behavior: smooth() }); // keeps the current type in view on phones
  }
  row.addEventListener('scroll', updateRow, { passive: true });
  [back, forward].forEach((b) => b.addEventListener('click', () => row.scrollBy({ left: b.dataset.move * (cards[0].offsetWidth + 28) * (w < 760 ? 1 : 2), behavior: smooth() })));
  jumps.forEach((b) => b.addEventListener('click', () => {
    const g = document.getElementById(b.dataset.group);
    row.scrollTo({ left: g.offsetLeft - parseFloat(getComputedStyle(row).paddingLeft), behavior: smooth() });
  }));

  // Drag with a mouse. Touch and trackpad already scroll by themselves.
  let drag = null, moved = false;
  row.addEventListener('pointerdown', (e) => {
    moved = false;
    if (e.pointerType === 'mouse' && e.button === 0) drag = { x: e.clientX, from: row.scrollLeft };
  });
  addEventListener('pointermove', (e) => {
    if (!drag) return;
    if (Math.abs(e.clientX - drag.x) > 6) { moved = true; row.classList.add('dragging'); }
    if (moved) row.scrollLeft = drag.from - (e.clientX - drag.x);
  });
  addEventListener('pointerup', () => { drag = null; row.classList.remove('dragging'); setTimeout(() => { moved = false; }); });
  row.addEventListener('dragstart', (e) => e.preventDefault());

  /* ---------- Opening a project ---------- */
  const sheet = document.createElement('dialog');
  sheet.setAttribute('aria-labelledby', 'sheet-title');
  document.body.append(sheet);
  let current = 0, opener = null;

  function fill(i) {
    current = (i + cards.length) % cards.length;
    const card = cards[current];
    sheet.className = `sheet ${card.dataset.tone}`;
    sheet.innerHTML = `
      <div class="sheet-head">
        <div class="sheet-bar">
          <button class="round" type="button" data-go="-1" aria-label="Previous project">←</button>
          <button class="round" type="button" data-go="1" aria-label="Next project">→</button>
          <button class="round" type="button" data-close aria-label="Close">×</button>
        </div>
        <h2 id="sheet-title"></h2><p class="sheet-sub"></p>
      </div>
      <div class="sheet-body"></div>`;
    $('h2', sheet).textContent = $('.title', card).textContent;
    $('.sheet-sub', sheet).textContent = $('.sub', card).textContent;
    $('.sheet-body', sheet).append(...[...$('.more', card).children].map((n) => n.cloneNode(true)));
    $$('.slides', sheet).forEach(makeSlides);
    sheet.scrollTop = 0;
  }

  /* A pitch deck: one slide at a time, with arrows, arrow keys or a swipe. */
  function makeSlides(box) {
    const { deck, count } = box.dataset, total = Number(count), picture = $('img', box), name = box.getAttribute('aria-label');
    const file = (n) => `assets/decks/${deck}-${String(n).padStart(2, '0')}.jpg`;
    let at = 1, startX = 0;
    const bar = document.createElement('div');
    bar.className = 'slides-bar';
    bar.innerHTML = '<button class="round" type="button" aria-label="Previous slide">←</button><span aria-live="polite"></span><button class="round" type="button" aria-label="Next slide">→</button>';
    const [prev, next] = $$('button', bar);
    function show(n) {
      at = Math.min(total, Math.max(1, n));
      picture.src = file(at);
      picture.alt = `${name}, slide ${at}`;
      $('span', bar).textContent = `${at} / ${total}`;
      prev.disabled = at === 1;
      next.disabled = at === total;
      if (at < total) new Image().src = file(at + 1);
    }
    prev.addEventListener('click', () => show(at - 1));
    next.addEventListener('click', () => show(at + 1));
    box.addEventListener('keydown', (e) => {
      const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (step) { e.preventDefault(); show(at + step); }
    });
    picture.addEventListener('click', () => show(at + 1));
    picture.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
    picture.addEventListener('touchend', (e) => {
      const moved = e.changedTouches[0].clientX - startX;
      if (Math.abs(moved) > 40) { e.preventDefault(); show(at - Math.sign(moved)); }
    });
    box.append(bar);
    show(1);
  }
  function grow(direction) {
    if (reduced.matches || !opener) return null;
    const a = opener.getBoundingClientRect(), b = sheet.getBoundingClientRect();
    return sheet.animate([
      { transform: `translate(${a.x + a.width / 2 - b.x - b.width / 2}px, ${a.y + a.height / 2 - b.y - b.height / 2}px) scale(${a.width / b.width}, ${a.height / b.height})`, opacity: .2 },
      { transform: 'none', opacity: 1 },
    ], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)', direction });
  }
  function open(i, from) {
    opener = from;
    fill(i);
    sheet.showModal();
    grow('normal');
  }
  function close() {
    const shrinking = grow('reverse');
    if (shrinking) shrinking.onfinish = () => sheet.close();
    else sheet.close();
  }
  faces.forEach((face, i) => face.addEventListener('click', () => { if (!moved) open(i, face); }));
  brands.forEach((b) => b.addEventListener('click', () => open(Number(b.dataset.open), b)));
  $('.cv').addEventListener('click', (e) => {
    opener = e.currentTarget;
    sheet.className = 'sheet blue';
    sheet.innerHTML = '<div class="sheet-head"><div class="sheet-bar"><button class="round" type="button" data-close aria-label="Close">×</button></div><h2 id="sheet-title">CV</h2></div>';
    const page = $('img', opener).cloneNode();
    page.className = 'full';
    sheet.append(page);
    sheet.showModal();
    sheet.scrollTop = 0;
    grow('normal');
  });
  sheet.addEventListener('click', (e) => {
    const go = e.target.closest('[data-go]');
    if (go) {
      const step = go.dataset.go;
      fill(current + Number(step));
      $(`[data-go="${step}"]`, sheet).focus();
    } else if (e.target === sheet || e.target.closest('[data-close]')) close();
  });
  sheet.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
  sheet.addEventListener('close', () => { sheet.innerHTML = ''; if (opener) opener.focus({ preventScroll: true }); });

  /* ---------- Clips that live on YouTube or Google Drive ---------- */
  // Nothing is requested from either until a visitor clicks. Plays on the page once the
  // site is online; opened as a local file, both refuse, so the link opens instead.
  document.addEventListener('click', (e) => {
    const link = e.target.closest('[data-youtube], [data-drive]');
    if (!link || !location.protocol.startsWith('http') || e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    const { youtube, drive } = link.dataset;
    const frame = document.createElement('iframe');
    frame.src = youtube
      ? `https://www.youtube-nocookie.com/embed/${youtube}?autoplay=1`
      : `https://drive.google.com/file/d/${drive}/preview`;
    frame.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.title = link.textContent.trim();
    const holder = document.createElement('div');
    holder.className = link.className;
    holder.append(frame);
    link.replaceWith(holder);
  });

  setLive(!reduced.matches);
  updateRow();
})();
