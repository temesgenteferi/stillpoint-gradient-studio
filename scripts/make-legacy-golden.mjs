// Generates reference output from the ORIGINAL single-file tool's functions (copied verbatim).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const [tokensPath, outPath] = process.argv.slice(2);
const tokens = JSON.parse(readFileSync(tokensPath, 'utf8'));

function loadPreset(p) {
  return {
    id: p.id, name: p.name, note: p.note, usage: p.usage, type: p.type,
    angle: p.angle == null ? 180 : p.angle, cx: p.cx == null ? 50 : p.cx, cy: p.cy == null ? 50 : p.cy,
    stops: p.stops.map(function (s) { return [s[0], s[1]]; }),
    shape: p.shape, w: p.size[0], h: p.size[1], radius: 0,
    avatarBg: p.usage === 'dark' ? '#17191C' : '#F7F8F8'
  };
}
function box(s) {
  if (s.shape === 'banner') return { x: 0, y: 0, w: s.w, h: s.h };
  var d = Math.min(s.w, s.h) * (s.shape === 'avatar' ? 0.43 : 1);
  return { x: (s.w - d) / 2, y: (s.h - d) / 2, w: d, h: d };
}
function r2(n) { return Math.round(n * 100) / 100; }
function sortedStops(s) { return s.stops.slice().sort(function (a, b) { return a[1] - b[1]; }); }
function svgFor(s, uid) {
  var b = box(s), id = 'sp-' + s.id + (uid || ''), grad;
  var stops = sortedStops(s).map(function (st) { return '<stop offset="' + r2(st[1] / 100) + '" stop-color="' + st[0] + '"/>'; }).join('');
  if (s.type === 'linear') {
    var t = s.angle * Math.PI / 180, dx = Math.sin(t), dy = -Math.cos(t);
    var L = Math.abs(b.w * dx) + Math.abs(b.h * dy), cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    grad = '<linearGradient id="' + id + '" gradientUnits="userSpaceOnUse" x1="' + r2(cx - dx * L / 2) + '" y1="' + r2(cy - dy * L / 2) + '" x2="' + r2(cx + dx * L / 2) + '" y2="' + r2(cy + dy * L / 2) + '">' + stops + '</linearGradient>';
  } else {
    var px = b.x + b.w * s.cx / 100, py = b.y + b.h * s.cy / 100;
    var r = Math.max(Math.hypot(px - b.x, py - b.y), Math.hypot(b.x + b.w - px, py - b.y), Math.hypot(px - b.x, b.y + b.h - py), Math.hypot(b.x + b.w - px, b.y + b.h - py));
    grad = '<radialGradient id="' + id + '" gradientUnits="userSpaceOnUse" cx="' + r2(px) + '" cy="' + r2(py) + '" r="' + r2(r) + '">' + stops + '</radialGradient>';
  }
  var body;
  if (s.shape === 'banner') {
    var rad = Math.min(s.radius, s.w / 2, s.h / 2);
    body = '<rect width="' + s.w + '" height="' + s.h + '"' + (rad ? ' rx="' + rad + '"' : '') + ' fill="url(#' + id + ')"/>';
  } else {
    var circle = '<circle cx="' + r2(s.w / 2) + '" cy="' + r2(s.h / 2) + '" r="' + r2(b.w / 2) + '" fill="url(#' + id + ')"/>';
    body = s.shape === 'avatar'
      ? '<circle cx="' + r2(s.w / 2) + '" cy="' + r2(s.h / 2) + '" r="' + r2(Math.min(s.w, s.h) / 2) + '" fill="' + s.avatarBg + '"/>' + circle
      : circle;
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" width="' + s.w + '" height="' + s.h + '" viewBox="0 0 ' + s.w + ' ' + s.h + '"><defs>' + grad + '</defs>' + body + '</svg>';
}
function cssGradient(s) {
  var list = sortedStops(s).map(function (st) { return st[0] + ' ' + st[1] + '%'; }).join(', ');
  return s.type === 'linear' ? 'linear-gradient(' + s.angle + 'deg, ' + list + ')' : 'radial-gradient(circle at ' + s.cx + '% ' + s.cy + '%, ' + list + ')';
}
function cssFor(s) {
  var v = '--sp-' + s.id;
  var out = ':root {\n  ' + v + ': ' + cssGradient(s) + ';\n}\n\n';
  if (s.shape === 'banner') out += '.' + s.id + ' {\n  background: var(' + v + ');' + (s.radius ? '\n  border-radius: ' + s.radius + 'px;' : '') + '\n}';
  else if (s.shape === 'dot') out += '.' + s.id + ' {\n  width: ' + Math.min(s.w, s.h) + 'px;\n  aspect-ratio: 1;\n  border-radius: 50%;\n  background: var(' + v + ');\n}';
  else out += '.' + s.id + '-avatar {\n  width: ' + Math.min(s.w, s.h) + 'px;\n  aspect-ratio: 1;\n  border-radius: 50%;\n  background: ' + s.avatarBg + ';\n  display: grid;\n  place-items: center;\n}\n.' + s.id + '-avatar::after {\n  content: "";\n  width: 43%;\n  aspect-ratio: 1;\n  border-radius: 50%;\n  background: var(' + v + ');\n}';
  return out;
}

const cases = [];
for (const p of tokens.presets) {
  const base = loadPreset(p);
  const variants = [
    ['default', base],
    ['avatar-400', { ...base, shape: 'avatar', w: 400, h: 400 }],
    ['banner-1200x630-r24', { ...base, shape: 'banner', w: 1200, h: 630, radius: 24 }],
    ['dot-180', { ...base, shape: 'dot', w: 180, h: 180 }],
    ['angle-37', { ...base, type: 'linear', angle: 37 }],
  ];
  for (const [name, s] of variants) cases.push({ preset: p.id, variant: name, state: s, svg: svgFor(s), css: cssFor(s), gradient: cssGradient(s) });
}
mkdirSync(outPath.replace(/[\\/][^\\/]+$/, ''), { recursive: true });
writeFileSync(outPath, JSON.stringify(cases, null, 2) + '\n');
console.log('wrote', cases.length, 'cases');
