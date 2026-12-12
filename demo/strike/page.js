export function wire(app, canvas, cells, cols) {
  const dpr = window.devicePixelRatio || 1, k = Math.max(1, Math.floor(dpr)), rows = Math.ceil(cells.length / cols), cw = cells[0].crop[2], ch = cells[0].crop[3];
  canvas.style.width = (640 * k) / dpr + 'px'; canvas.style.height = (360 * k) / dpr + 'px';
  const grid = document.getElementById('grid');
  grid.style.gridTemplateColumns = `repeat(${cols}, auto)`;
  const views = cells.map((c) => {
    const fig = document.createElement('figure'), cv = document.createElement('canvas'), cap = document.createElement('figcaption');
    cap.innerHTML = `<b>${c.opt}</b>${c.name}`;
    fig.append(cv, cap); grid.append(fig);
    return cv.getContext('2d');
  });
  const layout = () => {
    const css = Math.min((innerWidth - 24 - (cols - 1) * 12) / (cols * cw), (innerHeight - 24 - rows * 26 - (rows - 1) * 12) / (rows * ch));
    const D = Math.max(1, Math.floor(css * dpr));
    for (const g of views) {
      g.canvas.width = cw * D; g.canvas.height = ch * D;
      g.canvas.style.width = (cw * D) / dpr + 'px'; g.canvas.style.height = (ch * D) / dpr + 'px';
      g.imageSmoothingEnabled = false;
    }
  };
  layout();
  addEventListener('resize', layout);

  const r = app.renderer, end = r.end;
  r.end = function () {
    const v = end.call(r);
    const s = Math.max(1, Math.floor(Math.min(canvas.width / 640, canvas.height / 360))), ox = (canvas.width - 640 * s) >> 1, oy = (canvas.height - 360 * s) >> 1;
    for (let i = 0; i < cells.length; i++) {
      const q = cells[i].crop, g = views[i];
      g.drawImage(canvas, ox + q[0] * s, oy + q[1] * s, q[2] * s, q[3] * s, 0, 0, g.canvas.width, g.canvas.height);
    }
    return v;
  };

  const slow = document.getElementById('slow');
  slow.addEventListener('click', () => {
    const on = slow.getAttribute('aria-pressed') !== 'true';
    slow.setAttribute('aria-pressed', String(on));
    app.loop.timeScale = on ? 0.25 : 1;
  });

  let ac = null, buf = null;
  const raw = fetch('../../assets/audio/effects/crunch.wav').then((x) => x.arrayBuffer());
  const unlock = () => { if (ac) return; ac = new AudioContext(); raw.then((b) => ac.decodeAudioData(b)).then((d) => { buf = d; }); };
  addEventListener('pointerdown', unlock);
  addEventListener('keydown', unlock);
  app.events.on('clamp', () => {
    if (!ac || !buf) return;
    const s = ac.createBufferSource();
    s.buffer = buf; s.connect(ac.destination); s.start();
  });
}
