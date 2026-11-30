function normalizeWrapperType(type) {
  if (type === 'sobre' || type === 'caja' || type === 'puerta') {
    return type;
  }
  return 'sobre';
}

function buildSparklesGroup() {
  return `
    <g class="wrapper-sparkles">
      <path d="M56 54 L60 44 L64 54 L74 58 L64 62 L60 72 L56 62 L46 58 Z" fill="#f4dc9a" />
      <path d="M184 48 L187 40 L190 48 L198 51 L190 54 L187 62 L184 54 L176 51 Z" fill="#f4dc9a" />
      <circle cx="88" cy="34" r="3.5" fill="#fff8ee" />
      <circle cx="156" cy="30" r="3" fill="#e6c27a" />
      <circle cx="198" cy="86" r="2.8" fill="#fff8ee" />
      <circle cx="42" cy="84" r="2.8" fill="#e6c27a" />
    </g>
  `;
}

function renderSobreSvg(uid, isOpen) {
  const openCls = isOpen ? ' is-opening' : '';
  return `
    <svg class="wrapper-svg wrapper-svg--sobre${openCls}" data-wrapper="sobre" viewBox="0 0 240 220" width="240" height="220" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="${uid}-env-back" x1="30" y1="68" x2="210" y2="188" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#9e0f26" />
          <stop offset="100%" stop-color="#6b0a19" />
        </linearGradient>
        <linearGradient id="${uid}-env-front" x1="30" y1="100" x2="210" y2="188" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#c8102e" />
          <stop offset="100%" stop-color="#8b0c21" />
        </linearGradient>
        <linearGradient id="${uid}-env-flap" x1="120" y1="68" x2="120" y2="136" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#d61b39" />
          <stop offset="100%" stop-color="#a80e27" />
        </linearGradient>
        <linearGradient id="${uid}-gold" x1="95" y1="112" x2="145" y2="152" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#f4dc9a" />
          <stop offset="55%" stop-color="#e6c27a" />
          <stop offset="100%" stop-color="#b8873a" />
        </linearGradient>
      </defs>

      <ellipse cx="120" cy="196" rx="76" ry="10" fill="#000000" opacity="0.24" />
      ${buildSparklesGroup()}

      <rect x="30" y="68" width="180" height="118" rx="14" fill="url(#${uid}-env-back)" stroke="#e6c27a" stroke-opacity="0.35" stroke-width="1.5" />

      <g class="sobre-letter">
        <rect x="46" y="74" width="148" height="96" rx="10" fill="#fffaf3" stroke="#e6c27a" stroke-width="1.5" />
        <rect x="64" y="90" width="52" height="6" rx="3" fill="#e6c27a" opacity="0.85" />
        <rect x="64" y="106" width="112" height="5" rx="2.5" fill="#d9c6b4" />
        <rect x="64" y="118" width="96" height="5" rx="2.5" fill="#d9c6b4" />
        <rect x="64" y="130" width="76" height="5" rx="2.5" fill="#e6d7c8" />
        <path d="M160 92 C160 88 166 88 166 92 C166 95 160 99 160 99 C160 99 154 95 154 92 C154 88 160 88 160 92 Z" fill="#c8102e" opacity="0.82" />
      </g>

      <path d="M30 82 L120 138 L210 82 L210 172 C210 179.7 203.7 186 196 186 L44 186 C36.3 186 30 179.7 30 172 Z" fill="url(#${uid}-env-front)" />
      <path d="M32 182 L94 128 M208 182 L146 128" stroke="#f4dc9a" stroke-opacity="0.28" stroke-width="1.5" stroke-linecap="round" />

      <g class="sobre-flap">
        <path d="M30 80 C30 73.4 35.4 68 42 68 L198 68 C204.6 68 210 73.4 210 80 L120 136 Z" fill="url(#${uid}-env-flap)" stroke="#f4dc9a" stroke-opacity="0.4" stroke-width="1.2" />
      </g>

      <g class="sobre-seal">
        <circle cx="120" cy="130" r="19" fill="url(#${uid}-gold)" stroke="#fff8ee" stroke-opacity="0.55" stroke-width="1.5" />
        <circle cx="120" cy="130" r="13.5" fill="none" stroke="#8a5a18" stroke-opacity="0.45" stroke-width="1.2" />
        <path d="M120 124 C121.6 121 126.5 121.5 126.5 125.5 C126.5 129.8 120 134.5 120 134.5 C120 134.5 113.5 129.8 113.5 125.5 C113.5 121.5 118.4 121 120 124 Z" fill="#8a5a18" opacity="0.78" />
      </g>
    </svg>
  `.trim();
}

function renderCajaSvg(uid, isOpen) {
  const openCls = isOpen ? ' is-opening' : '';
  return `
    <svg class="wrapper-svg wrapper-svg--caja${openCls}" data-wrapper="caja" viewBox="0 0 240 220" width="240" height="220" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="${uid}-box-body" x1="44" y1="88" x2="196" y2="192" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#c8102e" />
          <stop offset="100%" stop-color="#861024" />
        </linearGradient>
        <linearGradient id="${uid}-box-lid" x1="36" y1="64" x2="204" y2="96" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#d61b39" />
          <stop offset="100%" stop-color="#9e0f26" />
        </linearGradient>
        <linearGradient id="${uid}-ribbon" x1="108" y1="38" x2="132" y2="192" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#f4dc9a" />
          <stop offset="50%" stop-color="#e6c27a" />
          <stop offset="100%" stop-color="#b8873a" />
        </linearGradient>
        <radialGradient id="${uid}-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#fff8ee" stop-opacity="0.95" />
          <stop offset="60%" stop-color="#f4dc9a" stop-opacity="0.55" />
          <stop offset="100%" stop-color="#f4dc9a" stop-opacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx="120" cy="196" rx="72" ry="10" fill="#000000" opacity="0.25" />
      ${buildSparklesGroup()}

      <ellipse class="caja-glow" cx="120" cy="86" rx="64" ry="26" fill="url(#${uid}-glow)" />

      <rect x="44" y="88" width="152" height="104" rx="10" fill="url(#${uid}-box-body)" stroke="#e6c27a" stroke-opacity="0.3" stroke-width="1.5" />
      <rect x="44" y="88" width="152" height="10" fill="#000000" opacity="0.18" />
      <rect x="108" y="88" width="24" height="104" fill="url(#${uid}-ribbon)" />

      <g class="caja-lid">
        <rect x="36" y="64" width="168" height="30" rx="8" fill="url(#${uid}-box-lid)" stroke="#f4dc9a" stroke-opacity="0.4" stroke-width="1.4" />
        <rect x="108" y="64" width="24" height="30" fill="url(#${uid}-ribbon)" />
        <path d="M120 62 C106 42 78 40 78 56 C78 66 102 66 120 63 Z" fill="url(#${uid}-ribbon)" stroke="#8a5a18" stroke-opacity="0.25" stroke-width="1" />
        <path d="M120 62 C134 42 162 40 162 56 C162 66 138 66 120 63 Z" fill="url(#${uid}-ribbon)" stroke="#8a5a18" stroke-opacity="0.25" stroke-width="1" />
        <circle cx="120" cy="61" r="8" fill="#f4dc9a" stroke="#b8873a" stroke-width="1.4" />
      </g>
    </svg>
  `.trim();
}

function renderPuertaSvg(uid, isOpen) {
  const openCls = isOpen ? ' is-opening' : '';
  return `
    <svg class="wrapper-svg wrapper-svg--puerta${openCls}" data-wrapper="puerta" viewBox="0 0 240 220" width="240" height="220" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="${uid}-frame" x1="56" y1="28" x2="184" y2="196" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#861024" />
          <stop offset="100%" stop-color="#4a0a15" />
        </linearGradient>
        <linearGradient id="${uid}-door-leaf" x1="68" y1="38" x2="172" y2="188" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#c8102e" />
          <stop offset="100%" stop-color="#8b0c21" />
        </linearGradient>
        <radialGradient id="${uid}-interior" cx="50%" cy="45%" r="60%">
          <stop offset="0%" stop-color="#fffaf3" />
          <stop offset="55%" stop-color="#f4dc9a" />
          <stop offset="100%" stop-color="#d8a948" />
        </radialGradient>
      </defs>

      <ellipse cx="120" cy="198" rx="68" ry="9" fill="#000000" opacity="0.26" />
      ${buildSparklesGroup()}

      <path d="M56 190 L56 90 C56 54.7 84.7 26 120 26 C155.3 26 184 54.7 184 90 L184 190 Z" fill="url(#${uid}-frame)" stroke="#e6c27a" stroke-width="2.2" />
      <rect x="46" y="186" width="148" height="10" rx="5" fill="#6b0a19" stroke="#e6c27a" stroke-opacity="0.55" stroke-width="1.2" />

      <g class="puerta-glow">
        <path d="M68 186 L68 92 C68 63.3 91.3 40 120 40 C148.7 40 172 63.3 172 92 L172 186 Z" fill="url(#${uid}-interior)" />
      </g>

      <g class="puerta-leaf">
        <path d="M68 186 L68 92 C68 63.3 91.3 40 120 40 C148.7 40 172 63.3 172 92 L172 186 Z" fill="url(#${uid}-door-leaf)" stroke="#f4dc9a" stroke-opacity="0.45" stroke-width="1.4" />
        <path d="M84 120 L84 94 C84 74.1 100.1 58 120 58 C139.9 58 156 74.1 156 94 L156 120 Z" fill="#9e0f26" stroke="#e6c27a" stroke-opacity="0.32" stroke-width="1.2" />
        <rect x="84" y="132" width="72" height="40" rx="6" fill="#9e0f26" stroke="#e6c27a" stroke-opacity="0.32" stroke-width="1.2" />
        <circle cx="120" cy="92" r="18" fill="none" stroke="#1f5a43" stroke-width="6.5" />
        <circle cx="120" cy="92" r="18" fill="none" stroke="#2d7a5b" stroke-width="2.5" stroke-dasharray="4 5" />
        <circle cx="110" cy="80" r="2.2" fill="#e6c27a" />
        <circle cx="131" cy="83" r="2.2" fill="#fff8ee" />
        <circle cx="122" cy="109" r="2.4" fill="#c8102e" />
        <path d="M114 73 L120 77 L126 73" stroke="#e6c27a" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
        <circle cx="156" cy="126" r="5" fill="#f4dc9a" stroke="#8a5a18" stroke-width="1.2" />
      </g>
    </svg>
  `.trim();
}

export function renderWrapperSvg(type, options = {}) {
  const safeType = normalizeWrapperType(type);
  const nextId = (globalThis.__adventWrapperUid = (Number(globalThis.__adventWrapperUid) || 0) + 1);
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  const uid = `wrap-${nextId}-${rand}`;
  const isOpen = options?.open === true;

  if (safeType === 'caja') {
    return renderCajaSvg(uid, isOpen);
  }
  if (safeType === 'puerta') {
    return renderPuertaSvg(uid, isOpen);
  }
  return renderSobreSvg(uid, isOpen);
}
