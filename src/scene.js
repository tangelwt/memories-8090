export function sceneMarkup(completed) {
  const lanterns = Math.min(9, 1 + completed);
  const stallFood = completed >= 2;
  const stallFlower = completed >= 4;
  const tea = completed >= 6;
  const festival = completed >= 8;
  const finale = completed >= 11;
  const lit = completed >= 1;

  const lights = Array.from({ length: lanterns }, (_, i) => {
    const x = 16 + i * 20;
    const y = 28 + (i % 2) * 7;
    const fill = i % 3 === 0 ? "#ff3d6e" : i % 3 === 1 ? "#ff9f1c" : "#ff5d8f";
    return `<g class="lantern-glow" style="animation-delay:${i * 0.14}s">
      <line x1="${x}" y1="10" x2="${x}" y2="${y}" stroke="#ffd166" stroke-width="1.1"/>
      <ellipse cx="${x}" cy="${y + 11}" rx="7.5" ry="9.5" fill="${fill}"/>
      <ellipse cx="${x}" cy="${y + 11}" rx="3.6" ry="5.4" fill="#ffe08a"/>
      <rect x="${x - 3}" y="${y + 1}" width="6" height="2.4" rx="0.6" fill="#ffd166"/>
      <path d="M${x} ${y + 20} v4" stroke="#ffd166" stroke-width="1.2"/>
    </g>`;
  }).join("");

  return `
    <svg class="scene-svg" viewBox="0 0 200 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="${finale ? "#4a1d86" : "#1a0633"}"/>
          <stop offset="0.55" stop-color="${lit ? "#8a2458" : "#3a1458"}"/>
          <stop offset="1" stop-color="${lit ? "#c44a4a" : "#2a1048"}"/>
        </linearGradient>
        <linearGradient id="ground" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="${lit ? "#8a3a42" : "#4a2430"}"/>
          <stop offset="1" stop-color="#2a1220"/>
        </linearGradient>
        <radialGradient id="lampGlow" cx="50%" cy="40%" r="60%">
          <stop offset="0" stop-color="#ffe08a" stop-opacity="${lit ? 0.45 : 0.08}"/>
          <stop offset="1" stop-color="#ffe08a" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="200" height="120" fill="url(#sky)"/>
      <circle cx="168" cy="28" r="10" fill="${lit ? "#ffe08a" : "#c9b48a"}"/>
      <circle cx="168" cy="28" r="16" fill="url(#lampGlow)"/>
      <g opacity="${0.35 + Math.min(completed, 8) * 0.07}">
        <circle cx="24" cy="14" r="1.1" fill="#fff"/>
        <circle cx="58" cy="9" r="0.9" fill="#fff"/>
        <circle cx="96" cy="16" r="1.2" fill="#fff"/>
        <circle cx="132" cy="11" r="0.8" fill="#fff"/>
        <circle cx="150" cy="18" r="1" fill="#fff"/>
      </g>
      <rect x="0" y="86" width="200" height="34" fill="url(#ground)"/>
      <path d="M0 86h200" stroke="#ffd166" stroke-width="${festival ? 2.2 : 0.8}" opacity="0.55"/>
      <ellipse cx="100" cy="96" rx="70" ry="8" fill="#ffd166" opacity="${lit ? 0.12 + completed * 0.02 : 0.03}"/>

      <rect x="4" y="46" width="42" height="42" rx="2" fill="#4a1848"/>
      <path d="M2 46h46l-4-10H6z" fill="#6b2458"/>
      <rect x="12" y="56" width="10" height="14" rx="1" fill="${lit ? "#ffd166" : "#2a1028"}"/>
      <rect x="28" y="56" width="10" height="14" rx="1" fill="${completed >= 3 ? "#ff9f1c" : "#2a1028"}"/>
      <rect x="16" y="74" width="16" height="14" fill="#2a1020"/>

      <rect x="154" y="42" width="42" height="46" rx="2" fill="#2c1848"/>
      <path d="M152 42h46l-4-10h-38z" fill="#3d2468"/>
      <rect x="162" y="52" width="12" height="16" rx="1" fill="${tea ? "#7af0ff" : "#1a0c28"}"/>
      <rect x="178" y="52" width="10" height="16" rx="1" fill="${tea ? "#ffe08a" : "#1a0c28"}"/>
      ${tea ? `<text x="175" y="80" text-anchor="middle" font-size="7" fill="#ffe08a">茶</text>` : ""}

      ${
        stallFood
          ? `<g>
        <rect x="50" y="62" width="44" height="26" rx="2" fill="#c0392b"/>
        <path d="M46 62h52l-6-12H52z" fill="#ff9f1c"/>
        <path d="M52 50h8v12h-8zM64 50h8v12h-8zM76 50h8v12h-8z" fill="#ffe08a" opacity="0.85"/>
        <rect x="58" y="70" width="12" height="10" rx="1" fill="#ffe08a"/>
        <ellipse cx="80" cy="74" rx="7" ry="4" fill="#fff4dc"/>
      </g>`
          : `<rect x="56" y="70" width="32" height="18" rx="2" fill="#2a1420" opacity="0.75"/>`
      }
      ${
        stallFlower
          ? `<g>
        <rect x="104" y="64" width="42" height="24" rx="2" fill="#1f8a62"/>
        <path d="M100 64h50l-6-11h-38z" fill="#2ee6a6"/>
        <circle cx="114" cy="58" r="3.4" fill="#ff7eb6"/>
        <circle cx="124" cy="56" r="3.4" fill="#ffe08a"/>
        <circle cx="134" cy="58" r="3.4" fill="#7dffb3"/>
        <rect x="112" y="72" width="26" height="10" rx="1" fill="#146648"/>
      </g>`
          : `<rect x="110" y="72" width="28" height="16" rx="2" fill="#241428" opacity="0.75"/>`
      }
      ${lights}
      ${
        festival
          ? `<g>
        <circle cx="36" cy="24" r="2.2" fill="#ff4d6d"/>
        <circle cx="88" cy="20" r="2.2" fill="#2ee6a6"/>
        <circle cx="128" cy="26" r="2.2" fill="#ffd166"/>
        <circle cx="148" cy="22" r="1.8" fill="#7af0ff"/>
      </g>`
          : ""
      }
      ${
        finale
          ? `<g>
        <path d="M18 18l3.2 6.4 6.6-1.6-4.8 4.8 1.6 6.6-6.6-3.2-6.6 3.2 1.6-6.6-4.8-4.8 6.6 1.6z" fill="#ffd166"/>
        <path d="M176 30l2.6 5.2 5.4-1.2-3.8 3.8 1.2 5.4-5.4-2.6-5.4 2.6 1.2-5.4-3.8-3.8 5.4 1.2z" fill="#ff7eb6"/>
      </g>`
          : ""
      }
    </svg>
  `;
}
