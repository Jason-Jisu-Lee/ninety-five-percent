export function wire(app, canvas, scene, opt, CROP) {
  const dpr = window.devicePixelRatio || 1, k = Math.max(1, Math.floor(dpr));
  const size = (el, w, h) => { el.style.width = (w * k) / dpr + 'px'; el.style.height = (h * k) / dpr + 'px'; };
  size(canvas, 640, 360);
  const zoom = document.getElementById('zoom'), zc = zoom.getContext('2d');
  zoom.width = CROP[2] * 4 * k; zoom.height = CROP[3] * 4 * k;
  size(zoom, CROP[2] * 4, CROP[3] * 4);
  const key = document.getElementById('key'), cd = document.getElementById('cd');
  let lastCool = -1;
  const r = app.renderer, end = r.end;
  r.end = function () {
    const v = end.call(r);
    const s = Math.max(1, Math.floor(Math.min(canvas.width / 640, canvas.height / 360))), ox = (canvas.width - 640 * s) >> 1, oy = (canvas.height - 360 * s) >> 1;
    zc.imageSmoothingEnabled = false;
    zc.drawImage(canvas, ox + CROP[0] * s, oy + CROP[1] * s, CROP[2] * s, CROP[3] * s, 0, 0, zoom.width, zoom.height);
    const S = scene(), c = S ? Math.round(S.main.cool() * 20) / 20 : 0;
    if (c !== lastCool) { lastCool = c; cd.style.transform = `scaleY(${1 - c})`; key.classList.toggle('ready', c >= 1); }
    return v;
  };

  const pick = (row, v) => {
    opt[row] = v;
    for (const b of document.querySelectorAll(`[data-row="${row}"] button`)) b.setAttribute('aria-pressed', String(+b.dataset.v === v));
  };
  for (const b of document.querySelectorAll('[data-row] button')) b.addEventListener('click', () => pick(b.closest('[data-row]').dataset.row, +b.dataset.v));
  pick('hit', opt.hit); pick('clamp', opt.clamp);

  const slow = document.getElementById('slow');
  slow.addEventListener('click', () => {
    const on = slow.getAttribute('aria-pressed') !== 'true';
    slow.setAttribute('aria-pressed', String(on));
    app.loop.timeScale = on ? 0.25 : 1;
  });

  let ac = null, buf = null;
  const raw = fetch('crunch.wav').then((x) => x.arrayBuffer());
  const unlock = () => { if (ac) return; ac = new AudioContext(); raw.then((b) => ac.decodeAudioData(b)).then((d) => { buf = d; }); };
  addEventListener('pointerdown', unlock);
  addEventListener('keydown', (e) => {
    unlock();
    if (e.key !== '1' || e.repeat) return;
    const S = scene();
    if (S && S.main.ready()) S.set({ press: true });
    else { key.classList.remove('deny'); void key.offsetWidth; key.classList.add('deny'); }
  });
  app.events.on('clamp', () => {
    if (!ac || !buf) return;
    const s = ac.createBufferSource();
    s.buffer = buf; s.connect(ac.destination); s.start();
  });
}
