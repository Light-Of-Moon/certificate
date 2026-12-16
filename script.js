(() => {
  'use strict';

  const $ = selector => document.querySelector(selector);
  const search = $('#certificate-search');
  const gallery = $('#certificates');
  const viewer = $('#certificate-dialog');
  const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
  const star = $('.pointer-star');
  const hideStar = () => { star.hidden = true; };
  document.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || !motion.matches || viewer.open) return hideStar();
    star.hidden = false;
    star.style.transform = `translate3d(${event.clientX + 12}px, ${event.clientY - 17}px, 0)`;
  });
  document.documentElement.addEventListener('pointerleave', hideStar);
  window.addEventListener('blur', hideStar);
  document.addEventListener('keydown', hideStar);
  const pdf = $('#viewer-pdf');
  const image = $('#viewer-image');
  const fileUrl = path => path.split('/').map(encodeURIComponent).join('/');
  let documents = [];
  let current = 0;
  function openDocument(index, collection) {
    documents = collection;
    hideStar();
    showDocument(index);
    viewer.showModal();
  }

  document.addEventListener('click', event => {
    const trigger = event.target.closest('[data-evidence]');
    if (!trigger) return;
    const item = CERTIFICATES.find(record => record.id === trigger.dataset.evidence);
    if (item) openDocument(0, [{ item }]);
  });

  function showDocument(index) {
    current = (index + documents.length) % documents.length;
    const { item } = documents[current];
    const isImage = item.kind === 'image';
    const path = isImage ? item.source : item.pdf;
    const file = fileUrl(path);
    $('#viewer-title').textContent = item.displayTitle || item.title;
    $('#viewer-issuer').textContent = item.issuer;
    $('.viewer-nav').hidden = documents.length < 2;
    $('#viewer-download').href = file;
    $('#viewer-download').download = path.split('/').pop();
    $('#viewer-original').href = file;
    $('#viewer-drive').hidden = !item.driveId;
    if (item.driveId) $('#viewer-drive').href = `https://drive.google.com/file/d/${item.driveId}/view`;

    pdf.hidden = isImage;
    image.hidden = !isImage;
    if (isImage) {
      pdf.removeAttribute('src');
      image.src = file;
      image.alt = item.title;
    } else {
      image.removeAttribute('src');
      pdf.title = item.title;
      pdf.src = `${file}#navpanes=0&view=Fit`;
    }
  }

  $('#viewer-prev').addEventListener('click', () => showDocument(current - 1));
  $('#viewer-next').addEventListener('click', () => showDocument(current + 1));
  $('#viewer-close').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
  viewer.addEventListener('close', () => {
    pdf.removeAttribute('src');
    image.removeAttribute('src');
  });
  document.addEventListener('keydown', event => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (viewer.open) {
      if (documents.length < 2) return;
      if (event.key === 'ArrowRight') showDocument(current + 1);
      if (event.key === 'ArrowLeft') showDocument(current - 1);
    } else if (search && event.key === '/' && event.target !== search) {
      event.preventDefault();
      search.focus();
    }
  });

  if (!gallery) return;

  const showcase = $('.showcase');
  const deck = $('.deck');
  const reveal = 'IntersectionObserver' in window && new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('arrived');
      reveal.unobserve(entry.target);
    }
  }, { threshold: .06 });
  const categories = [
    ['All', 'Selected'],
    ['Internships', 'Internships'],
    ['Training & Courses', 'Training'],
    ['Hands-on Labs', 'Labs'],
    ['CTFs & Challenges', 'CTFs'],
    ['Learning Paths', 'Paths'],
    ['Research & Conferences', 'Research'],
    ['additional', 'Nice to have']
  ];
  const normalize = value => value.normalize('NFKD').replace(/\p{M}/gu, '')
    .toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const entries = CERTIFICATES.map(item => ({
    item,
    title: normalize(item.displayTitle || item.title),
    keywords: normalize([item.title, item.displayTitle, item.sourceTitle, item.issuer,
      item.category, item.focus, item.credentialType, item.detail].join(' '))
  }));

  let category = 'All';
  let visible = [];
  let featured = 0;

  const highlights = entries.filter(({ item }) => item.collectionTier === 'primary').slice(0, 3);
  for (const [index, { item }] of highlights.entries()) {
    const button = document.createElement('button');
    button.type = 'button';
    const preview = new Image();
    preview.src = fileUrl(item.preview);
    preview.alt = '';
    preview.draggable = false;
    button.append(preview);
    button.addEventListener('click', () => {
      if (index === featured) openDocument(index, visible);
      else selectFeature(index);
    });
    deck.append(button);
  }

  function selectFeature(index) {
    const count = highlights.length;
    featured = (index + count) % count;
    const { item } = highlights[featured];
    showcase.dataset.slide = featured;
    $('#feature-title').textContent = item.displayTitle || item.title;
    $('#feature-issuer').textContent = item.issuer;
    for (const [i, button] of Array.from(deck.children).entries()) {
      const offset = (i - featured + count) % count;
      button.dataset.position = ['center', 'right', 'left'][offset];
      button.setAttribute('aria-label', (offset ? 'Show ' : 'Open ') + highlights[i].item.displayTitle);
    }
  }

  if (highlights.length) selectFeature(0);

  deck.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || !motion.matches) return;
    const bounds = deck.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - .5;
    const y = (event.clientY - bounds.top) / bounds.height - .5;
    deck.style.setProperty('--pitch', `${-y * 8}deg`);
    deck.style.setProperty('--yaw', `${x * 12}deg`);
  });
  deck.addEventListener('pointerleave', () => {
    deck.style.removeProperty('--pitch');
    deck.style.removeProperty('--yaw');
  });
  $('#feature-open').addEventListener('click', () => openDocument(featured, visible));
  $('#feature-prev').addEventListener('click', () => selectFeature(featured - 1));
  $('#feature-next').addEventListener('click', () => selectFeature(featured + 1));
  showcase.addEventListener('keydown', event => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    selectFeature(featured + (event.key === 'ArrowRight' ? 1 : -1));
    if (deck.contains(event.target)) deck.children[featured].focus({ preventScroll: true });
  });

  let touchStart;
  showcase.addEventListener('touchstart', event => {
    touchStart = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  showcase.addEventListener('touchend', event => {
    if (!touchStart) return;
    const dx = event.changedTouches[0].clientX - touchStart.clientX;
    const dy = event.changedTouches[0].clientY - touchStart.clientY;
    touchStart = null;
    if (Math.abs(dx) > Math.max(40, Math.abs(dy) * 1.5)) {
      if (event.cancelable) event.preventDefault();
      selectFeature(featured + (dx < 0 ? 1 : -1));
    }
  }, { passive: false });

  function makeCard({ item }, index) {
    const card = $('#card').content.firstElementChild.cloneNode(true);
    if (item.milestone && category !== 'All') {
      card.dataset.milestone = item.milestone;
      const story = $('#milestone-story').content.firstElementChild.cloneNode(true);
      story.id = 'story-' + item.milestone;
      story.querySelector('.story-heading').textContent = item.storyTitle;
      story.querySelector('.story-text').textContent = item.story;
      card.setAttribute('aria-label', item.displayTitle + ', ' + item.issuer);
      card.setAttribute('aria-describedby', story.id);
      card.append(story);
      card.addEventListener('keydown', event => {
        if (event.key === 'Escape') card.classList.add('dismissed');
      });
      const reset = () => card.classList.remove('dismissed');
      card.addEventListener('pointerenter', reset);
      card.addEventListener('focus', reset);
    }
    const preview = card.querySelector('img');
    if (index < 3) preview.loading = 'eager';
    preview.src = fileUrl(item.preview);
    card.querySelector('strong').textContent = item.displayTitle || item.title;
    card.querySelector('.issuer').textContent = item.issuer;
    const dates = [...new Set(item.detail.match(/\b20\d{2}\b/g))];
    card.querySelector('.year').textContent = dates.join('–');
    card.addEventListener('click', () => openDocument(index, visible));
    return card;
  }

  function inCategory({ item }) {
    if (category === 'additional') return item.collectionTier === 'additional';
    return item.collectionTier === 'primary' && (category === 'All' || item.category === category);
  }

  function renderGallery() {
    const query = normalize(search.value);
    const words = query.split(' ');
    const candidates = entries.filter(inCategory);
    const exact = candidates.filter(entry => entry.title === query);
    visible = exact.length ? exact : candidates.filter(({ keywords }) => words.every(word => keywords.includes(word)));
    for (const button of $('#categories').children) {
      button.setAttribute('aria-pressed', button.dataset.category === category);
    }
    const showHighlights = category === 'All' && !search.value.trim() &&
      gallery.classList.contains('grid') && highlights.length === 3;
    showcase.hidden = !showHighlights;
    const start = showHighlights ? highlights.length : 0;
    gallery.toggleAttribute('data-enter', !search.value);
    if (reveal) reveal.disconnect();
    gallery.replaceChildren(...visible.slice(start).map((entry, i) => makeCard(entry, i + start)));
    if (reveal && motion.matches && !search.value) {
      for (const card of gallery.children) reveal.observe(card);
    }
    $('#no-results').hidden = visible.length > 0;
  }

  for (const [name, label] of categories) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.dataset.category = name;
    button.addEventListener('click', () => {
      category = name;
      renderGallery();
    });
    $('#categories').append(button);
  }

  const layouts = document.querySelectorAll('[data-layout]');
  for (const button of layouts) {
    button.addEventListener('click', () => {
      gallery.className = button.dataset.layout;
      for (const option of layouts) option.setAttribute('aria-pressed', option === button);
      renderGallery();
    });
  }

  search.addEventListener('input', renderGallery);
  $('#clear-filters').addEventListener('click', () => {
    category = 'All';
    search.value = '';
    renderGallery();
    search.focus();
  });

  renderGallery();
})();
