document.documentElement.classList.add('js');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Theme toggle (saved in the browser)
document.getElementById('themeBtn').addEventListener('click', () => {
  const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = t;
  try { localStorage.setItem('theme', t); } catch (e) {}
});

// Email is assembled on click, so simple spam bots can't read it from the page
const mail = document.getElementById('mail');
mail.addEventListener('click', e => {
  const b = mail.querySelector('b');
  const addr = b.dataset.u + '@' + b.dataset.d;
  if (mail.getAttribute('href').startsWith('mailto:')) return;
  e.preventDefault();
  b.textContent = addr;
  mail.href = 'mailto:' + addr;
});

// Count-up numbers in the hero card
function countUp(el) {
  const end = +el.dataset.count, suf = el.dataset.suffix || '';
  if (reduce || location.search.includes('still')) return;
  const t0 = performance.now(), dur = 1400;
  const step = now => {
    const p = Math.min((now - t0) / dur, 1), v = Math.round(end * (1 - Math.pow(1 - p, 3)));
    el.textContent = v.toLocaleString('en-US') + suf;
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// Reveal on scroll
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('in');
  e.target.querySelectorAll('[data-count]').forEach(countUp);
  io.unobserve(e.target);
}), { threshold: .12 });
document.querySelectorAll('.reveal').forEach((el, i) => {
  el.style.transitionDelay = (i % 3) * 70 + 'ms';
  io.observe(el);
});

document.getElementById('yr').textContent = new Date().getFullYear();
