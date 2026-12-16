(() => {
  'use strict';
  const moments = [...document.querySelectorAll('.moment')];
  const map = document.querySelector('.star-map');
  const sky = document.querySelector('.sky');
  const moon = document.querySelector('.moon');
  const note = document.querySelector('#moon-note');
  const threads = document.querySelector('.threads');
  const points = [[9, 72], [25, 83], [48, 76], [75, 88], [91, 65], [70, 43], [83, 22]];
  const format = n => String(n).padStart(2, '0');
  let current = -1;
  const previous = document.querySelector('#previous');
  const next = document.querySelector('#next');
  const reader = document.querySelector('#chapter-reader');
  const chapterPosition = document.querySelector('#chapter-position');
  reader.classList.add('paged');
  const stars = moments.map((moment, i) => {
    const star = document.createElement('a');
    star.href = '#' + moment.id;
    star.className = 'chapter-star';
    star.style.left = points[i][0] + '%';
    star.style.top = points[i][1] + '%';
    star.setAttribute('aria-label', moment.dataset.era + ': ' + moment.dataset.label);
    const label = document.createElement('span');
    label.textContent = moment.dataset.era;
    star.append(label);
    map.append(star);
    if (i) {
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      line.setAttribute('d', 'M' + points[i - 1].join(' ') + 'L' + points[i].join(' '));
      threads.append(line);
    }
    return star;
  });
  function select(index) {
    if (index === current) return;
    current = index;
    moments.forEach((moment, i) => { moment.hidden = i !== index; });
    previous.href = index === 0 ? 'index.html' : '#' + moments[index - 1].id;
    previous.textContent = index === 0 ? '← Home' : '← Previous';
    next.href = index === moments.length - 1 ? 'index.html#archive' : '#' + moments[index + 1].id;
    next.textContent = index === moments.length - 1 ? 'Archive ↗' : 'Next →';
    chapterPosition.textContent = format(index + 1) + ' / ' + format(moments.length);
    stars.forEach((star, i) => {
      star.classList.toggle('visited', i <= index);
      if (i === index) star.setAttribute('aria-current', 'location');
      else star.removeAttribute('aria-current');
      if (i) threads.children[i - 1].classList.toggle('drawn', i <= index);
    });
    sky.classList.toggle('complete', index === moments.length - 1);
    document.querySelector('#atlas-era').textContent = moments[index].dataset.era;
    document.querySelector('#atlas-count').textContent = format(index + 1) + ' / ' + format(moments.length);
    document.querySelector('.atlas-progress span').style.width = ((index + 1) / moments.length * 100) + '%';
    moon.dispatchEvent(new CustomEvent('chapterchange', { detail: index + 1 }));
  }
  function indexFromHash() {
    return moments.findIndex(moment => '#' + moment.id === location.hash);
  }
  function go(index) {
    if (index < 0 || index >= moments.length) return;
    if (location.hash !== '#' + moments[index].id) history.pushState(null, '', '#' + moments[index].id);
    select(index);
    moments[index].focus({ preventScroll: true });
    const rect = moments[index].getBoundingClientRect();
    if (rect.top < 0 || rect.top > window.innerHeight * .75) {
      moments[index].scrollIntoView({ block: 'start', behavior: 'auto' });
    }
    updateNav();
  }
  [...stars, previous, next].forEach(link => link.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    const index = moments.findIndex(moment => '#' + moment.id === link.getAttribute('href'));
    if (index < 0) return;
    e.preventDefault();
    go(index);
  }));
  function restore() {
    const index = indexFromHash();
    if (index >= 0) select(index);
    else if (!location.hash || location.hash === '#story') select(0);
  }
  window.addEventListener('popstate', restore);
  window.addEventListener('hashchange', restore);
  document.addEventListener('keydown', e => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey ||
        document.querySelector('dialog[open]') || !note.hidden ||
        e.target.closest('input, textarea, select, [contenteditable="true"]')) return;
    if (!reader.contains(document.activeElement) && !map.contains(document.activeElement)) return;
    if (e.key === 'ArrowLeft' && current > 0) { e.preventDefault(); go(current - 1); }
    if (e.key === 'ArrowRight' && current < moments.length - 1) { e.preventDefault(); go(current + 1); }
  });
  moon.addEventListener('click', () => { note.hidden = !note.hidden; moon.setAttribute('aria-expanded', String(!note.hidden)); });
  function dismiss() { note.hidden = true; moon.setAttribute('aria-expanded', 'false'); }
  note.querySelector('button').addEventListener('click', () => { dismiss(); moon.focus(); });
  document.addEventListener('click', e => { if (!e.target.closest('.moon, #moon-note')) dismiss(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !note.hidden) { dismiss(); moon.focus(); } });
  const nav = [...document.querySelectorAll('.sections a')];
  const targets = ['#observatory', '#about'].map(hash => document.querySelector(hash));
  function updateNav() {
    let active = '#story';
    targets.forEach(section => { if (section.getBoundingClientRect().top <= window.innerHeight * .45) active = '#' + section.id; });
    nav.forEach(link => { if (link.getAttribute('href') === active) link.setAttribute('aria-current', 'page'); else link.removeAttribute('aria-current'); });
  }
  window.addEventListener('scroll', updateNav, { passive: true });
  select(Math.max(0, indexFromHash())); updateNav();
})();
