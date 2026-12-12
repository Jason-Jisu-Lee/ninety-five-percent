const VIEWS = { whole: null, top2: [2, 0, 0], bottom2: [2, 0, 1], tl4: [4, 0, 0], tr4: [4, 1, 0], prey4: [4, 352, 132], shopl4: [4, 0, 1], shopr4: [4, 1, 1] };

export function wire(app, canvas, hud) {
  const q = new URLSearchParams(location.search), stage = document.getElementById('stage'), zoom = document.getElementById('zoom'), zc = zoom.getContext('2d');
  let view = q.get('zoom') in VIEWS ? q.get('zoom') : 'whole';
  const pick = (row, v) => { for (const b of document.querySelectorAll(`[data-row="${row}"] button`)) b.setAttribute('aria-pressed', String(b.dataset.v === String(v))); };
  const fit = () => {
    const dpr = devicePixelRatio || 1, aw = Math.floor(stage.clientWidth * dpr), ah = Math.floor(stage.clientHeight * dpr);
    const s = Math.max(1, Math.min(2, Math.floor(Math.min(aw / 640, ah / 360))));
    canvas.style.width = 640 * s / dpr + 'px'; canvas.style.height = 360 * s / dpr + 'px';
    zoom.width = aw; zoom.height = ah; zoom.style.width = aw / dpr + 'px'; zoom.style.height = ah / dpr + 'px';
    document.querySelector('[data-v="whole"]').textContent = `Whole ${s}x`;
    const crop = view !== 'whole';
    canvas.classList.toggle('off', crop); zoom.classList.toggle('off', !crop);
  };
  const r = app.renderer, end = r.end;
  r.end = function () {
    const v = end.call(r), z = VIEWS[view];
    if (z) {
      const s = Math.max(1, Math.floor(Math.min(canvas.width / 640, canvas.height / 360))), ox = (canvas.width - 640 * s) >> 1, oy = (canvas.height - 360 * s) >> 1;
      const k = z[0], w = Math.min(640, Math.floor(zoom.width / k)), h = Math.min(360, Math.floor(zoom.height / k));
      const x = z[1] > 1 ? Math.max(0, Math.min(640 - w, z[1] - (w >> 1))) : z[1] * (640 - w), y = z[2] > 1 ? Math.max(0, Math.min(360 - h, z[2] - (h >> 1))) : z[2] * (360 - h);
      zc.imageSmoothingEnabled = false;
      zc.fillStyle = '#0a1312'; zc.fillRect(0, 0, zoom.width, zoom.height);
      zc.drawImage(canvas, ox + x * s, oy + y * s, w * s, h * s, (zoom.width - w * k) >> 1, (zoom.height - h * k) >> 1, w * k, h * k);
    }
    return v;
  };
  const setOpt = (n) => { hud.st.opt = n; pick('opt', n); };
  const setView = (v) => { view = v; pick('view', v); fit(); };
  for (const b of document.querySelectorAll('[data-row] button')) b.addEventListener('click', () => (b.closest('[data-row]').dataset.row === 'opt' ? setOpt(+b.dataset.v) : setView(b.dataset.v)));
  setOpt(Math.min(3, Math.max(1, +q.get('opt') || 1)));
  setView(view);
  addEventListener('resize', fit);
}
