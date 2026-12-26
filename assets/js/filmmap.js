/* HKFilmMap project page: filter the 57 mapped places by genre / name and show the
   films at a place. Works entirely on the inline SVG pins and the list; no network. */
(() => {
  'use strict';
  const root = document.querySelector('[data-filmmap]');
  if (!root) return;
  const zh = root.dataset.lang === 'zh';
  const list = root.querySelector('[data-film-list]');
  const rows = Array.from(root.querySelectorAll('.film-place'));
  const pins = Array.from(root.querySelectorAll('.film-pin'));
  const genreBtns = Array.from(root.querySelectorAll('.genre-bar button'));
  const search = root.querySelector('[data-film-search]');
  const count = root.querySelector('[data-film-count]');
  const detail = document.querySelector('[data-film-detail]');
  const dTitle = detail.querySelector('[data-film-title]');
  const dMeta = detail.querySelector('[data-film-meta]');
  const dFilms = detail.querySelector('[data-film-films]');
  const dClose = detail.querySelector('[data-film-close]');
  let activeGenre = '';
  let query = '';

  // Film details per place, read once from the JSON in the page data attribute.
  const dataEl = document.getElementById('filmmap-data');
  const data = dataEl ? JSON.parse(dataEl.textContent) : { places: [] };
  const byId = new Map(data.places.map(p => [String(p.id), p]));

  function apply() {
    let shown = 0;
    rows.forEach(row => {
      const genres = (row.dataset.genres || '').split('|');
      const matchG = !activeGenre || genres.includes(activeGenre);
      const matchQ = !query || row.dataset.name.toLowerCase().includes(query);
      const ok = matchG && matchQ;
      row.parentElement.hidden = !ok;
      if (ok) shown++;
    });
    pins.forEach(pin => {
      const genres = (pin.dataset.genres || '').split('|');
      const matchG = !activeGenre || genres.includes(activeGenre);
      const matchQ = !query || pin.dataset.name.toLowerCase().includes(query);
      pin.style.display = (matchG && matchQ) ? '' : 'none';
    });
    count.textContent = zh
      ? `显示 ${shown} / ${rows.length} 个地点。`
      : `Showing ${shown} of ${rows.length} places.`;
  }

  genreBtns.forEach(btn => btn.addEventListener('click', () => {
    activeGenre = btn.dataset.genre;
    genreBtns.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
    apply();
  }));
  if (search) search.addEventListener('input', () => { query = search.value.trim().toLowerCase(); apply(); });

  function show(id) {
    const p = byId.get(String(id));
    if (!p) return;
    rows.forEach(r => r.setAttribute('aria-current', String(r.dataset.place === String(id))));
    pins.forEach(pin => pin.classList.toggle('is-active', pin.dataset.pin === String(id)));
    dTitle.textContent = zh ? p.zh : p.en;
    const district = zh ? (p.dz || p.de) : (p.de || p.dz);
    dMeta.textContent = `${district ? district + ' · ' : ''}${p.lat.toFixed(4)}°N ${p.lng.toFixed(4)}°E · ${p.scenes} ${zh ? '场' : 'scenes'}`;
    dFilms.innerHTML = p.films.map(f => `<li><strong>${zh && f.titleZh ? f.titleZh : f.title}${zh && f.titleZh ? ' <span lang="en">' + f.title + '</span>' : ''}</strong><span>${f.year} · ${f.director || ''}${f.genre ? ' · ' + f.genre : ''}</span></li>`).join('');
    detail.hidden = false;
    if (detail.scrollIntoView && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      detail.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }

  rows.forEach(r => r.addEventListener('click', () => show(r.dataset.place)));
  pins.forEach(pin => {
    pin.addEventListener('click', () => show(pin.dataset.pin));
    pin.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(pin.dataset.pin); }
    });
  });
  dClose.addEventListener('click', () => {
    detail.hidden = true;
    rows.forEach(r => r.setAttribute('aria-current', 'false'));
    pins.forEach(pin => pin.classList.remove('is-active'));
  });
  apply();
})();
