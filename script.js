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
$('#menuToggle').addEventListener('click', () => nav.classList.toggle('open'));
$$('#nav a').forEach(a => a.addEventListener('click', () => nav.classList.remove('open')));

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
    d.msg && `Details: ${d.msg}`,
  ].filter(Boolean).join('\n');
  const link = $('#waLink');
  link.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
  link.hidden = false;
  $('#quoteForm .form-note').textContent = 'Your message is ready — tap the button above to send it on WhatsApp.';
  link.focus();
});

$('#yr').textContent = new Date().getFullYear();
