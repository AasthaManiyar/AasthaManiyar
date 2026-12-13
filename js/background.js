/* Live background: a dot grid that sways in a slow wave and moves away from the pointer.
   Needs <canvas id="live-background"> and, optionally, <button id="background-toggle">. */
(() => {
  const canvas = document.getElementById('live-background');
  const ctx = canvas && canvas.getContext('2d');
  if (!ctx) return;

  const SETTINGS = {
    dotGap: 28,          // space between dots, px
    dotSize: 1.3,        // dot radius, px
    waveHeight: 4,       // how far the dots sway, px
    pointerReach: 150,   // how far from the pointer dots react, px
    pointerPush: 16,     // how far they move away, px
  };

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const toggle = document.getElementById('background-toggle');
  const css = getComputedStyle(document.documentElement);
  const colour = (name) => css.getPropertyValue(name).trim();
  const ink = colour('--dot');
  const accent = colour('--dot-near');

  let w = 0, h = 0, time = 0, last = 0, frame = 0;
  let paused = reduced.matches;
  const pointer = { x: 0, y: 0, tx: 0, ty: 0, power: 0, target: 0 };

  const ease = (n) => n * n * (3 - 2 * n);
  const mix = (a, b, n) => a + (b - a) * n;

  function resize() {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    w = innerWidth;
    h = innerHeight;
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    if (paused) draw();
  }

  function drawDots() {
    const { dotGap, dotSize, waveHeight, pointerReach, pointerPush } = SETTINGS;
    const calm = new Path2D();
    const lively = new Path2D();
    for (let gx = dotGap / 2; gx < w + dotGap; gx += dotGap) {
      for (let gy = dotGap / 2; gy < h + dotGap; gy += dotGap) {
        const wave = Math.sin(gx * .009 + gy * .006 + time * .9);
        let x = gx + Math.cos(gy * .01 + time * .6) * waveHeight * .5;
        let y = gy + wave * waveHeight;
        let r = dotSize * (1 + wave * .35);
        let path = calm;
        const dx = x - pointer.x, dy = y - pointer.y;
        const distance = Math.hypot(dx, dy);
        if (pointer.power > .01 && distance < pointerReach) {
          const force = ease(1 - distance / pointerReach) * pointer.power;
          x += dx / (distance || 1) * force * pointerPush;
          y += dy / (distance || 1) * force * pointerPush;
          r += force * 1.8;
          path = lively;
        }
        path.moveTo(x + r, y);
        path.arc(x, y, r, 0, Math.PI * 2);
      }
    }
    ctx.globalAlpha = .45;
    ctx.fillStyle = ink;
    ctx.fill(calm);
    ctx.globalAlpha = .9;
    ctx.fillStyle = accent;
    ctx.fill(lively);
    ctx.globalAlpha = 1;
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    drawDots();
  }

  function tick(now) {
    const dt = Math.min((now - last) / 1000, .05);
    last = now;
    time += dt;
    const follow = 1 - Math.exp(-dt * 8);
    pointer.x = mix(pointer.x, pointer.tx, follow);
    pointer.y = mix(pointer.y, pointer.ty, follow);
    pointer.power = mix(pointer.power, pointer.target, follow);
    draw();
    frame = requestAnimationFrame(tick);
  }

  function setPaused(value) {
    paused = value;
    cancelAnimationFrame(frame);
    document.documentElement.toggleAttribute('data-paused', paused); // site.js reads this
    if (toggle) toggle.textContent = paused ? 'Play motion' : 'Pause motion';
    if (paused) {
      draw();
    } else {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  addEventListener('resize', resize);
  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    if (pointer.power < .05) { pointer.x = e.clientX; pointer.y = e.clientY; }
    pointer.tx = e.clientX;
    pointer.ty = e.clientY;
    pointer.target = 1;
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { pointer.target = 0; });
  reduced.addEventListener('change', () => setPaused(reduced.matches));
  if (toggle) toggle.addEventListener('click', () => setPaused(!paused));

  resize();
  setPaused(paused);
})();
