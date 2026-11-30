// Build-time botanical plate generator.
// Produces quiet, painterly SVG still-lifes used as stand-ins until real
// Memories Flowers photography is supplied. Deterministic per seed.

export const palettes = {
  burgundy: { bg: '#EFE6DC', wall: '#E7DACB', table: '#6B4A3A', blooms: ['#552C37', '#7A3B4A', '#9E5664', '#C99A98'], leaf: '#596B53', paper: '#F8F5EF', ribbon: '#552C37' },
  blush:    { bg: '#F4ECE4', wall: '#EFE2D8', table: '#8A6A55', blooms: ['#E9C3BD', '#D9A6A1', '#F3DCD5', '#C99A98'], leaf: '#7C8B6E', paper: '#FBF8F3', ribbon: '#C99A98' },
  rose:     { bg: '#F1E7E1', wall: '#E9D8D1', table: '#6F5245', blooms: ['#C99A98', '#B07A82', '#E2BDB8', '#8E5563'], leaf: '#66765C', paper: '#F8F5EF', ribbon: '#8E5563' },
  red:      { bg: '#EDE3DA', wall: '#E2D2C4', table: '#4E3A30', blooms: ['#7E1F2D', '#9B2A38', '#5E1823', '#B23A47'], leaf: '#4D5E48', paper: '#282624', ribbon: '#552C37' },
  sunlit:   { bg: '#F5EDE0', wall: '#F0E2CC', table: '#8C6B4C', blooms: ['#E8B68A', '#F1CFA4', '#D99B6C', '#F6E2B8'], leaf: '#748761', paper: '#E9DCC6', ribbon: '#B98552' },
  garden:   { bg: '#EEEBE2', wall: '#E3E1D4', table: '#6E5B49', blooms: ['#F8F5EF', '#EDE6D6', '#DCE2CF', '#F3EEE4'], leaf: '#596B53', paper: '#F8F5EF', ribbon: '#596B53' },
  ivory:    { bg: '#F3EEE6', wall: '#ECE4D8', table: '#7A604C', blooms: ['#FBF8F1', '#F1EAE0', '#E8DCCB', '#FFFFFF'], leaf: '#6E7F63', paper: '#F1EAE0', ribbon: '#C9B79C' },
  dusk:     { bg: '#ECE3DE', wall: '#DED0CA', table: '#5A4440', blooms: ['#9C6F79', '#C99A98', '#7B5161', '#D9B7AE'], leaf: '#6A6F5A', paper: '#E8DED6', ribbon: '#552C37' },
};

function rng(seed) {
  let s = 0; for (const c of String(seed)) s = (s * 31 + c.charCodeAt(0)) >>> 0;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const f = (n) => Math.round(n * 10) / 10;

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const c = (v) => Math.max(0, Math.min(255, Math.round(v + amt * (amt > 0 ? 255 - v : v))));
  const r = c(n >> 16), g = c((n >> 8) & 255), b = c(n & 255);
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
}

function peony(r, cx, cy, R, col) {
  let o = '';
  const layers = 4;
  for (let l = 0; l < layers; l++) {
    const rr = R * (1 - l * 0.2), n = 9 - l, c = shade(col, (l - 1) * 0.12);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 360 + r() * 30 + l * 17;
      o += `<ellipse cx="${f(cx)}" cy="${f(cy - rr * 0.42)}" rx="${f(rr * 0.42)}" ry="${f(rr * 0.6)}" fill="${c}" opacity="${f(0.75 + r() * 0.25)}" transform="rotate(${f(a)} ${f(cx)} ${f(cy)})"/>`;
    }
  }
  o += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R * 0.16)}" fill="${shade(col, -0.25)}" opacity=".55"/>`;
  return o;
}

function rose(r, cx, cy, R, col) {
  let o = `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R)}" fill="${shade(col, -0.08)}"/>`;
  for (let i = 0; i < 7; i++) {
    const rr = R * (1 - i * 0.13), a = r() * 360;
    o += `<path d="M${f(cx - rr)} ${f(cy)} A${f(rr)} ${f(rr * 0.85)} 0 0 1 ${f(cx + rr)} ${f(cy)}" fill="none" stroke="${shade(col, -0.3 - i * 0.03)}" stroke-width="${f(R * 0.05)}" stroke-linecap="round" opacity=".55" transform="rotate(${f(a)} ${f(cx)} ${f(cy)})"/>`;
    o += `<path d="M${f(cx - rr * 0.9)} ${f(cy)} A${f(rr)} ${f(rr)} 0 0 0 ${f(cx + rr * 0.9)} ${f(cy)}" fill="${shade(col, i * 0.05)}" opacity=".5" transform="rotate(${f(a + 40)} ${f(cx)} ${f(cy)})"/>`;
  }
  return o;
}

function ranunculus(r, cx, cy, R, col) {
  let o = '';
  for (let i = 0; i < 6; i++) {
    o += `<circle cx="${f(cx + (r() - .5) * R * .08)}" cy="${f(cy + (r() - .5) * R * .08)}" r="${f(R * (1 - i * 0.15))}" fill="${shade(col, i * 0.06 - 0.1)}" stroke="${shade(col, -0.3)}" stroke-width="${f(R * 0.02)}" stroke-opacity=".35"/>`;
  }
  return o;
}

function filler(r, cx, cy, R, col) {
  let o = '';
  for (let i = 0; i < 9; i++) {
    const a = r() * Math.PI * 2, d = r() * R;
    o += `<circle cx="${f(cx + Math.cos(a) * d)}" cy="${f(cy + Math.sin(a) * d)}" r="${f(R * (0.08 + r() * 0.07))}" fill="${col}" opacity=".9"/>`;
  }
  return o;
}

function leaf(r, x, y, len, ang, col) {
  const w = len * (0.28 + r() * 0.12);
  return `<path d="M0 0 Q${f(w)} ${f(-len * 0.5)} 0 ${f(-len)} Q${f(-w)} ${f(-len * 0.5)} 0 0Z" fill="${col}" opacity="${f(0.75 + r() * 0.25)}" transform="translate(${f(x)} ${f(y)}) rotate(${f(ang)})"/>`
    + `<path d="M0 0 L0 ${f(-len * 0.9)}" stroke="${shade(col, -0.25)}" stroke-width="1" opacity=".4" transform="translate(${f(x)} ${f(y)}) rotate(${f(ang)})"/>`;
}

function bloom(r, cx, cy, R, col) {
  const k = r();
  return k < 0.4 ? peony(r, cx, cy, R, col) : k < 0.75 ? rose(r, cx, cy, R, col) : ranunculus(r, cx, cy, R * 0.8, col);
}

function bouquetHead(r, p, cx, cy, spread, size, count) {
  let leaves = '', heads = '', fill = '';
  for (let i = 0; i < 14; i++) {
    const a = -180 + r() * 180, d = spread * (0.7 + r() * 0.5);
    leaves += leaf(r, cx + Math.cos(a * Math.PI / 180) * d * 0.5, cy + Math.sin(a * Math.PI / 180) * d * 0.3 + spread * 0.2, size * (1 + r()), a + 90 + (r() - .5) * 40, i % 3 ? p.leaf : shade(p.leaf, 0.2));
  }
  const pts = [];
  for (let i = 0; i < count; i++) {
    const a = r() * Math.PI * 2, d = Math.sqrt(r()) * spread;
    pts.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.7, size * (0.7 + r() * 0.5)]);
  }
  pts.sort((a, b) => a[1] - b[1]);
  for (const [x, y, s] of pts) heads += bloom(r, x, y, s, p.blooms[Math.floor(r() * p.blooms.length)]);
  for (let i = 0; i < 5; i++) fill += filler(r, cx + (r() - .5) * spread * 2, cy + (r() - .5) * spread * 1.2, size * 0.6, shade(p.blooms[3], 0.3));
  return leaves + fill + heads;
}

function defs(id, p) {
  return `<defs>
<filter id="g${id}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .07 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
<filter id="b${id}"><feGaussianBlur stdDeviation="18"/></filter>
<filter id="s${id}"><feGaussianBlur stdDeviation="3"/></filter>
<radialGradient id="l${id}" cx=".2" cy=".15" r=".9"><stop offset="0" stop-color="#fffaf2" stop-opacity=".85"/><stop offset=".5" stop-color="${p.wall}" stop-opacity="0"/></radialGradient>
</defs>`;
}

// Window light falling diagonally across the scene
function windowLight(id, W, H) {
  const w = W * 0.13;
  let o = `<g opacity=".22" filter="url(#b${id})" fill="#fffaf0">`;
  for (let i = 0; i < 3; i++) {
    const x = W * 0.08 + i * w * 1.35;
    o += `<polygon points="${f(x)},0 ${f(x + w)},0 ${f(x + w + W * 0.45)},${H} ${f(x + W * 0.45)},${H}"/>`;
  }
  return o + '</g>';
}

export function plate({ seed, palette = 'burgundy', kind = 'still', w = 1200, h = 1500 }) {
  const p = palettes[palette] || palettes.burgundy;
  const r = rng(seed + kind + palette);
  const id = Math.floor(r() * 1e6).toString(36);
  const W = w, H = h, m = Math.min(W, H);
  let body = '';

  if (kind === 'still' || kind === 'hero') {
    const tableY = H * (kind === 'hero' ? 0.86 : 0.74);
    const cx = W * (kind === 'hero' ? 0.7 : 0.5);
    body += `<rect width="${W}" height="${tableY}" fill="${p.wall}"/>`;
    body += `<rect y="${f(tableY)}" width="${W}" height="${f(H - tableY)}" fill="${p.table}"/>`;
    for (let i = 0; i < 9; i++) body += `<path d="M0 ${f(tableY + (H - tableY) * (i / 9) + r() * 6)} C${f(W * .3)} ${f(tableY + (H - tableY) * (i / 9) + r() * 14)} ${f(W * .7)} ${f(tableY + (H - tableY) * (i / 9) - r() * 10)} ${W} ${f(tableY + (H - tableY) * (i / 9) + r() * 8)}" stroke="${shade(p.table, -0.25)}" stroke-width="1.2" fill="none" opacity=".35"/>`;
    body += `<rect y="${f(tableY - 2)}" width="${W}" height="5" fill="${shade(p.table, 0.25)}" opacity=".6"/>`;
    // cast shadow
    body += `<ellipse cx="${f(cx + m * 0.22)}" cy="${f(tableY + m * 0.06)}" rx="${f(m * 0.32)}" ry="${f(m * 0.05)}" fill="#1a1210" opacity=".28" filter="url(#b${id})"/>`;
    // vessel
    const vw = m * 0.16, vh = m * 0.26, vy = tableY - vh + m * 0.02;
    body += `<path d="M${f(cx - vw * 0.6)} ${f(vy)} Q${f(cx - vw * 1.05)} ${f(vy + vh * 0.55)} ${f(cx - vw * 0.7)} ${f(vy + vh)} L${f(cx + vw * 0.7)} ${f(vy + vh)} Q${f(cx + vw * 1.05)} ${f(vy + vh * 0.55)} ${f(cx + vw * 0.6)} ${f(vy)}Z" fill="${shade(p.paper, -0.06)}"/>`;
    body += `<path d="M${f(cx + vw * 0.2)} ${f(vy + vh * 0.1)} Q${f(cx + vw * 0.75)} ${f(vy + vh * 0.5)} ${f(cx + vw * 0.45)} ${f(vy + vh * 0.95)}" stroke="#fff" stroke-width="${f(m * 0.012)}" fill="none" opacity=".35"/>`;
    // stems
    for (let i = 0; i < 9; i++) body += `<path d="M${f(cx + (r() - .5) * vw * 0.6)} ${f(vy + 8)} Q${f(cx + (r() - .5) * m * 0.3)} ${f(vy - m * 0.12)} ${f(cx + (r() - .5) * m * 0.4)} ${f(vy - m * 0.22)}" stroke="${p.leaf}" stroke-width="${f(m * 0.006)}" fill="none"/>`;
    body += bouquetHead(r, p, cx, vy - m * 0.27, m * 0.26, m * 0.085, 22);
    // note card
    const nx = cx - m * (kind === 'hero' ? 0.42 : 0.36), ny = tableY + m * 0.08;
    body += `<g transform="translate(${f(nx)} ${f(ny)}) rotate(-7)"><rect x="4" y="6" width="${f(m * 0.22)}" height="${f(m * 0.14)}" fill="#000" opacity=".18" filter="url(#s${id})"/><rect width="${f(m * 0.22)}" height="${f(m * 0.14)}" fill="#FBF8F2"/>`;
    for (let i = 0; i < 3; i++) body += `<path d="M${f(m * 0.025)} ${f(m * (0.045 + i * 0.03))} c${f(m * 0.03)} -6 ${f(m * 0.06)} 6 ${f(m * (0.09 + r() * 0.06))} -2" stroke="${p.ribbon}" stroke-width="1.6" fill="none" opacity=".65"/>`;
    body += `</g>`;
    // a fallen petal
    body += `<ellipse cx="${f(cx + m * 0.34)}" cy="${f(tableY + m * 0.12)}" rx="${f(m * 0.018)}" ry="${f(m * 0.03)}" fill="${p.blooms[0]}" transform="rotate(40 ${f(cx + m * 0.34)} ${f(tableY + m * 0.12)})"/>`;
  } else if (kind === 'close') {
    body += `<rect width="${W}" height="${H}" fill="${shade(p.leaf, -0.2)}"/>`;
    for (let i = 0; i < 10; i++) body += leaf(r, r() * W, H * (0.6 + r() * 0.5), m * (0.3 + r() * 0.3), (r() - .5) * 120, shade(p.leaf, r() * 0.3 - 0.1));
    body += bloom(r, W * 0.28, H * 0.2, m * 0.25, p.blooms[1]);
    body += bloom(r, W * 0.85, H * 0.82, m * 0.22, p.blooms[2]);
    body += peony(r, W * 0.55, H * 0.5, m * 0.42, p.blooms[0]);
  } else if (kind === 'stems') {
    body += `<rect width="${W}" height="${H}" fill="${p.paper}"/>`;
    body += `<rect x="${f(W * 0.08)}" y="${f(H * 0.1)}" width="${f(W * 0.84)}" height="${f(H * 0.8)}" fill="${shade(p.paper, -0.04)}" transform="rotate(-3 ${W / 2} ${H / 2})"/>`;
    for (let i = 0; i < 6; i++) {
      const y0 = H * (0.2 + i * 0.12), x0 = W * 0.12, x1 = W * (0.65 + r() * 0.15), y1 = y0 - H * 0.05 + r() * H * 0.05;
      body += `<path d="M${f(x0)} ${f(y0)} Q${f(W * 0.4)} ${f(y0 + 10)} ${f(x1)} ${f(y1)}" stroke="${p.leaf}" stroke-width="${f(m * 0.008)}" fill="none"/>`;
      body += leaf(r, W * (0.3 + r() * 0.2), y0, m * 0.08, 60 + r() * 30, p.leaf);
      body += bloom(r, x1 + m * 0.05, y1, m * 0.07, p.blooms[i % p.blooms.length]);
    }
    body += `<path d="M${f(W * 0.05)} ${f(H * 0.92)} C${f(W * .3)} ${f(H * .78)} ${f(W * .5)} ${f(H * .98)} ${f(W * .95)} ${f(H * .86)}" stroke="${p.ribbon}" stroke-width="${f(m * 0.02)}" fill="none" stroke-linecap="round"/>`;
  } else if (kind === 'wrap') {
    body += `<rect width="${W}" height="${H}" fill="${p.wall}"/>`;
    const cx = W / 2, cy = H * 0.36;
    body += `<ellipse cx="${f(cx + m * 0.1)}" cy="${f(H * 0.93)}" rx="${f(m * 0.3)}" ry="${f(m * 0.04)}" fill="#1a1210" opacity=".2" filter="url(#b${id})"/>`;
    body += `<path d="M${f(cx - m * 0.38)} ${f(cy - m * 0.05)} L${f(cx - m * 0.04)} ${f(H * 0.9)} L${f(cx + m * 0.04)} ${f(H * 0.9)} L${f(cx + m * 0.38)} ${f(cy - m * 0.05)} Q${f(cx)} ${f(cy + m * 0.22)} ${f(cx - m * 0.38)} ${f(cy - m * 0.05)}Z" fill="${p.paper}"/>`;
    body += bouquetHead(r, p, cx, cy - m * 0.02, m * 0.24, m * 0.08, 18);
    body += `<path d="M${f(cx - m * 0.3)} ${f(cy + m * 0.02)} L${f(cx - m * 0.03)} ${f(H * 0.9)} L${f(cx + m * 0.03)} ${f(H * 0.9)} L${f(cx + m * 0.3)} ${f(cy + m * 0.02)} Q${f(cx)} ${f(cy + m * 0.3)} ${f(cx - m * 0.3)} ${f(cy + m * 0.02)}Z" fill="${shade(p.paper, -0.05)}"/>`;
    const by = H * 0.68;
    body += `<rect x="${f(cx - m * 0.07)}" y="${f(by)}" width="${f(m * 0.14)}" height="${f(m * 0.025)}" fill="${p.ribbon}"/>`;
    body += `<path d="M${f(cx)} ${f(by + m * 0.012)} q${f(-m * 0.08)} ${f(-m * 0.06)} ${f(-m * 0.1)} 0 q${f(m * 0.02)} ${f(m * 0.06)} ${f(m * 0.1)} 0 q${f(m * 0.08)} ${f(-m * 0.06)} ${f(m * 0.1)} 0 q${f(-m * 0.02)} ${f(m * 0.06)} ${f(-m * 0.1)} 0" fill="${shade(p.ribbon, 0.1)}"/>`;
    body += `<path d="M${f(cx)} ${f(by)} l${f(-m * 0.05)} ${f(m * 0.16)} M${f(cx)} ${f(by)} l${f(m * 0.06)} ${f(m * 0.15)}" stroke="${p.ribbon}" stroke-width="${f(m * 0.018)}"/>`;
  } else if (kind === 'single') {
    body += `<rect width="${W}" height="${H}" fill="${p.wall}"/>`;
    const x = W * (0.4 + r() * 0.2);
    body += `<path d="M${f(x + m * 0.12)} ${H} Q${f(x + m * 0.2)} ${f(H * 0.55)} ${f(x + m * 0.24)} ${f(H * 0.3)}" stroke="#2a1d18" stroke-width="${f(m * 0.01)}" fill="none" opacity=".12" filter="url(#s${id})"/>`;
    body += `<circle cx="${f(x + m * 0.27)}" cy="${f(H * 0.28)}" r="${f(m * 0.13)}" fill="#2a1d18" opacity=".1" filter="url(#b${id})"/>`;
    body += `<path d="M${f(x)} ${H} Q${f(x + m * 0.05)} ${f(H * 0.55)} ${f(x + m * 0.02)} ${f(H * 0.3)}" stroke="${p.leaf}" stroke-width="${f(m * 0.01)}" fill="none"/>`;
    body += leaf(r, x + m * 0.035, H * 0.62, m * 0.16, 50, p.leaf) + leaf(r, x + m * 0.03, H * 0.48, m * 0.12, -45, shade(p.leaf, 0.15));
    body += bloom(r, x + m * 0.02, H * 0.27, m * 0.13, p.blooms[0]);
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice">${defs(id, p)}<rect width="${W}" height="${H}" fill="${p.bg}"/>${body}${windowLight(id, W, H)}<rect width="${W}" height="${H}" fill="url(#l${id})"/><rect width="${W}" height="${H}" filter="url(#g${id})"/></svg>`;
}
