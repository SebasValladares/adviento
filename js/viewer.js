import { SEED_CALENDAR } from './seed-data.js';
import { getDoorDate, getDoorUnlockInfo } from './date-utils.js';
import { getOpenedDoors, markDoorOpened, resolveMediaSrc } from './storage.js';
import { renderWrapperSvg } from './wrappers.js';
import { launchConfetti } from './confetti.js';

const DOOR_TONES = {
  1: 2,
  2: 2,
  3: 1,
  4: 0,
  5: 3,
  6: 3,
  7: 0,
  8: 0,
  9: 3,
  10: 1,
  11: 0,
  12: 3,
  13: 1,
  14: 2,
  15: 2,
  16: 1,
  17: 0,
  18: 0,
  19: 1,
  20: 2,
  21: 2,
  22: 3,
  23: 3,
};

function prefersReducedMotion() {
  return Boolean(
    typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function sanitizeExternalUrl(rawUrl) {
  if (typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
  } catch {
    return null;
  }
  return null;
}

function isSafeMediaSrc(src) {
  if (typeof src !== 'string' || !src) return false;
  if (src.startsWith('blob:') || src.startsWith('./')) {
    return true;
  }
  if (src.startsWith('/') && !src.startsWith('//')) {
    return true;
  }
  if (src.startsWith('assets/') && !src.includes(':') && !src.includes('//')) {
    return true;
  }
  if (/^data:(image|audio|video)\//i.test(src)) {
    return true;
  }
  return false;
}

function getSafeDoorInfo(startDate, day, isPreview) {
  let dateStr;
  try {
    dateStr = getDoorDate(startDate, day);
  } catch {
    dateStr = getDoorDate(SEED_CALENDAR.startDate, day);
  }
  try {
    return { dateStr, ...getDoorUnlockInfo(dateStr, isPreview) };
  } catch {
    const fallbackDate = getDoorDate(SEED_CALENDAR.startDate, day);
    return { dateStr: fallbackDate, ...getDoorUnlockInfo(fallbackDate, isPreview) };
  }
}

function createParaTitleSpan(toName) {
  const frag = document.createDocumentFragment();
  const para = document.createElement('span');
  para.className = 'title-para';
  para.textContent = 'Para ';
  const name = document.createElement('span');
  name.className = 'title-name';
  name.textContent = toName;
  frag.append(para, name);
  return frag;
}

function getLinkButtonLabel(urlStr) {
  const lower = urlStr.toLowerCase();
  if (lower.includes('spotify.com')) return 'Abrir en Spotify';
  if (lower.includes('youtube.com') || lower.includes('youtu.be')) return 'Ver en YouTube';
  if (lower.includes('tiktok.com')) return 'Ver en TikTok';
  return 'Abrir enlace';
}

function createPadlockSvg(className) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('class', className);
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('aria-hidden', 'true');

  const path = document.createElementNS(ns, 'path');
  path.setAttribute(
    'd',
    'M7 10V7a5 5 0 0 1 10 0v3m-9 0h8a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2Z'
  );
  path.setAttribute('stroke', 'currentColor');
  path.setAttribute('stroke-width', '1.8');
  path.setAttribute('stroke-linecap', 'round');
  path.setAttribute('stroke-linejoin', 'round');
  svg.appendChild(path);
  return svg;
}

function createBowSvg(className) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('class', className);
  svg.setAttribute('viewBox', '0 0 36 22');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('aria-hidden', 'true');

  const leftLoop = document.createElementNS(ns, 'path');
  leftLoop.setAttribute('d', 'M18 11 C12 2 2 2 2 10 C2 16 11 16 18 12 Z');
  leftLoop.setAttribute('fill', 'currentColor');

  const rightLoop = document.createElementNS(ns, 'path');
  rightLoop.setAttribute('d', 'M18 11 C24 2 34 2 34 10 C34 16 25 16 18 12 Z');
  rightLoop.setAttribute('fill', 'currentColor');

  const knot = document.createElementNS(ns, 'circle');
  knot.setAttribute('cx', '18');
  knot.setAttribute('cy', '11');
  knot.setAttribute('r', '3.5');
  knot.setAttribute('fill', 'currentColor');

  svg.append(leftLoop, rightLoop, knot);
  return svg;
}

function buildDoorInsideContent(day, door, onReadyThumb) {
  const inside = document.createElement('span');
  inside.className = 'door-inside';

  const hasPhotos = Array.isArray(door?.photos) && door.photos.length > 0;
  if (hasPhotos) {
    const createDayBadge = () => {
      const badge = document.createElement('span');
      badge.className = 'door-inside-badge';
      const daySpan = document.createElement('span');
      daySpan.className = 'door-inside-day';
      daySpan.textContent = String(day);
      badge.appendChild(daySpan);
      return badge;
    };
    inside.appendChild(createDayBadge());

    onReadyThumb(door.photos[0], (src) => {
      if (!isSafeMediaSrc(src) || !inside.isConnected) return;
      inside.replaceChildren();
      const img = document.createElement('img');
      img.className = 'door-inside-thumb';
      img.alt = '';
      img.loading = 'lazy';
      img.addEventListener(
        'error',
        () => {
          if (!inside.isConnected) return;
          inside.replaceChildren(createDayBadge());
        },
        { once: true }
      );
      img.src = src;
      inside.appendChild(img);
    });
    return inside;
  }

  const badge = document.createElement('span');
  badge.className = 'door-inside-badge';

  const icon = document.createElement('span');
  icon.setAttribute('aria-hidden', 'true');
  if (door?.audio) icon.textContent = '♫';
  else if (door?.video) icon.textContent = '▶';
  else if (typeof door?.vale === 'string' && door.vale.trim()) icon.textContent = '★';
  else if (sanitizeExternalUrl(door?.link)) icon.textContent = '↗';
  else if (typeof door?.text === 'string' && door.text.trim()) icon.textContent = '✉';
  else icon.textContent = '♥';

  const daySpan = document.createElement('span');
  daySpan.className = 'door-inside-day';
  daySpan.textContent = String(day);

  badge.append(icon, daySpan);
  inside.appendChild(badge);
  return inside;
}

export async function renderViewer(rootEl, calendar, options = {}) {
  if (!rootEl) return;

  const isExported = calendar?.exported === true;
  const mode = !isExported && options.mode === 'preview' ? 'preview' : 'recipient';
  const isPreview = mode === 'preview';
  const totalDays = Number.isInteger(calendar?.days) && calendar.days >= 1 ? calendar.days : 24;
  const initialDoor =
    Number.isInteger(options.initialDoor) &&
    options.initialDoor >= 1 &&
    options.initialDoor <= totalDays
      ? options.initialDoor
      : null;

  const calendarId =
    typeof calendar?.id === 'string' && calendar.id.trim() ? calendar.id.trim() : 'gaby-2026';
  const toName = typeof calendar?.to === 'string' && calendar.to.trim() ? calendar.to.trim() : 'ti';
  const fromName =
    typeof calendar?.from === 'string' && calendar.from.trim()
      ? calendar.from.trim()
      : 'tu persona especial';
  const wrapperType =
    calendar?.wrapper === 'sobre' || calendar?.wrapper === 'caja' || calendar?.wrapper === 'puerta'
      ? calendar.wrapper
      : 'sobre';
  const theme =
    calendar?.theme === 'clasico' || calendar?.theme === 'noche' || calendar?.theme === 'papel'
      ? calendar.theme
      : 'clasico';
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.theme = theme;
  }

  const startDate =
    typeof calendar?.startDate === 'string' ? calendar.startDate : SEED_CALENDAR.startDate;
  const doorsMap = calendar?.doors && typeof calendar.doors === 'object' ? calendar.doors : {};

  const openedSet = isPreview ? new Set() : new Set(getOpenedDoors(calendarId));
  let modalRenderToken = 0;
  let activeCarouselKeyHandler = null;

  rootEl.replaceChildren();

  // ------------------------------------------------------------------------
  // Welcome Screen
  // ------------------------------------------------------------------------
  const welcomeEl = document.createElement('section');
  welcomeEl.className = 'welcome';
  welcomeEl.setAttribute('aria-label', 'Bienvenida');
  if (initialDoor !== null) {
    welcomeEl.hidden = true;
  }

  const welcomeKicker = document.createElement('p');
  welcomeKicker.className = 'welcome-kicker';
  welcomeKicker.textContent = 'Alguien ha preparado algo para ti';

  const welcomeStage = document.createElement('div');
  welcomeStage.className = 'welcome-stage';
  welcomeStage.innerHTML = renderWrapperSvg(wrapperType);

  const welcomeTitle = document.createElement('h1');
  welcomeTitle.className = 'welcome-title';
  welcomeTitle.appendChild(createParaTitleSpan(toName));

  const welcomeFrom = document.createElement('p');
  welcomeFrom.className = 'welcome-from';
  welcomeFrom.textContent = `De parte de ${fromName}`;

  const openGiftBtn = document.createElement('button');
  openGiftBtn.type = 'button';
  openGiftBtn.id = 'open-gift-btn';
  openGiftBtn.className = 'cta-pill';
  openGiftBtn.textContent = 'Abrir mi regalo';

  welcomeEl.append(welcomeKicker, welcomeStage, welcomeTitle, welcomeFrom, openGiftBtn);

  // ------------------------------------------------------------------------
  // Board View
  // ------------------------------------------------------------------------
  const boardViewEl = document.createElement('section');
  boardViewEl.className = 'board-view';
  boardViewEl.setAttribute('aria-label', 'Calendario de adviento');
  if (initialDoor === null) {
    boardViewEl.hidden = true;
  }

  if (isPreview) {
    const previewBar = document.createElement('aside');
    previewBar.className = 'preview-bar';
    const previewInner = document.createElement('div');
    previewInner.className = 'preview-bar-inner';

    const previewPill = document.createElement('span');
    previewPill.className = 'preview-pill';
    previewPill.textContent = 'Vista previa · Todas las puertas desbloqueadas';

    const backLink = document.createElement('a');
    backLink.className = 'preview-back-link';
    backLink.href = './editor.html';
    backLink.textContent = '← Volver al editor';

    previewInner.append(previewPill, backLink);
    previewBar.appendChild(previewInner);
    boardViewEl.appendChild(previewBar);
  }

  const boardShell = document.createElement('div');
  boardShell.className = 'board-shell';

  const boardHeader = document.createElement('header');
  boardHeader.className = 'board-header';

  const boardKicker = document.createElement('p');
  boardKicker.className = 'board-kicker';
  boardKicker.textContent = 'CALENDARIO DE ADVIENTO';

  const boardTitle = document.createElement('h1');
  boardTitle.className = 'board-title';
  boardTitle.tabIndex = -1;
  boardTitle.appendChild(createParaTitleSpan(toName));

  boardHeader.append(boardKicker, boardTitle);

  const boardMosaic = document.createElement('div');
  boardMosaic.className = 'board mosaic';
  boardMosaic.setAttribute('role', 'region');
  boardMosaic.setAttribute('aria-label', `Puertas del 1 al ${totalDays}`);

  const doorButtons = new Map();
  const doorInfos = new Map();

  for (let day = 1; day <= totalDays; day += 1) {
    const key = String(day);
    const door = doorsMap[key] || {};
    const info = getSafeDoorInfo(startDate, day, isPreview);
    doorInfos.set(day, info);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.dataset.day = key;
    btn.style.gridArea = `d${day}`;
    btn.setAttribute('aria-label', `Puerta ${day}, ${info.formattedDate}`);

    const classes = ['door'];
    if (day === 24) {
      classes.push('door--24');
    } else {
      const tone = DOOR_TONES[day] ?? (day - 1) % 4;
      classes.push(`tone-${tone}`);
    }

    if (!info.unlocked) {
      classes.push('locked');
    } else if (openedSet.has(day)) {
      classes.push('opened');
    } else {
      classes.push('ready');
    }

    if (info.isToday && !isPreview && info.unlocked) {
      classes.push('is-today');
    }
    btn.className = classes.join(' ');

    const inside = buildDoorInsideContent(day, door, (mediaRef, cb) => {
      resolveMediaSrc(mediaRef).then((src) => {
        if (src) cb(src);
      }).catch(() => {});
    });

    const front = document.createElement('span');
    front.className = 'door-front';

    if (day === 24) {
      const ribbonV = document.createElement('span');
      ribbonV.className = 'day24-ribbon-v';
      const ribbonH = document.createElement('span');
      ribbonH.className = 'day24-ribbon-h';
      const bow = createBowSvg('day24-bow');
      const label = document.createElement('span');
      label.className = 'day24-label';
      label.textContent = 'EL GRAN DÍA';
      const num = document.createElement('span');
      num.className = 'door-num';
      num.textContent = '24';
      front.append(ribbonV, ribbonH, bow, label, num);
    } else {
      const num = document.createElement('span');
      num.className = 'door-num';
      num.textContent = key;
      front.appendChild(num);

      if (!info.unlocked) {
        front.appendChild(createPadlockSvg('door-lock'));
      } else {
        front.appendChild(createBowSvg('door-bow'));
      }
    }

    if (info.isToday && !isPreview && info.unlocked && !openedSet.has(day)) {
      const hoy = document.createElement('span');
      hoy.className = 'door-hoy';
      const dot = document.createElement('span');
      dot.className = 'hoy-dot';
      const label = document.createElement('span');
      label.textContent = 'HOY';
      hoy.append(dot, label);
      front.appendChild(hoy);
    }

    btn.append(inside, front);
    doorButtons.set(day, btn);
    boardMosaic.appendChild(btn);
  }

  const boardFooter = document.createElement('footer');
  boardFooter.className = 'board-footer';

  const boardFrom = document.createElement('p');
  boardFrom.className = 'board-from';
  boardFrom.textContent = `Hecho con cariño por ${fromName}`;
  boardFooter.appendChild(boardFrom);

  if (!isExported && !isPreview) {
    const nav = document.createElement('nav');
    nav.className = 'board-nav';
    nav.setAttribute('aria-label', 'Opciones del calendario');

    const editLink = document.createElement('a');
    editLink.className = 'board-nav-link';
    editLink.href = './editor.html';
    editLink.textContent = 'Personalizar en el editor';

    const keepsakeLink = document.createElement('a');
    keepsakeLink.className = 'board-nav-link';
    keepsakeLink.href = '?mode=keepsake';
    keepsakeLink.textContent = 'Recuerdo imprimible';

    nav.append(editLink, keepsakeLink);
    boardFooter.appendChild(nav);
  }

  boardShell.append(boardHeader, boardMosaic, boardFooter);
  boardViewEl.appendChild(boardShell);

  // ------------------------------------------------------------------------
  // Locked Dialog (<dialog>)
  // ------------------------------------------------------------------------
  const lockedDialog = document.createElement('dialog');
  lockedDialog.id = 'locked-dialog';
  lockedDialog.className = 'modal-dialog';
  lockedDialog.setAttribute('aria-labelledby', 'locked-dialog-title');

  const lockedCard = document.createElement('div');
  lockedCard.className = 'locked-card';

  const lockedEmblem = document.createElement('div');
  lockedEmblem.className = 'locked-emblem';
  const lockIcon = createPadlockSvg('locked-emblem-svg');
  lockIcon.setAttribute('width', '26');
  lockIcon.setAttribute('height', '26');
  lockedEmblem.appendChild(lockIcon);

  const lockedTitle = document.createElement('h2');
  lockedTitle.id = 'locked-dialog-title';
  lockedTitle.className = 'locked-title';
  lockedTitle.textContent = 'Este regalo está bloqueado';

  const lockedDateEl = document.createElement('p');
  lockedDateEl.className = 'locked-date';

  const lockedRemainingEl = document.createElement('p');
  lockedRemainingEl.className = 'locked-remaining';

  const lockedOkBtn = document.createElement('button');
  lockedOkBtn.type = 'button';
  lockedOkBtn.className = 'locked-btn';
  lockedOkBtn.textContent = 'Vale, esperaré';
  lockedOkBtn.addEventListener('click', () => lockedDialog.close());

  lockedCard.append(lockedEmblem, lockedTitle, lockedDateEl, lockedRemainingEl, lockedOkBtn);
  lockedDialog.appendChild(lockedCard);

  lockedDialog.addEventListener('click', (ev) => {
    if (ev.target === lockedDialog) {
      lockedDialog.close();
    }
  });

  // ------------------------------------------------------------------------
  // Gift Sheet Dialog (<dialog>)
  // ------------------------------------------------------------------------
  const giftDialog = document.createElement('dialog');
  giftDialog.id = 'gift-dialog';
  giftDialog.className = 'modal-dialog';
  giftDialog.setAttribute('aria-labelledby', 'gift-dialog-date');

  const sheetEl = document.createElement('article');
  sheetEl.className = 'sheet';
  giftDialog.appendChild(sheetEl);

  function stopSheetMedia() {
    modalRenderToken += 1;
    activeCarouselKeyHandler = null;
    const mediaEls = sheetEl.querySelectorAll('audio, video');
    for (const mediaEl of mediaEls) {
      try {
        mediaEl.pause();
        mediaEl.currentTime = 0;
        mediaEl.removeAttribute('src');
        mediaEl.load();
      } catch {
        // Ignore media reset errors
      }
    }
  }

  function closeGiftDialog() {
    if (giftDialog.open) {
      giftDialog.close();
    }
  }

  giftDialog.addEventListener('close', stopSheetMedia);

  giftDialog.addEventListener('click', (ev) => {
    if (ev.target === giftDialog) {
      closeGiftDialog();
    }
  });

  giftDialog.addEventListener('cancel', (ev) => {
    ev.preventDefault();
    closeGiftDialog();
  });

  giftDialog.addEventListener('keydown', (ev) => {
    if (!giftDialog.open || !activeCarouselKeyHandler) return;
    const tag = ev.target?.tagName;
    if (tag === 'AUDIO' || tag === 'VIDEO' || tag === 'INPUT' || tag === 'TEXTAREA') {
      return;
    }
    if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') {
      activeCarouselKeyHandler(ev);
    }
  });

  function openGiftModal(day) {
    stopSheetMedia();
    const renderToken = ++modalRenderToken;
    const key = String(day);
    const door = doorsMap[key] || {};
    const info = doorInfos.get(day) || getSafeDoorInfo(startDate, day, isPreview);

    sheetEl.replaceChildren();

    // Header
    const top = document.createElement('header');
    top.className = 'sheet-top';

    const heading = document.createElement('div');
    heading.className = 'sheet-heading';

    const badgeRow = document.createElement('div');
    badgeRow.className = 'sheet-badge-row';

    const dayBadge = document.createElement('span');
    dayBadge.className = 'sheet-day-badge';
    dayBadge.textContent = key;

    const kicker = document.createElement('span');
    kicker.className = 'sheet-kicker';
    kicker.textContent = `PUERTA ${day}`;

    badgeRow.append(dayBadge, kicker);

    const dateTitle = document.createElement('h2');
    dateTitle.id = 'gift-dialog-date';
    dateTitle.className = 'sheet-date';
    dateTitle.textContent = info.formattedDate;

    heading.append(badgeRow, dateTitle);

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'sheet-close';
    closeBtn.setAttribute('aria-label', 'Cerrar');
    closeBtn.textContent = '×';
    closeBtn.addEventListener('click', closeGiftDialog);

    top.append(heading, closeBtn);
    sheetEl.appendChild(top);

    // Content checks
    const hasText = typeof door.text === 'string' && door.text.trim().length > 0;
    const photos = Array.isArray(door.photos) ? door.photos : [];
    const hasPhotos = photos.length > 0;
    const hasAudio = Boolean(door.audio);
    const hasVideo = Boolean(door.video);
    const safeLink = sanitizeExternalUrl(door.link);
    const hasVale = typeof door.vale === 'string' && door.vale.trim().length > 0;
    const isEmpty = !hasText && !hasPhotos && !hasAudio && !hasVideo && !safeLink && !hasVale;

    // Photo Carousel (4:5)
    if (hasPhotos) {
      const carousel = document.createElement('div');
      carousel.className = 'carousel';

      const viewport = document.createElement('div');
      viewport.className = 'carousel-viewport';

      const imgEl = document.createElement('img');
      imgEl.className = 'carousel-img';
      imgEl.alt = `Foto del día ${day}`;
      imgEl.draggable = false;

      const fallbackEl = document.createElement('p');
      fallbackEl.className = 'carousel-fallback';
      fallbackEl.textContent = 'No se pudo cargar la foto';
      fallbackEl.hidden = true;

      viewport.append(imgEl, fallbackEl);
      carousel.appendChild(viewport);

      const resolvedUrls = new Array(photos.length).fill(null);
      const failedSlides = new Array(photos.length).fill(false);
      let activeIndex = 0;
      let counterEl = null;

      const dotButtons = [];
      const syncSlideView = () => {
        if (failedSlides[activeIndex]) {
          imgEl.removeAttribute('src');
          imgEl.hidden = true;
          fallbackEl.hidden = false;
        } else {
          const src = resolvedUrls[activeIndex];
          if (src && isSafeMediaSrc(src)) {
            fallbackEl.hidden = true;
            imgEl.hidden = false;
            if (imgEl.getAttribute('src') !== src) {
              imgEl.src = src;
            }
          } else {
            imgEl.removeAttribute('src');
            imgEl.hidden = false;
            fallbackEl.hidden = true;
          }
        }
        dotButtons.forEach((dot, idx) => {
          dot.setAttribute('aria-current', idx === activeIndex ? 'true' : 'false');
        });
        if (counterEl) {
          counterEl.textContent = `${activeIndex + 1} / ${photos.length}`;
        }
      };

      const setSlide = (nextIdx) => {
        activeIndex = (nextIdx + photos.length) % photos.length;
        syncSlideView();
      };

      imgEl.addEventListener('error', () => {
        if (!imgEl.hasAttribute('src')) return;
        failedSlides[activeIndex] = true;
        syncSlideView();
      });

      if (photos.length > 1) {
        const prevBtn = document.createElement('button');
        prevBtn.type = 'button';
        prevBtn.className = 'carousel-nav carousel-nav--prev';
        prevBtn.setAttribute('aria-label', 'Foto anterior');
        prevBtn.textContent = '‹';
        prevBtn.addEventListener('click', () => setSlide(activeIndex - 1));

        const nextBtn = document.createElement('button');
        nextBtn.type = 'button';
        nextBtn.className = 'carousel-nav carousel-nav--next';
        nextBtn.setAttribute('aria-label', 'Foto siguiente');
        nextBtn.textContent = '›';
        nextBtn.addEventListener('click', () => setSlide(activeIndex + 1));

        counterEl = document.createElement('span');
        counterEl.className = 'carousel-counter';
        counterEl.setAttribute('aria-live', 'polite');
        counterEl.textContent = `1 / ${photos.length}`;

        viewport.append(prevBtn, nextBtn, counterEl);

        let pointerSwipeStart = null;
        let touchSwipeStart = null;
        let lastSwipeTime = 0;

        viewport.addEventListener('pointerdown', (ev) => {
          if (ev.target.closest?.('.carousel-nav')) return;
          if (ev.isPrimary === false) return;
          if (ev.pointerType === 'mouse' && ev.button !== 0) return;
          pointerSwipeStart = { x: ev.clientX, y: ev.clientY, id: ev.pointerId };
        });

        viewport.addEventListener('pointerup', (ev) => {
          if (!pointerSwipeStart || ev.pointerId !== pointerSwipeStart.id) return;
          const dx = ev.clientX - pointerSwipeStart.x;
          const dy = ev.clientY - pointerSwipeStart.y;
          pointerSwipeStart = null;
          if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
            lastSwipeTime = Date.now();
            setSlide(dx < 0 ? activeIndex + 1 : activeIndex - 1);
          }
        });

        viewport.addEventListener('pointercancel', () => {
          pointerSwipeStart = null;
        });

        viewport.addEventListener(
          'touchstart',
          (ev) => {
            if (ev.target.closest?.('.carousel-nav')) return;
            if (ev.touches.length !== 1) return;
            touchSwipeStart = { x: ev.touches[0].clientX, y: ev.touches[0].clientY };
          },
          { passive: true }
        );

        viewport.addEventListener(
          'touchend',
          (ev) => {
            if (!touchSwipeStart || ev.changedTouches.length !== 1) return;
            const dx = ev.changedTouches[0].clientX - touchSwipeStart.x;
            const dy = ev.changedTouches[0].clientY - touchSwipeStart.y;
            touchSwipeStart = null;
            if (Date.now() - lastSwipeTime < 80) return;
            if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
              lastSwipeTime = Date.now();
              setSlide(dx < 0 ? activeIndex + 1 : activeIndex - 1);
            }
          },
          { passive: true }
        );

        activeCarouselKeyHandler = (ev) => {
          ev.preventDefault();
          setSlide(ev.key === 'ArrowLeft' ? activeIndex - 1 : activeIndex + 1);
        };

        const dotsWrap = document.createElement('div');
        dotsWrap.className = 'carousel-dots';
        photos.forEach((_, idx) => {
          const dot = document.createElement('button');
          dot.type = 'button';
          dot.className = 'carousel-dot';
          dot.setAttribute('aria-label', `Foto ${idx + 1} de ${photos.length}`);
          dot.setAttribute('aria-current', idx === 0 ? 'true' : 'false');
          dot.addEventListener('click', () => setSlide(idx));
          dotButtons.push(dot);
          dotsWrap.appendChild(dot);
        });
        carousel.appendChild(dotsWrap);
      }

      photos.forEach((photoRef, idx) => {
        resolveMediaSrc(photoRef)
          .then((src) => {
            if (renderToken !== modalRenderToken) return;
            if (!src || !isSafeMediaSrc(src)) {
              failedSlides[idx] = true;
            } else {
              resolvedUrls[idx] = src;
            }
            if (idx === activeIndex) {
              syncSlideView();
            }
          })
          .catch(() => {
            if (renderToken !== modalRenderToken) return;
            failedSlides[idx] = true;
            if (idx === activeIndex) {
              syncSlideView();
            }
          });
      });

      sheetEl.appendChild(carousel);
    }

    // Letter Text (or empty-door fallback)
    if (hasText || isEmpty) {
      const letter = document.createElement('p');
      letter.className = 'sheet-letter';
      letter.textContent = hasText ? door.text : 'un abrazo enorme de mi parte';
      sheetEl.appendChild(letter);
    }

    // Audio
    if (hasAudio) {
      const audioBox = document.createElement('div');
      audioBox.className = 'sheet-media-box sheet-audio-box';

      const audioLabel = document.createElement('p');
      audioLabel.className = 'sheet-media-label';
      audioLabel.textContent = 'Nota de voz';

      const audioEl = document.createElement('audio');
      audioEl.className = 'sheet-audio';
      audioEl.controls = true;
      audioEl.preload = 'metadata';

      audioBox.append(audioLabel, audioEl);
      sheetEl.appendChild(audioBox);

      resolveMediaSrc(door.audio).then((src) => {
        if (renderToken !== modalRenderToken || !isSafeMediaSrc(src)) return;
        audioEl.src = src;
      }).catch(() => {});
    }

    // Video
    if (hasVideo) {
      const videoBox = document.createElement('div');
      videoBox.className = 'sheet-media-box sheet-video-box';

      const videoLabel = document.createElement('p');
      videoLabel.className = 'sheet-media-label';
      videoLabel.textContent = 'Vídeo';

      const videoEl = document.createElement('video');
      videoEl.className = 'sheet-video';
      videoEl.controls = true;
      videoEl.playsInline = true;
      videoEl.preload = 'metadata';

      videoBox.append(videoLabel, videoEl);
      sheetEl.appendChild(videoBox);

      resolveMediaSrc(door.video).then((src) => {
        if (renderToken !== modalRenderToken || !isSafeMediaSrc(src)) return;
        videoEl.src = src;
      }).catch(() => {});
    }

    // Vale / Coupon
    if (hasVale) {
      const ticket = document.createElement('div');
      ticket.className = 'vale-ticket';

      const ticketKicker = document.createElement('p');
      ticketKicker.className = 'vale-kicker';
      ticketKicker.textContent = 'VALE POR';

      const ticketText = document.createElement('p');
      ticketText.className = 'vale-text';
      ticketText.textContent = door.vale.trim();

      ticket.append(ticketKicker, ticketText);
      sheetEl.appendChild(ticket);
    }

    // External Link
    if (safeLink) {
      const linkWrap = document.createElement('div');
      linkWrap.className = 'sheet-link-wrap';

      const linkEl = document.createElement('a');
      linkEl.className = 'sheet-link-btn';
      linkEl.href = safeLink;
      linkEl.target = '_blank';
      linkEl.rel = 'noopener noreferrer';
      linkEl.textContent = `${getLinkButtonLabel(safeLink)} ↗`;

      linkWrap.appendChild(linkEl);
      sheetEl.appendChild(linkWrap);
    }

    // Signature
    const sig = document.createElement('p');
    sig.className = 'sheet-signature';
    sig.textContent = `Con cariño, ${fromName}`;
    sheetEl.appendChild(sig);

    sheetEl.scrollTop = 0;
    if (!giftDialog.open) {
      giftDialog.showModal();
    }
  }

  function openLockedModal(info) {
    lockedDateEl.textContent = `Se abre el ${info.formattedDate}`;
    lockedRemainingEl.textContent = `Faltan ${info.daysRemaining} días. Merecerá la pena esperar.`;
    if (!lockedDialog.open) {
      lockedDialog.showModal();
    }
  }

  function handleDoorActivation(day) {
    const btn = doorButtons.get(day);
    if (!btn) return;
    const info = getSafeDoorInfo(startDate, day, isPreview);
    doorInfos.set(day, info);

    if (!info.unlocked) {
      try {
        navigator.vibrate?.(30);
      } catch {
        // Ignore vibrate error
      }
      btn.classList.remove('nudge');
      void btn.offsetWidth;
      btn.classList.add('nudge');
      const clearNudge = () => btn.classList.remove('nudge');
      btn.addEventListener('animationend', clearNudge, { once: true });
      setTimeout(clearNudge, 350);

      openLockedModal(info);
      return;
    }

    if (btn.classList.contains('swing')) {
      return;
    }

    if (openedSet.has(day)) {
      openGiftModal(day);
      return;
    }

    btn.classList.remove('ready', 'is-today');
    const hoyBadge = btn.querySelector('.door-hoy');
    if (hoyBadge) hoyBadge.remove();

    btn.classList.add('swing');
    openedSet.add(day);
    if (!isPreview) {
      markDoorOpened(calendarId, day);
    }

    if (day === 24 || day === totalDays) {
      launchConfetti(90);
    }

    const swingMs = prefersReducedMotion() ? 100 : 650;
    setTimeout(() => {
      btn.classList.remove('swing');
      btn.classList.add('opened');
      openGiftModal(day);
    }, swingMs);
  }

  boardMosaic.addEventListener('click', (ev) => {
    const btn = ev.target.closest('.door[data-day]');
    if (!btn) return;
    const day = Number.parseInt(btn.dataset.day || '', 10);
    if (!Number.isInteger(day) || day < 1 || day > totalDays) return;
    handleDoorActivation(day);
  });

  // Welcome CTA handler
  let isOpeningWelcome = false;
  openGiftBtn.addEventListener('click', () => {
    if (isOpeningWelcome) return;
    isOpeningWelcome = true;
    openGiftBtn.disabled = true;

    try {
      navigator.vibrate?.(40);
    } catch {
      // Ignore vibrate error
    }

    welcomeEl.classList.add('is-opening');
    const totalMs = prefersReducedMotion() ? 220 : 1500;
    const leaveAtMs = Math.max(0, totalMs - 260);

    setTimeout(() => {
      welcomeEl.classList.add('is-leaving');
    }, leaveAtMs);

    setTimeout(() => {
      welcomeEl.hidden = true;
      boardViewEl.hidden = false;
      boardTitle.focus?.({ preventScroll: true });
    }, totalMs);
  });

  rootEl.append(welcomeEl, boardViewEl, lockedDialog, giftDialog);

  if (initialDoor !== null) {
    const targetBtn = doorButtons.get(initialDoor);
    if (targetBtn) {
      targetBtn.scrollIntoView?.({ block: 'center' });
      targetBtn.focus?.({ preventScroll: true });
      handleDoorActivation(initialDoor);
    }
  }
}
