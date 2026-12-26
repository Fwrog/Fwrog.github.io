/* RGB-D project demo: a deliberately simple geometric model.
   One view at angle θ from straight-on sees a crack of true length L as L·cos(θ).
   Views are quality-weighted by cos²(θ) when fused. No experimental data is used. */
(() => {
  'use strict';
  const root = document.querySelector('[data-demo="rgbd"]');
  if (!root) return;
  const zh = root.dataset.lang === 'zh';
  const TRUE_MM = 1000;
  const angle = root.querySelector('#rgbd-angle');
  const angleLabel = root.querySelector('#rgbd-angle-label');
  const singleOut = root.querySelector('[data-rgbd-single]');
  const fusedOut = root.querySelector('[data-rgbd-fused]');
  const countOut = root.querySelector('[data-rgbd-count]');
  const status = root.querySelector('[data-rgbd-status]');
  const addBtn = root.querySelector('[data-rgbd-add]');
  const resetBtn = root.querySelector('[data-rgbd-reset]');
  const camera = root.querySelector('#rgbd-camera');
  const target = root.querySelector('#rgbd-target');
  let views = [];

  const rad = d => d * Math.PI / 180;
  const fmt = n => n.toFixed(0);

  function render() {
    const a = Number(angle.value);
    angleLabel.textContent = a + '°';
    const cos = Math.cos(rad(a));
    const est = TRUE_MM * cos;
    singleOut.textContent = fmt(est);
    // move camera slightly to show the viewing angle
    const r = 200;
    const cx = 420 + r * Math.cos(rad(a));
    const cy = 130 - r * Math.sin(rad(a)) * 0.55;
    camera.querySelector('circle').setAttribute('cx', cx.toFixed(1));
    camera.querySelector('circle').setAttribute('cy', cy.toFixed(1));
    const lines = camera.querySelectorAll('line');
    lines[0].setAttribute('x2', 420); lines[0].setAttribute('y2', 130);
    lines[0].setAttribute('x1', cx.toFixed(1)); lines[0].setAttribute('y1', cy.toFixed(1));
    lines[1].setAttribute('x1', cx.toFixed(1)); lines[1].setAttribute('y1', cy.toFixed(1));
    lines[1].setAttribute('x2', 60); lines[1].setAttribute('y2', 130);

    if (views.length === 0) {
      fusedOut.textContent = '—';
      countOut.textContent = '0';
      status.textContent = zh
        ? '先看单一视角：夹角越大，看到的投影长度越短。'
        : 'Start with one view: the larger the angle, the shorter the projected length.';
      return;
    }
    let wsum = 0, vsum = 0;
    views.forEach(v => { const w = Math.cos(rad(v)) ** 2; wsum += w; vsum += w * TRUE_MM * Math.cos(rad(v)); });
    const fused = vsum / wsum;
    fusedOut.textContent = fmt(fused);
    countOut.textContent = String(views.length);
    const err = Math.abs(fused - TRUE_MM) / TRUE_MM * 100;
    status.textContent = zh
      ? `已融合 ${views.length} 个视角（按 cos²θ 加权）：估计 ${fmt(fused)} mm，与 1,000 mm 相差 ${err.toFixed(1)}%。`
      : `${views.length} view${views.length > 1 ? 's' : ''} fused (weighted by cos²θ): ${fmt(fused)} mm, ${err.toFixed(1)}% from the 1,000 mm truth.`;
  }

  addBtn.addEventListener('click', () => {
    const a = Number(angle.value);
    if (views.length >= 4) views.shift();
    views.push(a);
    render();
    // After adding, move the slider to a different angle so the next view adds information.
    const next = a > 35 ? Math.max(5, a - 15) : Math.min(70, a + 15);
    angle.value = String(next);
    render();
  });
  resetBtn.addEventListener('click', () => { views = []; render(); });
  angle.addEventListener('input', render);
  render();
})();
