const G = {
  bamboo: `<path d="M18 8c2 10 2 22 0 32" stroke="#d8ff8a" stroke-width="3" fill="none"/><path d="M30 6c-1 12-1 24 1 34" stroke="#b6f25c" stroke-width="3" fill="none"/><ellipse cx="24" cy="14" rx="10" ry="3" fill="#7dffb3"/>`,
  frame: `<rect x="14" y="12" width="20" height="26" rx="3" fill="none" stroke="#ffe08a" stroke-width="3"/><path d="M14 20h20M14 30h20M24 12v26" stroke="#ffd166" stroke-width="2"/>`,
  plain: `<ellipse cx="24" cy="24" rx="12" ry="14" fill="#fff4d6"/><rect x="20" y="8" width="8" height="5" rx="1" fill="#ffd166"/><path d="M24 38v6" stroke="#ffd166" stroke-width="2"/>`,
  red: `<ellipse cx="24" cy="24" rx="13" ry="15" fill="#ff3d6e"/><ellipse cx="24" cy="24" rx="8" ry="10" fill="#ff7a9a"/><rect x="20" y="7" width="8" height="5" rx="1" fill="#ffd166"/><path d="M24 39v6" stroke="#ffd166" stroke-width="2"/>`,
  paint: `<ellipse cx="24" cy="24" rx="13" ry="15" fill="#ff5d8f"/><circle cx="20" cy="22" r="3" fill="#ffe08a"/><circle cx="28" cy="26" r="2.5" fill="#7af0ff"/><rect x="20" y="7" width="8" height="5" rx="1" fill="#ffd166"/>`,
  palace: `<path d="M12 18h24l-3 18H15z" fill="#ff4d6d"/><path d="M10 18l14-8 14 8" fill="#ffd166"/><path d="M18 36v6M24 36v7M30 36v6" stroke="#ffe08a" stroke-width="2"/>`,
  king: `<ellipse cx="24" cy="26" rx="14" ry="13" fill="#ff2d6f"/><path d="M12 18l6-8 6 6 6-6 6 8" fill="#ffd166"/><circle cx="24" cy="26" r="4" fill="#fff4d6"/>`,
  flour: `<ellipse cx="24" cy="28" rx="14" ry="8" fill="#fff1c9"/><path d="M12 26c2-10 22-10 24 0" fill="#ffe8a3"/>`,
  dough: `<ellipse cx="24" cy="26" rx="13" ry="11" fill="#f3d19a"/><ellipse cx="20" cy="23" rx="4" ry="3" fill="#ffe6bf"/>`,
  raw: `<ellipse cx="24" cy="28" rx="12" ry="8" fill="#f6e2b8"/><path d="M16 26c2-8 14-8 16 0" fill="#fff6dc"/>`,
  bao: `<ellipse cx="24" cy="28" rx="13" ry="10" fill="#fff4dc"/><path d="M16 24c3-8 13-8 16 0" fill="#fff"/><path d="M24 16v6" stroke="#e8c98a" stroke-width="2"/>`,
  crab: `<ellipse cx="24" cy="28" rx="13" ry="10" fill="#ffb347"/><circle cx="24" cy="24" r="4" fill="#ff6b35"/>`,
  box: `<rect x="12" y="16" width="24" height="18" rx="3" fill="#c0392b"/><rect x="12" y="16" width="24" height="6" fill="#ffd166"/><circle cx="24" cy="27" r="3" fill="#ffe08a"/>`,
  feast: `<ellipse cx="24" cy="30" rx="16" ry="8" fill="#ffd166"/><circle cx="16" cy="24" r="5" fill="#ff6b6b"/><circle cx="24" cy="20" r="5" fill="#7dffb3"/><circle cx="32" cy="24" r="5" fill="#ff9f1c"/>`,
  seed: `<ellipse cx="24" cy="26" rx="6" ry="9" fill="#8a5a2b" transform="rotate(-20 24 26)"/><ellipse cx="22" cy="22" rx="2" ry="3" fill="#c48a4a"/>`,
  sprout: `<path d="M24 36V20" stroke="#2ecc71" stroke-width="3"/><path d="M24 22c-8-2-10-10-4-12 2 6 4 8 4 12z" fill="#7dffb3"/><path d="M24 24c8-2 10-10 4-12-2 6-4 8-4 12z" fill="#2ee6a6"/>`,
  bud: `<path d="M24 36V22" stroke="#27ae60" stroke-width="3"/><ellipse cx="24" cy="18" rx="7" ry="9" fill="#ff7eb6"/>`,
  jasmine: `<circle cx="24" cy="24" r="5" fill="#fff8dc"/><circle cx="24" cy="14" r="5" fill="#fff"/><circle cx="33" cy="20" r="5" fill="#fff"/><circle cx="30" cy="31" r="5" fill="#fff"/><circle cx="18" cy="31" r="5" fill="#fff"/><circle cx="15" cy="20" r="5" fill="#fff"/><circle cx="24" cy="24" r="3" fill="#ffe08a"/>`,
  osman: `<circle cx="18" cy="20" r="4" fill="#ffd166"/><circle cx="28" cy="18" r="4" fill="#ffb703"/><circle cx="24" cy="26" r="4" fill="#ffe08a"/><circle cx="32" cy="28" r="3.5" fill="#ffd166"/><path d="M16 34c6-4 12-4 18 0" stroke="#2ee6a6" stroke-width="3" fill="none"/>`,
  basket: `<path d="M12 22h24l-3 14H15z" fill="#c47a3a"/><path d="M14 22c2-8 18-8 20 0" fill="none" stroke="#e0a15a" stroke-width="3"/><circle cx="18" cy="20" r="3" fill="#ff7eb6"/><circle cx="24" cy="18" r="3" fill="#ffe08a"/><circle cx="30" cy="20" r="3" fill="#7dffb3"/>`,
  garden: `<circle cx="16" cy="22" r="6" fill="#ff7eb6"/><circle cx="24" cy="16" r="6" fill="#ffe08a"/><circle cx="32" cy="22" r="6" fill="#7dffb3"/><circle cx="24" cy="28" r="6" fill="#ff9f1c"/><rect x="20" y="32" width="8" height="6" fill="#c47a3a"/>`,
  clay: `<ellipse cx="24" cy="28" rx="12" ry="9" fill="#c47a5a"/><ellipse cx="20" cy="25" rx="4" ry="3" fill="#e0a080"/>`,
  blank: `<path d="M16 18h16l-2 16H18z" fill="#d9c2a3"/><ellipse cx="24" cy="18" rx="8" ry="3" fill="#efe0c8"/>`,
  cup: `<path d="M15 18h18l-2 16H17z" fill="#7ad7c7"/><ellipse cx="24" cy="18" rx="9" ry="3.5" fill="#b8fff0"/><path d="M33 22c6 1 6 8 0 10" fill="none" stroke="#7ad7c7" stroke-width="2"/>`,
  pot: `<ellipse cx="24" cy="28" rx="12" ry="10" fill="#4cc9f0"/><ellipse cx="24" cy="18" rx="6" ry="3" fill="#b8f2ff"/><path d="M34 24c7 0 7 10 0 10" fill="none" stroke="#4cc9f0" stroke-width="3"/><path d="M14 24h-4" stroke="#4cc9f0" stroke-width="3"/>`,
  tray: `<ellipse cx="24" cy="28" rx="16" ry="7" fill="#3aa0c8"/><ellipse cx="24" cy="26" rx="12" ry="4" fill="#7ad7c7"/><circle cx="20" cy="24" r="3" fill="#b8f2ff"/>`,
  seat: `<rect x="10" y="26" width="28" height="8" rx="2" fill="#c47a3a"/><ellipse cx="18" cy="22" rx="5" ry="3" fill="#7ad7c7"/><ellipse cx="30" cy="22" rx="5" ry="3" fill="#4cc9f0"/>`,
  banquet: `<ellipse cx="24" cy="30" rx="16" ry="7" fill="#ffd166"/><path d="M16 18h10l-1 10H17z" fill="#7ad7c7"/><ellipse cx="32" cy="24" rx="6" ry="5" fill="#4cc9f0"/>`,
};

export function glyphSvg(name) {
  const inner = G[name] || G.plain;
  return `<svg viewBox="0 0 48 48" aria-hidden="true">${inner}</svg>`;
}
