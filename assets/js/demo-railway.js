/* Tunnel-conduit demo: pick a detection box to see how a 2D box plus stereo
   disparity becomes a 3D point. Fixed illustrative camera: f = 800 px, b = 0.12 m,
   principal point u0 = 360 px. The per-box disparities are invented for the demo. */
(() => {
  'use strict';
  const root = document.querySelector('[data-demo="railway"]');
  if (!root) return;
  const zh = root.dataset.lang === 'zh';
  const F = 800, B = 0.12, U0 = 360;
  // box centre x (px) and an illustrative disparity (px)
  const boxes = [
    { u: 180, v: 147, d: 30 },
    { u: 270, v: 111, d: 36 },
    { u: 360, v: 97, d: 42 },
    { u: 450, v: 111, d: 34 },
    { u: 530, v: 147, d: 28 }
  ];
  const selOut = root.querySelector('[data-railway-sel]');
  const uvOut = root.querySelector('[data-railway-uv]');
  const dOut = root.querySelector('[data-railway-d]');
  const zOut = root.querySelector('[data-railway-z]');
  const xOut = root.querySelector('[data-railway-x]');
  const gapOut = root.querySelector('[data-railway-gap]');
  const status = root.querySelector('[data-railway-status]');
  const marker = root.querySelector('#railway-marker');
  const svg = root.querySelector('.demo__svg');
  const groups = Array.from(root.querySelectorAll('.demo-box'));

  function select(i) {
    const box = boxes[i];
    const z = F * B / box.d;
    const x = (box.u - U0) * z / F;
    groups.forEach((g, k) => {
      g.classList.toggle('is-selected', k === i);
      g.setAttribute('aria-pressed', String(k === i));
    });
    // nearest neighbour in X
    let gap = Infinity;
    boxes.forEach((b, k) => {
      if (k === i) return;
      const zk = F * B / b.d;
      const xk = (b.u - U0) * zk / F;
      gap = Math.min(gap, Math.abs(xk - x));
    });
    selOut.textContent = (zh ? '导管 ' : 'Conduit ') + (i + 1);
    uvOut.textContent = `(${box.u}, ${box.v})`;
    dOut.textContent = String(box.d);
    zOut.textContent = z.toFixed(2);
    xOut.textContent = (x >= 0 ? '+' : '−') + Math.abs(x).toFixed(2);
    gapOut.textContent = gap.toFixed(2);
    marker.hidden = false;
    marker.setAttribute('transform', `translate(${box.u},${box.v})`);
    const drop = marker.querySelector('.railway-drop');
    drop.setAttribute('y2', String(280 - box.v));
    status.textContent = zh
      ? `检测框中心 (${box.u}, ${box.v}) px，视差 ${box.d} px → 深度 ${z.toFixed(2)} m，横向 ${x.toFixed(2)} m。数值为示意。`
      : `Box centre (${box.u}, ${box.v}) px, disparity ${box.d} px → depth ${z.toFixed(2)} m, lateral ${x.toFixed(2)} m. Values are illustrative.`;
  }

  groups.forEach((g, i) => {
    g.addEventListener('click', () => select(i));
    g.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(i); }
    });
  });
  // default to the central conduit
  select(2);
})();
