/* Editorial site behaviour: personal atlas, WeChat dialog, contents scrollspy.
   Everything degrades to plain HTML when this file is absent. */
(() => {
  'use strict';

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- Personal atlas ---------------- */
  const atlas = document.querySelector('[data-atlas]');
  if (atlas) {
    const zh = atlas.dataset.lang === 'zh';
    const stops = {
      hefei: {
        note: zh ? '合肥 · 2003–2021 · 成长与求学。' : 'Hefei · 2003–2021 · Growing up and school.',
        href: (zh ? '/zh' : '') + '/beyond/#hefei',
        label: zh ? '看看合肥' : 'See Hefei'
      },
      chengdu: {
        note: zh ? '成都 · 2021–2025 · 西南交通大学，遥感科学与技术。学会从图像中获取空间信息。' : 'Chengdu · 2021–2025 · Southwest Jiaotong University, remote sensing. Where I learned to measure from images.',
        href: (zh ? '/zh' : '') + '/research/#railway',
        label: zh ? '看隧道项目' : 'See the tunnel project'
      },
      hongkong: {
        note: zh ? '香港 · 2025–2027 · 香港理工大学。放大到珠江口，这里是现在的研究与生活。' : 'Hong Kong · 2025–2027 · PolyU. Close-up of the Pearl River Delta — current research and life.',
        href: (zh ? '/zh' : '') + '/research/#rgbd',
        label: zh ? '看当前研究' : 'See current research'
      },
      harbin: {
        note: zh ? '哈尔滨工业大学 · 2026 · 七天研习营，走出本校的一段交流。' : 'Harbin · 2026 · Seven-day workshop, a week of computational city science away from home.',
        href: (zh ? '/zh' : '') + '/beyond/#harbin',
        label: zh ? '看研习营照片' : 'See the workshop photo'
      }
    };
    const plate = atlas.querySelector('.plate');
    const layers = {
      east: atlas.querySelector('[data-plate-view="east"]'),
      pearl: atlas.querySelector('[data-plate-view="pearl"]')
    };
    const credit = atlas.querySelector('.plate__credit');
    const chapters = Array.from(atlas.querySelectorAll('.chapter'));
    const resetBtn = atlas.querySelector('.atlas-reset');
    const readoutText = atlas.querySelector('.atlas-readout__text');
    const readoutLink = atlas.querySelector('.atlas-readout__link');
    const defaultText = readoutText ? readoutText.textContent : '';
    const svgStops = Array.from(atlas.querySelectorAll('.map-stop'));

    function setView(view) {
      Object.entries(layers).forEach(([name, el]) => {
        if (el) el.hidden = name !== view;
      });
      if (credit) credit.textContent = credit.dataset['credit' + view.charAt(0).toUpperCase() + view.slice(1)];
    }

    function select(id, moveFocus) {
      const stop = stops[id];
      if (!stop) return;
      chapters.forEach(c => {
        const on = c.dataset.stop === id;
        c.classList.toggle('is-selected', on);
        c.setAttribute('aria-pressed', String(on));
      });
      svgStops.forEach(s => s.classList.toggle('is-active', s.dataset.stop === id));
      setView(id === 'hongkong' ? 'pearl' : 'east');
      if (readoutText) readoutText.textContent = stop.note;
      if (readoutLink) {
        readoutLink.href = stop.href;
        readoutLink.textContent = stop.label;
        readoutLink.hidden = false;
      }
      if (resetBtn) resetBtn.hidden = false;
      if (moveFocus) {
        const target = chapters.find(c => c.dataset.stop === id);
        if (target) target.focus({ preventScroll: true });
      }
      atlas.dataset.selected = id;
    }

    function reset() {
      chapters.forEach(c => {
        c.classList.remove('is-selected');
        c.setAttribute('aria-pressed', 'false');
      });
      svgStops.forEach(s => s.classList.remove('is-active'));
      setView('east');
      if (readoutText) readoutText.textContent = defaultText;
      if (readoutLink) {
        readoutLink.hidden = true;
        readoutLink.href = readoutLink.dataset.defaultHref || readoutLink.getAttribute('href') || '#';
      }
      if (resetBtn) resetBtn.hidden = true;
      delete atlas.dataset.selected;
    }

    chapters.forEach(c => c.addEventListener('click', () => select(c.dataset.stop, false)));
    svgStops.forEach(s => {
      s.addEventListener('click', () => select(s.dataset.stop, true));
      s.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          select(s.dataset.stop, false);
        }
      });
    });
    if (resetBtn) resetBtn.addEventListener('click', reset);
    if (reduce) plate.classList.add('is-static');
  }

  /* ---------------- WeChat QR dialog ---------------- */
  const dialog = document.getElementById('wechat-dialog');
  const openers = document.querySelectorAll('[data-wechat-open]');
  if (dialog && openers.length) {
    openers.forEach(btn => btn.addEventListener('click', () => {
      // The QR image is only created when the dialog is first opened, so no page carries an image without a src.
      const holder = dialog.querySelector('[data-qr-src]');
      if (holder && !holder.firstElementChild) {
        const img = new Image();
        img.alt = holder.dataset.qrAlt || '';
        img.width = 888;
        img.height = 1131;
        img.decoding = 'async';
        img.src = holder.dataset.qrSrc;
        holder.appendChild(img);
      }
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
    }));
    dialog.querySelectorAll('[data-dialog-close]').forEach(btn => btn.addEventListener('click', () => dialog.close()));
    dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  }

  /* ---------------- Contents rail: highlight the section in view ---------------- */
  const contents = document.querySelector('.contents');
  if (contents) {
    const links = Array.from(contents.querySelectorAll('a[href^="#"]'));
    const sections = links.map(a => document.getElementById(a.getAttribute('href').slice(1))).filter(Boolean);
    if (sections.length && 'IntersectionObserver' in window) {
      const visible = new Map();
      const io = new IntersectionObserver(entries => {
        entries.forEach(en => visible.set(en.target.id, en.isIntersecting ? en.intersectionRatio : 0));
        let best = null, bestRatio = 0;
        visible.forEach((ratio, id) => { if (ratio > bestRatio) { best = id; bestRatio = ratio; } });
        if (best) links.forEach(a => a.classList.toggle('is-current', a.getAttribute('href') === '#' + best));
      }, { rootMargin: '-15% 0px -55% 0px', threshold: [0, 0.15, 0.4, 0.75] });
      sections.forEach(s => io.observe(s));
    }
  }

  /* ---------------- Reduced-motion class for demo canvases ---------------- */
  if (reduce) document.documentElement.classList.add('reduce-motion');
})();
