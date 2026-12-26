/* Street-view demo: the same mean (6.4/10) with different spread.
   Draws a discretised normal distribution as bars; purely illustrative. */
(() => {
  'use strict';
  const root = document.querySelector('[data-demo="urban"]');
  if (!root) return;
  const zh = root.dataset.lang === 'zh';
  const MEAN = 6.4;
  const slider = root.querySelector('#urban-spread');
  const bars = root.querySelector('#urban-bars');
  const sdOut = root.querySelector('[data-urban-sd]');
  const rangeOut = root.querySelector('[data-urban-range]');
  const readOut = root.querySelector('[data-urban-read]');
  const status = root.querySelector('[data-urban-status]');
  const N = 21, X0 = 50, X1 = 590, Y0 = 210, H = 150;

  function render() {
    const sd = Number(slider.value);
    sdOut.textContent = sd.toFixed(1);
    const lo = Math.max(0, MEAN - 1.2816 * sd);
    const hi = Math.min(10, MEAN + 1.2816 * sd);
    rangeOut.textContent = `${lo.toFixed(1)} – ${hi.toFixed(1)}`;
    const label = sd < 0.5 ? (zh ? '高度共识' : 'Consensus') : sd < 1.1 ? (zh ? '存在分歧' : 'Some disagreement') : (zh ? '分歧很大' : 'Deep disagreement');
    readOut.textContent = label;
    status.textContent = zh
      ? `均值都是 6.4：σ = ${sd.toFixed(1)} 时，约 80% 的评分落在 ${lo.toFixed(1)}–${hi.toFixed(1)}。均值相同，含义不同。`
      : `Same mean, 6.4: at σ = ${sd.toFixed(1)}, about 80% of ratings fall between ${lo.toFixed(1)} and ${hi.toFixed(1)}. Same average, different meaning.`;
    let html = '';
    const peak = 1 / (sd * Math.sqrt(2 * Math.PI));
    for (let i = 0; i < N; i++) {
      const x = 0.25 + i * 0.5; // rating 0.25 .. 10.25
      const p = Math.exp(-0.5 * ((x - MEAN) / sd) ** 2) * peak * 0.5;
      const h = Math.min(H, p * H * 1.35);
      const bw = (X1 - X0) / N - 2;
      const bx = X0 + i * ((X1 - X0) / N) + 1;
      html += `<rect x="${bx.toFixed(1)}" y="${(Y0 - h).toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="0"/>`;
    }
    bars.innerHTML = html;
  }
  slider.addEventListener('input', render);
  render();
})();
