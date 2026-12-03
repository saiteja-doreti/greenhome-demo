document.documentElement.classList.add("js");
// ---------- Helpers ----------
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const inr = n => '₹' + Math.round(n).toLocaleString('en-IN');
const WHATSAPP = '919347474714';

// ---------- Header shadow + mobile menu ----------
const header = $('#header');
addEventListener('scroll', () => header.classList.toggle('scrolled', scrollY > 10), { passive: true });

const nav = $('#nav');
const menuBtn = $('#menuToggle');
const scrim = document.createElement('div');
scrim.className = 'scrim';
document.body.appendChild(scrim);
function setMenu(open) {
  nav.classList.toggle('open', open);
  menuBtn.classList.toggle('open', open);
  scrim.classList.toggle('show', open);
  menuBtn.setAttribute('aria-expanded', open);
  menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}
menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
scrim.addEventListener('click', () => setMenu(false));
addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
$$('#nav a').forEach(a => a.addEventListener('click', () => setMenu(false)));

// Phones: swipe rows get a hint, and pricing opens on the most popular card
$$('.cards-3, .pricing-grid, .projects-grid').forEach(g => g.insertAdjacentHTML('afterend', '<p class="swipe-hint">Swipe for more →</p>'));
if (matchMedia('(max-width:600px)').matches) {
  const pg = $('.pricing-grid'), feat = $('.price-card.featured');
  requestAnimationFrame(() => { pg.scrollLeft = feat.getBoundingClientRect().left - pg.getBoundingClientRect().left + pg.scrollLeft - (pg.clientWidth - feat.clientWidth) / 2; });
}

// ---------- Reveal on scroll ----------
const io = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
}, { threshold: 0.12 });
$$('.reveal').forEach(el => io.observe(el));

// ---------- Cost calculator ----------
const area = $('#area'), areaOut = $('#areaOut'), pkg = $('#pkg');
let floors = 1;

function calc() {
  const a = +area.value, rate = +pkg.value, total = a * floors * rate;
  areaOut.textContent = a.toLocaleString('en-IN') + ' sq.ft';
  $('#total').textContent = inr(total);
  $('#totalNote').textContent =
    `${(a * floors).toLocaleString('en-IN')} sq.ft total built-up area × ₹${rate.toLocaleString('en-IN')}/sq.ft`;
}
area.addEventListener('input', calc);
pkg.addEventListener('change', calc);
$$('#floors button').forEach(b => b.addEventListener('click', () => {
  $$('#floors button').forEach(x => x.classList.remove('active'));
  b.classList.add('active');
  floors = +b.dataset.v;
  calc();
}));
calc();

// Carry calculator choice into the quote form
const serviceSel = $('#serviceSel');
const msg = $('#quoteForm textarea');
$('#calcQuote').addEventListener('click', () => {
  serviceSel.value = pkg.options[pkg.selectedIndex].text.split(' — ')[0];
  const fl = $('#floors .active').textContent;
  msg.value = `${(+area.value).toLocaleString('en-IN')} sq.ft per floor, ${fl}. Estimate shown: ${$('#total').textContent}`;
});

// Pricing "Get Quote" buttons preselect the package
$$('[data-package]').forEach(b => b.addEventListener('click', () => { serviceSel.value = b.dataset.package; }));

// ---------- Project filters ----------
$$('#filters button').forEach(b => b.addEventListener('click', () => {
  $$('#filters button').forEach(x => x.classList.remove('active'));
  b.classList.add('active');
  const f = b.dataset.f;
  $$('.project').forEach(p => p.classList.toggle('hide', f !== 'all' && p.dataset.cat !== f));
}));

// ---------- Quote form → WhatsApp ----------
$('#quoteForm').addEventListener('submit', e => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(e.target));
  const text = [
    'Hi Green Home Construction, I would like a free quote.',
    `Name: ${d.name}`,
    `Phone: ${d.phone}`,
    d.location && `Plot location: ${d.location}`,
    d.plot && `Plot size: ${d.plot} sq.yds`,
    `Service: ${d.service}`,
    d.visit && `Free site visit: ${new Date(d.visit + 'T00:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}${d.slot ? ', ' + d.slot : ''}`,
    d.msg && `Details: ${d.msg}`,
  ].filter(Boolean).join('\n');
  const link = $('#waLink');
  link.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
  link.hidden = false;
  $('#quoteForm .form-note').textContent = 'Your message is ready — tap the button above to send it on WhatsApp.';
  link.focus();
});

$('#yr').textContent = new Date().getFullYear();

// =====================================================================
// Interactive layer
// =====================================================================
const finePointer = matchMedia('(hover:hover) and (pointer:fine)').matches;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fx = finePointer && !reduced;

// ---------- Scroll progress + back-to-top ----------
const progress = $('#progress'), toTop = $('#toTop');
function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  progress.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  toTop.classList.toggle('show', scrollY > 700);
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();
toTop.addEventListener('click', () => scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }));

// ---------- Animated counters ----------
const counterIO = new IntersectionObserver(entries => entries.forEach(e => {
  if (!e.isIntersecting) return;
  counterIO.unobserve(e.target);
  const el = e.target, end = +el.dataset.count, pre = el.dataset.pre || '', post = el.dataset.post || '';
  if (reduced) return;
  const t0 = performance.now(), dur = 1400;
  const step = t => {
    const k = Math.min(1, (t - t0) / dur), v = Math.round(end * (1 - Math.pow(1 - k, 3)));
    el.textContent = pre + v.toLocaleString('en-IN') + post;
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}), { threshold: 0.6 });
$$('[data-count]').forEach(el => counterIO.observe(el));

if (fx) {
  // ---------- Custom cursor ----------
  const ring = $('#cursorRing'), dot = $('#cursorDot');
  let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
  document.documentElement.classList.add('has-cursor');
  addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    dot.style.transform = `translate(${mx}px,${my}px)`;
  }, { passive: true });
  (function loop() {
    rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
    ring.style.transform = `translate(${rx}px,${ry}px)`;
    requestAnimationFrame(loop);
  })();
  const hoverSel = 'a,button,select,input,textarea,summary,label,.tilt';
  document.addEventListener('mouseover', e => ring.classList.toggle('hover', !!e.target.closest(hoverSel)));
  document.addEventListener('mousedown', () => ring.classList.add('down'));
  document.addEventListener('mouseup', () => ring.classList.remove('down'));
  document.addEventListener('mouseleave', () => document.documentElement.classList.remove('has-cursor'));
  document.addEventListener('mouseenter', () => document.documentElement.classList.add('has-cursor'));

  // ---------- Magnetic buttons (float toward the cursor) ----------
  const magnets = $$('.btn, .fab, .nav a, .filters button, .seg button');
  const RANGE = 70; // px around the element that pulls it
  addEventListener('mousemove', e => {
    for (const el of magnets) {
      const r = el.getBoundingClientRect();
      if (!r.width) continue;
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const dx = e.clientX - cx, dy = e.clientY - cy;
      const inside = Math.abs(dx) < r.width / 2 + RANGE && Math.abs(dy) < r.height / 2 + RANGE;
      if (inside) {
        const pull = el.classList.contains('fab') ? 0.45 : 0.3;
        el.style.setProperty('--tx', (dx * pull).toFixed(1) + 'px');
        el.style.setProperty('--ty', (dy * pull).toFixed(1) + 'px');
        el.classList.add('magnet-on');
      } else if (el.classList.contains('magnet-on')) {
        el.style.setProperty('--tx', '0px');
        el.style.setProperty('--ty', '0px');
        el.classList.remove('magnet-on');
      }
    }
  }, { passive: true });

  // ---------- 3D tilt cards with spotlight ----------
  $$('.service, .price-card, .project, .why, .tool-card').forEach(card => {
    card.classList.add('tilt');
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      card.style.setProperty('--ry', ((px - 0.5) * 10).toFixed(2) + 'deg');
      card.style.setProperty('--rx', ((0.5 - py) * 10).toFixed(2) + 'deg');
      card.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
      card.style.setProperty('--my', (py * 100).toFixed(1) + '%');
      card.classList.add('tilting');
    });
    card.addEventListener('mouseleave', () => {
      card.classList.remove('tilting');
      card.style.setProperty('--rx', '0deg');
      card.style.setProperty('--ry', '0deg');
    });
  });
  // Tool cards hold form controls: keep tilt subtle there
  $$('.tool-card').forEach(c => c.addEventListener('mousemove', () => {
    c.style.setProperty('--rx', (parseFloat(c.style.getPropertyValue('--rx')) * 0.3) + 'deg');
    c.style.setProperty('--ry', (parseFloat(c.style.getPropertyValue('--ry')) * 0.3) + 'deg');
  }));

  // ---------- Hero parallax ----------
  const hero = $('.hero'), layers = $$('.hero .pl');
  hero.addEventListener('mousemove', e => {
    const r = hero.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
    layers.forEach(l => {
      const d = +l.dataset.d;
      l.style.setProperty('--px', (nx * d).toFixed(1) + 'px');
      l.style.setProperty('--py', (ny * d).toFixed(1) + 'px');
    });
  });
  hero.addEventListener('mouseleave', () => layers.forEach(l => { l.style.setProperty('--px', '0px'); l.style.setProperty('--py', '0px'); }));
}

// ---------- Design studio ----------
const stage = $('#stage');
const picks = { wall: 'White', accent: 'Forest green', door: 'Golden oak' };
$$('.swatch-group').forEach(g => g.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  g.querySelectorAll('button').forEach(x => x.classList.remove('active'));
  b.classList.add('active');
  stage.style.setProperty('--' + g.dataset.part, b.dataset.c);
  picks[g.dataset.part] = b.getAttribute('aria-label');
}));
const dn = $('#dayNight');
dn.addEventListener('click', () => {
  const night = stage.classList.toggle('night');
  dn.setAttribute('aria-pressed', night);
  dn.innerHTML = `<svg class="ic" aria-hidden="true"><use href="#i-${night ? 'sun' : 'moon'}"/></svg> <span>${night ? 'Back to day' : 'See it at night'}</span>`;
});
$('#studioQuote').addEventListener('click', () => {
  serviceSel.value = 'Plan & 3D Elevation only';
  msg.value = `Colour ideas from the Design Studio: walls ${picks.wall}, accent ${picks.accent}, main door ${picks.door}.`;
});

// ---------- EMI calculator ----------
const loan = $('#loan'), rateIn = $('#rate'), yearsIn = $('#years');
let loanTouched = false;
function emi() {
  const P = +loan.value, r = (+rateIn.value || 0) / 1200, n = Math.max(1, Math.round(+yearsIn.value || 1)) * 12;
  const m = r ? P * r * (1 + r) ** n / ((1 + r) ** n - 1) : P / n;
  const total = m * n, interest = total - P;
  $('#loanOut').textContent = inr(P);
  $('#emiVal').textContent = inr(m);
  $('#emiInt').textContent = inr(interest);
  $('#emiTot').textContent = inr(total);
  $('#emiBar').style.width = (P / total * 100).toFixed(1) + '%';
}
loan.addEventListener('input', () => { loanTouched = true; emi(); });
rateIn.addEventListener('input', emi);
yearsIn.addEventListener('input', emi);
function syncLoan() {
  if (loanTouched) return;
  const est = +area.value * floors * +pkg.value * 0.8;
  loan.value = Math.min(+loan.max, Math.max(+loan.min, Math.round(est / 50000) * 50000));
  emi();
}

// ---------- Build timeline planner (indicative durations, in weeks) ----------
const startMonth = $('#startMonth');
const now = new Date();
startMonth.value = `${now.getFullYear()}-${String(now.getMonth() + 2 > 12 ? 1 : now.getMonth() + 2).padStart(2, '0')}`;
if (now.getMonth() === 11) startMonth.value = `${now.getFullYear() + 1}-01`;
function timeline() {
  // [name, weeks, example share of payment %]
  const phases = [
    ['Plan & 3D design', 3, 5],
    ['Approvals', 4, 5],
    ['Foundation', 4, 15],
    ['Structure', 5 * floors, 35],
    ['Brickwork & plaster', 4 + 2 * floors, 20],
    ['Finishing & handover', 6 + 2 * floors, 20],
  ];
  const cost = +area.value * floors * +pkg.value;
  // Plan & approvals overlap by 1 week
  let t = 0; const rows = [];
  phases.forEach(([name, w, pct], i) => {
    const s = i === 1 ? t - 1 : t;
    rows.push({ name, s, w, pct });
    t = s + w;
  });
  const total = t;
  const [y, m] = (startMonth.value || '').split('-').map(Number);
  const start = y ? new Date(y, m - 1, 1) : new Date();
  const fmt = d => d.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
  $('#gantt').innerHTML = rows.map((r, i) => {
    const d0 = new Date(start.getTime() + r.s * 7 * 864e5);
    return `<li><div class="lbl"><b>${r.name}</b><small>${fmt(d0)} · ${r.w} wks</small></div>
      <div class="track"><span class="bar" style="left:${r.s / total * 100}%;width:${r.w / total * 100}%;animation-delay:${i * 90}ms"></span></div>
      <div class="pay"><b>${inr(cost * r.pct / 100)}</b><small>${r.pct}%</small></div></li>`;
  }).join('');
  const end = new Date(start.getTime() + total * 7 * 864e5);
  $('#handover').textContent = `${fmt(end)} (about ${Math.round(total / 4.345)} months)`;
}
startMonth.addEventListener('change', timeline);

// Re-run dependent tools whenever the estimator changes
[area, pkg].forEach(el => el.addEventListener('input', () => { syncLoan(); timeline(); }));
pkg.addEventListener('change', () => { syncLoan(); timeline(); });
$$('#floors button').forEach(b => b.addEventListener('click', () => { syncLoan(); timeline(); }));
syncLoan();
timeline();

// =====================================================================
// Plot planner: Vastu-guided sample layout drawn as SVG
// =====================================================================
const plotW = $('#plotW'), plotD = $('#plotD'), planSvg = $('#planSvg');
let facing = 'E', bhk = 2, plan = null;

// Corner of the drawing → compass corner, for each road facing.
// The road is always drawn at the bottom; the viewer stands on it, looking at the house.
const CORNERS = {
  E: { TL: 'SW', TR: 'NW', BL: 'SE', BR: 'NE', top: 'W', left: 'S', right: 'N' },
  N: { TL: 'SE', TR: 'SW', BL: 'NE', BR: 'NW', top: 'S', left: 'E', right: 'W' },
  W: { TL: 'NE', TR: 'SE', BL: 'NW', BR: 'SW', top: 'E', left: 'N', right: 'S' },
  S: { TL: 'NW', TR: 'NE', BL: 'SW', BR: 'SE', top: 'N', left: 'W', right: 'E' },
};
// What each compass corner holds, with the usual Vastu reason
const BY_DIR = {
  SW: ['Master bedroom', 'South-west is the traditional place for the head of the family: stable and private.', 'bed'],
  SE: ['Kitchen', 'South-east is the fire corner in Vastu, the preferred spot for the kitchen.', 'kit'],
  NE: ['Pooja & sit-out', 'North-east is kept light and open for prayer and morning sun.', 'poo'],
  NW: ['Bedroom 2', 'North-west suits a guest or children\'s bedroom.', 'bed'],
};

// Split a room name over two lines when it is wider than its room
function nameLines(name, width, fs) {
  const est = t => t.length * fs * 0.6;
  if (est(name) < width - 8 || !name.includes(' ')) return [name];
  const w = name.split(' '), cut = Math.ceil(w.length / 2);
  return [w.slice(0, cut).join(' '), w.slice(cut).join(' ')];
}
function drawPlan() {
  const W = Math.min(100, Math.max(20, +plotW.value || 30));
  const D = Math.min(150, Math.max(25, +plotD.value || 40));
  const fw = W - 6, fd = D - 8;                 // setbacks: 3+3 sides, 5 front + 3 rear
  const S = 10;                                   // 10 svg units per foot
  const pad = 40, vbW = W * S + pad * 2, vbH = D * S + pad * 2 + 30;
  const bx = pad + 3 * S, by = pad + 3 * S, bw = fw * S, bh = fd * S;
  const c = CORNERS[facing];

  // Grid: 3 columns (corner, middle, corner) × 2 rows (back, front)
  const cw = [0.36, 0.28, 0.36].map(f => f * fw), rh = [0.55, 0.45].map(f => f * fd);
  const mid = bhk === 3
    ? [['Bedroom 3', 'An extra bedroom in the middle of the back row, away from the road.', 'bed'],
       ['Hall & dining', 'The entrance opens into the hall, with dining alongside.', 'liv']]
    : [['Dining & bath', 'Dining with a common bathroom, between the bedrooms.', 'din'],
       ['Hall', 'The main entrance opens into the hall from the road side.', 'liv']];
  const cells = [
    [0, 0, BY_DIR[c.TL]], [1, 0, mid[0]], [2, 0, BY_DIR[c.TR]],
    [0, 1, BY_DIR[c.BL]], [1, 1, mid[1]], [2, 1, BY_DIR[c.BR]],
  ];
  plan = cells.map(([col, row, [name, why, kind]]) => {
    const x = cw.slice(0, col).reduce((a, b) => a + b, 0), y = row ? rh[0] : 0;
    return { name, why, kind, x, y, w: cw[col], h: rh[row] };
  });

  const fs = Math.max(12, Math.min(22, vbW * 0.036)); // readable on phones and desktop
  const rooms = plan.map((r, i) => {
    const X = bx + r.x * S, Y = by + r.y * S, Wd = r.w * S, H = r.h * S;
    return `<g class="room k-${r.kind}" data-i="${i}" tabindex="0" role="button" aria-label="${r.name}, ${Math.round(r.w)} by ${Math.round(r.h)} feet">
      <rect x="${X}" y="${Y}" width="${Wd}" height="${H}"/>
      ${nameLines(r.name, Wd, fs).map((t, k, all) => `<text x="${X + Wd / 2}" y="${Y + H / 2 - 2 - (all.length - 1 - k) * fs * 1.1}" font-size="${fs}">${t}</text>`).join('')}
      <text x="${X + Wd / 2}" y="${Y + H / 2 + fs + 2}" font-size="${fs * 0.8}" class="dim">${Math.round(r.w)}′ × ${Math.round(r.h)}′</text></g>`;
  }).join('');
  const doorX = bx + (cw[0] + cw[1] / 2) * S;
  planSvg.setAttribute('viewBox', `0 0 ${vbW} ${vbH}`);
  planSvg.innerHTML = `
    <rect x="${pad}" y="${pad}" width="${W * S}" height="${D * S}" class="plot"/>
    <rect x="${bx}" y="${by}" width="${bw}" height="${bh}" class="slab"/>
    ${rooms}
    <rect x="${doorX - 18}" y="${by + bh - 4}" width="36" height="8" class="door-mark"/>
    <rect x="0" y="${pad + D * S + 8}" width="${vbW}" height="30" class="road"/>
    <text x="${vbW / 2}" y="${pad + D * S + 28}" class="road-t" font-size="${fs * 0.85}">${({ E: 'East', N: 'North', W: 'West', S: 'South' })[facing]}-facing road · ${W}′ × ${D}′ plot</text>
    <text x="${vbW / 2}" y="${pad - 12}" class="dir" font-size="${fs * 0.8}">${c.top}</text>
    <text x="14" y="${pad + D * S / 2}" class="dir" font-size="${fs * 0.8}">${c.left}</text>
    <text x="${vbW - 14}" y="${pad + D * S / 2}" class="dir" font-size="${fs * 0.8}">${c.right}</text>`;

  $('#plotArea').textContent = `${(W * D).toLocaleString('en-IN')} sq.ft · ${Math.round(W * D / 9)} sq.yds`;
  $('#footprint').textContent = `${(fw * fd).toLocaleString('en-IN')} sq.ft`;
  const tight = bhk === 3 && (fw < 30 || fw * fd < 900);
  $('#roomInfo').innerHTML = tight
    ? '<b>Tight for 3 BHK on one floor</b><span>Rooms get narrow on this plot. Most owners build G+1 here: 2 BHK below, the third bedroom upstairs.</span>'
    : '<b>Tap a room</b><span>to see its size and why it sits there.</span>';
  $('#roomInfo').classList.toggle('warn', tight);
  shareLink();
}
function pickRoom(g) {
  $$('.room', planSvg).forEach(r => r.classList.toggle('sel', r === g));
  const r = plan[+g.dataset.i];
  const info = $('#roomInfo');
  info.innerHTML = '<b></b><span></span>';
  info.firstChild.textContent = `${r.name} · about ${Math.round(r.w)}′ × ${Math.round(r.h)}′ (${Math.round(r.w * r.h)} sq.ft)`;
  info.lastChild.textContent = r.why;
}
planSvg.addEventListener('click', e => { const g = e.target.closest('.room'); if (g) pickRoom(g); });
planSvg.addEventListener('keydown', e => { const g = e.target.closest('.room'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pickRoom(g); } });
[plotW, plotD].forEach(el => el.addEventListener('input', drawPlan));
function segGroup(sel, set) {
  $$(sel + ' button').forEach(b => b.addEventListener('click', () => {
    $$(sel + ' button').forEach(x => x.classList.remove('active'));
    b.classList.add('active'); set(b.dataset.v); drawPlan();
  }));
}
segGroup('#facing', v => facing = v);
segGroup('#bhk', v => bhk = +v);

// "Share my plan": one WhatsApp message with plot, estimate and colour picks
function shareLink() {
  const f = ({ E: 'East', N: 'North', W: 'West', S: 'South' })[facing];
  const text = [
    'My home plan from Green Home Construction:',
    `• Plot: ${plotW.value}′ × ${plotD.value}′, ${f}-facing, ${bhk} BHK`,
    `• Estimate: ${$('#total').textContent} (${$('#floors .active').textContent}, ${pkg.options[pkg.selectedIndex].text.split(' — ')[0]})`,
    `• Colours: walls ${picks.wall}, accent ${picks.accent}, door ${picks.door}`,
    location.href.split('#')[0],
  ].join('\n');
  $('#sharePlan').href = 'https://wa.me/?text=' + encodeURIComponent(text);
}
$('#sharePlan').addEventListener('mouseenter', shareLink);
$('#sharePlan').addEventListener('focus', shareLink);
$('#sharePlan').addEventListener('touchstart', shareLink, { passive: true });
drawPlan();

// =====================================================================
// Portal concept: progress ring fills when it scrolls into view
// =====================================================================
const ringFg = $('#ringFg'), ringPct = $('#ringPct'), RING = 2 * Math.PI * 50, TARGET = 62;
ringFg.style.strokeDasharray = RING;
ringFg.style.strokeDashoffset = RING;
const ringIO = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  ringIO.disconnect();
  ringFg.style.strokeDashoffset = RING * (1 - TARGET / 100);
  if (reduced) { ringPct.textContent = TARGET + '%'; return; }
  const t0 = performance.now();
  const tick = t => { const k = Math.min(1, (t - t0) / 1400); ringPct.textContent = Math.round(TARGET * (1 - (1 - k) ** 3)) + '%'; if (k < 1) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}), { threshold: 0.5 });
ringIO.observe(ringFg);

// =====================================================================
// Site visit date: earliest is tomorrow (local date)
// =====================================================================
const vd = $('#visitDate');
const tm = new Date(); tm.setDate(tm.getDate() + 1);
vd.min = `${tm.getFullYear()}-${String(tm.getMonth() + 1).padStart(2, '0')}-${String(tm.getDate()).padStart(2, '0')}`;
