const CONFETTI_COLORS = [
  '#e6c27a',
  '#f4dc9a',
  '#c8102e',
  '#fff8ee',
  '#1f5a43',
  '#f5d5d6',
];

function parseConfettiArgs(arg) {
  if (typeof arg === 'number') {
    return {
      count: Number.isInteger(arg) && arg > 0 ? arg : 90,
      container: document.body,
    };
  }
  if (arg && typeof arg === 'object') {
    const count = Number.isInteger(arg.count) && arg.count > 0 ? arg.count : 90;
    const container = arg.container instanceof Element ? arg.container : document.body;
    return { count, container };
  }
  return { count: 90, container: document.body };
}

export function launchConfetti(arg = 90) {
  const { count, container } = parseConfettiArgs(arg);
  if (!container) return null;

  const layer = document.createElement('div');
  layer.className = 'confetti-layer';
  layer.dataset.confettiCount = String(count);
  layer.setAttribute('aria-hidden', 'true');
  layer.style.position = 'fixed';
  layer.style.inset = '0';
  layer.style.pointerEvents = 'none';
  layer.style.overflow = 'hidden';
  layer.style.zIndex = '9999';

  const reducedMotion = Boolean(
    typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  const animations = [];
  const fragment = document.createDocumentFragment();

  for (let i = 0; i < count; i += 1) {
    const piece = document.createElement('span');
    piece.className = 'confetti-piece';

    const color = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
    const width = 7 + (i % 4) * 2;
    const height = i % 3 === 0 ? width : 10 + (i % 5) * 2;
    const startX = ((i * 37) % 100) + Math.random() * 2 - 1;

    piece.style.position = 'absolute';
    piece.style.left = `${Math.max(1, Math.min(99, startX))}%`;
    piece.style.top = reducedMotion ? `${8 + ((i * 19) % 82)}%` : '-24px';
    piece.style.width = `${width}px`;
    piece.style.height = `${height}px`;
    piece.style.backgroundColor = color;
    piece.style.borderRadius = i % 4 === 0 ? '999px' : '2px';
    piece.style.willChange = 'transform, opacity';

    fragment.appendChild(piece);

    if (typeof piece.animate === 'function') {
      if (reducedMotion) {
        const anim = piece.animate(
          [
            { opacity: 0, transform: 'scale(0.6)' },
            { opacity: 0.95, transform: 'scale(1)' },
            { opacity: 0, transform: 'scale(0.8)' },
          ],
          {
            duration: 1200,
            delay: (i % 6) * 60,
            easing: 'ease-out',
            fill: 'forwards',
          }
        );
        animations.push(anim.finished.catch(() => {}));
      } else {
        const driftX = (Math.random() - 0.5) * 220;
        const fallY = Math.max(window.innerHeight || 900, 720) + 120;
        const spinDeg = (i % 2 === 0 ? 1 : -1) * (360 + Math.random() * 540);
        const duration = 2200 + Math.random() * 1000;
        const delay = (i % 15) * 32;

        const anim = piece.animate(
          [
            {
              transform: 'translate3d(0, 0, 0) rotate(0deg)',
              opacity: 1,
            },
            {
              transform: `translate3d(${driftX * 0.5}px, ${fallY * 0.5}px, 0) rotate(${spinDeg * 0.5}deg)`,
              opacity: 1,
              offset: 0.55,
            },
            {
              transform: `translate3d(${driftX}px, ${fallY}px, 0) rotate(${spinDeg}deg)`,
              opacity: 0,
            },
          ],
          {
            duration,
            delay,
            easing: 'cubic-bezier(0.22, 0.72, 0.32, 1)',
            fill: 'forwards',
          }
        );
        animations.push(anim.finished.catch(() => {}));
      }
    }
  }

  layer.appendChild(fragment);
  container.appendChild(layer);

  let timerId = null;
  const cleanup = () => {
    if (timerId !== null) {
      clearTimeout(timerId);
      timerId = null;
    }
    if (layer.isConnected) {
      layer.remove();
    }
  };

  if (animations.length > 0) {
    Promise.all(animations).then(cleanup);
  }
  timerId = setTimeout(cleanup, reducedMotion ? 1800 : 3900);

  return layer;
}
