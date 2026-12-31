// The reviews live in the HTML. With scripting off, they read as a regular catalog.
(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const all = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const rooms = $('#rooms');
  const reviews = $('#reviews');
  const spots = all('.spot');
  const tray = $('#tray');
  const thumbs = $('.thumbs');
  const announce = $('#announce');
  const finder = $('#finder');
  const catalog = $('#catalog');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const search = $('#query');
  const category = $('#category');
  const sort = $('#order');
  const results = $('.results');

  if (!catalog.showModal) return; // Keep the native, expandable sections on older browsers.

  function followLink() {
    const hash = location.hash.slice(1);
    const shared = products.find(item => item.alsoZone && fragment(item, item.alsoZone) === hash);
    show(shared || byId.get(hash) || products[0], { updateURL: false, zone: shared?.alsoZone });
  }

  const normal = text => text.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const products = all('.product', reviews).map(element => {
    const { zone, alsoZone, category, parent, terms } = element.dataset;
    const name = $('h2', element).textContent;
    const score = selector => Number($(selector, element)?.textContent ?? -1);
    const moment = $('.moment img', element);
    return {
      element, name, zone, alsoZone, parent, id: element.id,
      thumbnail: (moment || $('.picture img', element)).getAttribute('src'),
      cat: score('[data-rater="Kimi"] b'),
      humans: score('[data-rater]:not([data-rater="Kimi"]) b'),
      keywords: normal([name, name.replace(/([a-z])([A-Z])/g, '$1 $2'), category, zone, alsoZone, terms,
        $('.thoughts', element).textContent,
        $('.shop', element).textContent].join(' ')).split(' ')
    };
  });
  const byId = new Map(products.map(item => [item.id, item]));
  // Read the same ordered sections for the room, finder and no-script catalog.
  const sections = new Map(all('.section .set', reviews).map(set => {
    const zone = $('.product', set).dataset.zone;
    const entries = all(':scope > .product, :scope > a.accessory', set);
    return [zone, entries.map(entry => byId.get(entry.id || entry.hash.slice(1)))];
  }));

  // Accessories share their parent's thumbnail only in the parent's section.
  const isAccessory = (item, zone) => item.parent && item.zone === zone;
  const groups = new Map(Array.from(sections, ([zone, items]) =>
    [zone, items.filter(item => !isAccessory(item, zone))]));
  let current, currentZone;
  const primary = item => byId.get(item.parent) || item;
  const position = (group, item) => group.indexOf(group.includes(item) ? item : primary(item));
  const fragment = (item, zone) => zone === item.zone ? item.id : item.id + '-' + zone.toLowerCase();
  const thumb = item => {
    const image = new Image();
    image.alt = '';
    image.src = item.thumbnail;
    image.decoding = 'async';
    return image;
  };

  function drawTray(group, zone) {
    thumbs.replaceChildren(...group.map(item => {
      const button = document.createElement('button');
      button.type = 'button';
      button.title = item.name;
      button.setAttribute('aria-label', item.name);
      button.setAttribute('aria-controls', 'reviews');
      button.append(thumb(item));
      button.addEventListener('click', () => show(item, { zone }));
      return button;
    }));
  }

  function show(item, { updateURL = true, focus = false, zone = item.zone } = {}) {
    const group = groups.get(zone);
    const index = position(group, item);
    if (currentZone !== zone) {
      for (const spot of spots) spot.setAttribute('aria-pressed', spot.value === zone);
      drawTray(group, zone);
      $('.group-title strong').textContent = zone;
      tray.setAttribute('aria-label', zone + ' products');
      currentZone = zone;
    }
    if (current) current.element.hidden = true;
    current = item;
    item.element.hidden = false;
    syncClips();
    $('.group-title span').textContent = (index + 1) + ' of ' + group.length;
    Array.from(thumbs.children).forEach((button, i) => {
      button.setAttribute('aria-pressed', i === index);
    });

    const hash = '#' + fragment(item, zone);
    if (updateURL && location.hash !== hash) {
      // The URL is shareable. Browsing the tray doesn't fill the Back button history.
      history.replaceState(null, '', hash);
    }
    if (focus) {
      $('h2', item.element).focus({ preventScroll: true });
      const top = reviews.getBoundingClientRect().top;
      if (top > innerHeight * 0.54 || top < -5) {
        tray.scrollIntoView({ block: 'start' });
      }
    } else {
      announce.textContent = zone + ', ' + item.name + '. ' +
        (isAccessory(item, zone) ? 'Accessory for ' + primary(item).name : (index + 1) + ' of ' + group.length);
    }
  }

  function step(direction) {
    const group = groups.get(currentZone);
    const index = position(group, current);
    show(group[(index + direction + group.length) % group.length], { zone: currentZone });
  }

  // Aim at the object itself, even when the room rearranges into a row on phones.
  const explorer = $('.explorer');
  const irises = $('#play-irises');
  const gaze = $('#play-gaze');
  const pupils = $('#play-pupils');
  const glints = $('#play-glints');
  const gazeItem = element => element?.closest?.('.spot, .thumbs button, .product, .moment, .accessory');
  const centerOf = box => new DOMPoint(box.x + box.width / 2, box.y + box.height / 2);
  let gazeSource;
  let gazeTimer;

  function lookAhead() {
    clearTimeout(gazeTimer);
    gazeSource = null;
    pupils.style.removeProperty('transform');
    glints.style.removeProperty('transform');
  }

  function lookAt(item, source) {
    if (!item || reducedMotion.matches) return;
    clearTimeout(gazeTimer);
    gazeSource = source;
    const target = $('.ball, .camera-head', item) || $('.figure, .picture', item) || item;
    const box = target.getBoundingClientRect();
    const matrix = irises.getScreenCTM();
    if (!matrix || !box.width) return lookAhead();

    // Work in the tilted face's coordinates so both pupils move together.
    const point = centerOf(box).matrixTransform(matrix.inverse());
    const eyes = centerOf(irises.getBBox());
    const resting = centerOf(pupils.getBBox());
    const angle = Math.atan2(point.y - eyes.y, point.x - eyes.x);
    const x = eyes.x - resting.x + 5.7 * Math.cos(angle);
    const y = eyes.y - resting.y + 5.7 * Math.sin(angle);
    pupils.style.transform = `translate(${x}px, ${y}px)`;
    glints.style.transform = `translate(${x * .73}px, ${y * .73}px)`;
  }

  // A short pause bridges the gaps between neighboring buttons.
  function releaseGaze(source, delay = 110) {
    if (gazeSource !== source) return;
    clearTimeout(gazeTimer);
    gazeTimer = setTimeout(lookAhead, delay);
  }
  explorer.addEventListener('pointerover', event => {
    if (event.pointerType === 'touch') return;
    const item = gazeItem(event.target);
    if (item !== gazeItem(event.relatedTarget)) lookAt(item, 'hover');
  });
  explorer.addEventListener('pointerout', event => {
    if (event.pointerType !== 'touch' && !gazeItem(event.relatedTarget)) releaseGaze('hover');
  });
  explorer.addEventListener('pointerup', event => {
    if (event.pointerType !== 'touch') return;
    lookAt(gazeItem(event.target), 'touch');
    releaseGaze('touch', 1050);
  });
  explorer.addEventListener('focusin', event => {
    if (event.target.matches(':focus-visible')) lookAt(gazeItem(event.target), 'keyboard');
  });
  explorer.addEventListener('focusout', () => releaseGaze('keyboard'));
  explorer.addEventListener('pointercancel', lookAhead);
  window.addEventListener('blur', lookAhead);
  reducedMotion.addEventListener('change', lookAhead);

  // Return one animation per gesture, even for artwork with several moving parts.
  function nudge(button, delay = 0) {
    if (reducedMotion.matches || !button.animate) return;
    const playing = $('svg', button).getAnimations({ subtree: true }).filter(a => !gaze.contains(a.effect.target));
    const active = playing.find(a => a.playState === 'running' && a.effect.getComputedTiming().progress !== null);
    if (!delay && active) return active;
    playing.forEach(a => a.cancel());
    const move = (selector, frames, duration = 610) => {
      const part = $(selector, button);
      if (!part) return;
      const easing = 'ease-in-out';
      const keys = Array.isArray(frames) ? frames.map(frame => ({ ...frame, easing })) : { ...frames, easing };
      return part.animate(keys, { delay, duration });
    };

    if (button.value === 'Travel') {
      // The door pivots on the right seam.
      return move('.carrier-door', [
        { transform: 'perspective(430px) rotateY(0deg)' },
        { transform: 'perspective(430px) rotateY(121deg)', offset: .29 },
        { transform: 'perspective(430px) rotateY(117deg)', offset: .40 },
        { transform: 'perspective(430px) rotateY(117deg)', offset: .75 },
        { transform: 'perspective(430px) rotateY(0deg)' }
      ], 1380);
    }
    if (button.value === 'Home') {
      // Foreshorten the lens panel as it pans around the cylindrical housing.
      const pan = move('.camera-head', {
        transform: ['rotate(-4deg)', 'rotate(-10deg)', 'rotate(-9deg)', 'rotate(8deg)', 'rotate(7deg)', 'rotate(-4deg)'],
        offset: [0, .20, .31, .69, .79, 1]
      }, 1340);
      move('.camera-face', {
        transform: ['none', 'translateX(-54%) scaleX(.6)', 'translateX(-53%) scaleX(.62)',
          'translateX(54%) scaleX(.6)', 'translateX(53%) scaleX(.62)', 'none'],
        offset: [0, .20, .31, .69, .79, 1]
      }, 1340);
      return pan;
    }
    if (button.value === 'Playtime') {
      // Roll the yarn under the far paw and keep the other paw on the rug.
      const swish = move('.moving', [
        { transform: 'none' },
        { transform: 'rotate(8deg)', offset: .28 },
        { transform: 'rotate(-4deg)', offset: .65 },
        { transform: 'none' }
      ]);
      move('.play-tap', [
        { transform: 'none' },
        { transform: 'translateX(-6%) rotate(-2deg)', offset: .33 },
        { transform: 'none' }
      ]);
      move('.ball', [
        { transform: 'none' },
        { transform: 'translateX(-11%) rotate(-14deg)', offset: .39 },
        { transform: 'none' }
      ]);
      return swish;
    }
    const lift = move('.figure', [
      { transform: 'none' },
      { transform: 'translateY(-4%) scale(1.025)', offset: .36 },
      { transform: 'none' }
    ]);
    move('.moving', [
      { transform: 'none' },
      { transform: 'translateY(var(--hop, 0%)) rotate(var(--tilt))', offset: .28 },
      { transform: 'rotate(calc(var(--tilt) * -.5))', offset: .61 },
      { transform: 'none' }
    ]);
    return lift;
  }

  // Purr once per Playtime animation. A click can retry a blocked hover.
  const purr = window.Audio ? new Audio('assets/kimi-purr.mp3') : null;
  const sounded = new WeakSet();
  function activate(button) {
    const motion = nudge(button);
    if (button.value !== 'Playtime') return;
    if (!motion || !purr || document.hidden || sounded.has(motion)) return;
    sounded.add(motion);
    if (purr.error) purr.load();
    if (purr.currentTime) purr.currentTime = 0;
    purr.play().catch(() => sounded.delete(motion));
  }
  const stopPurr = () => purr?.pause();
  window.addEventListener('pagehide', stopPurr);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopPurr(); });

  spots.forEach((button, index) => {
    nudge(button, 330 + index * 240);
    // Like the homepage portrait, wait for movement under a parked cursor.
    let hovered = false;
    button.addEventListener('pointermove', event => {
      if (hovered || event.buttons || !['mouse', 'pen'].includes(event.pointerType)) return;
      hovered = true;
      activate(button);
    });
    button.addEventListener('pointerleave', () => { hovered = false; });
    button.addEventListener('pointercancel', () => { hovered = false; });
    button.addEventListener('focus', () => {
      if (button.matches(':focus-visible')) activate(button);
    });
    button.addEventListener('click', () => {
      activate(button);
      show(groups.get(button.value)[0]);
    });
  });
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) {
      stopPurr();
      for (const button of spots) $('svg', button).getAnimations({ subtree: true }).forEach(a => a.cancel());
    }
  });

  $('.prev', tray).addEventListener('click', () => step(-1));
  $('.next', tray).addEventListener('click', () => step(1));
  tray.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    step(event.key === 'ArrowRight' ? 1 : -1);
    if (thumbs.contains(event.target)) $('[aria-pressed="true"]', thumbs).focus({ preventScroll: true });
  });
  for (const link of all('.accessory')) {
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      show(byId.get(link.hash.slice(1)), { focus: true });
    });
  }
  window.addEventListener('hashchange', followLink);

  // A horizontal swipe changes products. Vertical scrolling and pinch zoom stay native.
  let start;
  reviews.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  reviews.addEventListener('touchcancel', () => { start = null; });
  reviews.addEventListener('touchend', event => {
    if (!start || event.touches.length) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > 54 && Math.abs(dx) > 1.7 * Math.abs(dy)) step(dx < 0 ? 1 : -1);
  }, { passive: true });

  // Keep the still for thumbnails, reduced motion and slow or failed GIF loads.
  const moments = all('.moment[data-clip]');
  const inView = new Set();
  function syncClips() {
    const canPlay = !reducedMotion.matches && !document.hidden && !catalog.open;
    for (const moment of moments) {
      const active = $('.clip', moment);
      if (!canPlay || !inView.has(moment) || !current.element.contains(moment)) {
        active?.remove();
      } else if (!active) {
        const clip = new Image();
        clip.alt = '';
        clip.className = 'clip';
        clip.hidden = true;
        clip.onload = () => { clip.hidden = false; };
        clip.onerror = () => clip.remove();
        clip.src = moment.dataset.clip;
        moment.append(clip);
      }
    }
  }

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting && entry.intersectionRatio >= 0.1) inView.add(entry.target);
      else inView.delete(entry.target);
    }
    syncClips();
  }, { threshold: 0.1 });
  moments.forEach(moment => observer.observe(moment));
  reducedMotion.addEventListener('change', syncClips);
  document.addEventListener('visibilitychange', syncClips);
  catalog.addEventListener('close', syncClips);

  // Follow the catalog's reading order, independent of the illustration's layout.
  const zones = [...sections.keys()];
  for (const zone of zones) category.add(new Option(zone, zone));
  const orders = {
    cat: (a, b) => b.cat - a.cat,
    humans: (a, b) => b.humans - a.humans,
    name: (a, b) => a.name.localeCompare(b.name, 'en')
  };
  const previous = $('.prev', catalog);
  const next = $('.next', catalog);
  const reset = $('.reset', catalog);
  const count = $('#count');
  const limit = 6;
  let offset = 0;

  function resultRow({ item, zone }, index, rows) {
    const row = document.createElement('button');
    row.type = 'button';
    if (item === current) row.setAttribute('aria-current', 'true');
    const accessory = isAccessory(item, zone);
    if (accessory && rows[index - 1]?.item === primary(item)) row.className = 'related-result';
    if (index && sort.value === 'featured' && rows[index - 1].zone !== zone) row.className = 'section-start';
    const text = document.createElement('span');
    text.textContent = item.name;
    const detail = document.createElement('small');
    const rating = $('.scores', item.element).textContent.replace(/(\d\/5) /g, '$1 · ');
    const place = accessory ? 'For ' + primary(item).name : zone;
    detail.textContent = place + ' · ' + rating;
    text.append(detail);
    row.append(thumb(item), text);
    row.addEventListener('click', () => {
      catalog.close();
      show(item, { focus: true, zone });
    });
    return row;
  }

  function filter(pageOffset = 0) {
    const terms = normal(search.value).split(' ').filter(Boolean);
    const words = terms.map(w => w.replace(/([^s])s$/, '$1'));
    const selected = category.value || zones.find(zone => terms.includes(normal(zone)));
    const matchesText = item => words.every(word => item.keywords.some(term => term.startsWith(word)));
    // The checkmark follows the current item without moving its section.
    const areas = selected ? [selected] : zones;
    const matches = [];
    const remaining = new Set(products.filter(matchesText));
    for (const zone of areas) {
      for (const item of sections.get(zone)) {
        if (!remaining.has(item)) continue;
        // A search for the carrier should put its bed directly after it, even from Naps.
        if (terms.length && !selected && zone !== item.zone && item.parent && remaining.has(primary(item))) continue;
        remaining.delete(item);
        matches.push({ item, zone });
      }
    }
    const compare = orders[sort.value];
    if (compare) matches.sort((a, b) => compare(a.item, b.item));
    const total = matches.length;
    offset = pageOffset < total && pageOffset >= 0 ? pageOffset : 0;
    const end = Math.min(offset + limit, total);
    results.replaceChildren(...matches.slice(offset, end).map(resultRow));
    if (!total) {
      const blank = document.createElement('p');
      blank.textContent = 'No matches. Try a different word or clear the filters.';
      results.append(blank);
    }
    count.textContent = total > limit ? (offset + 1) + '–' + end + ' of ' + total :
      total + (total === 1 ? ' product' : ' products');
    reset.hidden = !category.value && !search.value && sort.value === 'featured';
    previous.hidden = next.hidden = total <= limit;
    previous.disabled = offset === 0;
    next.disabled = end >= total;
    results.scrollTop = 0;
  }

  previous.addEventListener('click', () => filter(offset - limit));
  next.addEventListener('click', () => filter(offset + limit));
  search.addEventListener('input', () => filter());
  category.addEventListener('change', () => filter());
  sort.addEventListener('change', () => filter());
  function clearFilters() {
    category.value = search.value = '';
    sort.value = 'featured';
    filter();
  }
  reset.addEventListener('click', () => {
    clearFilters();
    search.focus();
  });
  search.addEventListener('keydown', event => {
    const first = $('button', results);
    if (event.isComposing || !first) return;
    if (event.key === 'Enter') first.click();
    if (event.key === 'ArrowDown') first.focus();
  });
  results.addEventListener('keydown', event => {
    if (!['ArrowUp', 'ArrowDown'].includes(event.key)) return;
    event.preventDefault();
    if (event.key === 'ArrowUp') (event.target.previousElementSibling || search).focus();
    else event.target.nextElementSibling?.focus();
  });
  finder.addEventListener('click', () => {
    clearFilters();
    catalog.showModal();
    syncClips();
    search.focus();
    results.scrollTop = 0;
    $('[aria-current]', results)?.scrollIntoView({ block: 'nearest' });
  });
  // A populated search field normally consumes Escape before the dialog sees it.
  catalog.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !event.isComposing) {
      event.preventDefault();
      catalog.close();
    }
  });
  $('.dismiss', catalog).addEventListener('click', () => catalog.close());
  catalog.addEventListener('click', event => {
    if (event.target !== catalog) return;
    const rect = catalog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) catalog.close();
  });

  // Without JS, native disclosure sections keep all the products available.
  // Keeping unused groups collapsed also lets the browser defer their photos.
  for (const item of products) item.element.hidden = true;
  reviews.replaceChildren(announce, ...products.map(item => item.element));
  rooms.hidden = $('#invitation').hidden = false;
  finder.hidden = false;
  document.body.classList.add('interactive');
  followLink();

  // Measure the cards together in one grid cell before paint, then keep only
  // the selected card in the layout. Photos have a fixed slot even before load.
  function sizeReviews() {
    reviews.classList.add('sizing');
    reviews.style.removeProperty('--title-space');
    reviews.style.removeProperty('--card-space');
    const titleSpace = Math.max(...all('h2', reviews).map(title => title.getBoundingClientRect().height));
    reviews.style.setProperty('--title-space', titleSpace + 'px');
    reviews.style.setProperty('--card-space', Math.ceil(reviews.getBoundingClientRect().height) + 'px');
    reviews.classList.remove('sizing');
  }
  sizeReviews();
  document.fonts.ready.then(sizeReviews);
  window.addEventListener('resize', sizeReviews);
})();
