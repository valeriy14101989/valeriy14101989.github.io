document.documentElement.classList.add('js');
const still = location.search.includes('still');
const reduce = still || matchMedia('(prefers-reduced-motion: reduce)').matches;
if (still) document.documentElement.classList.add('still');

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
  if (reduce) return;
  const t0 = performance.now(), dur = 1400;
  const step = now => {
    const p = Math.min((now - t0) / dur, 1), v = Math.round(end * (1 - Math.pow(1 - p, 3)));
    el.textContent = v.toLocaleString('en-US') + suf;
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// Hero title: wrap every word so it can rise on its own
(() => {
  const h1 = document.querySelector('h1');
  let n = 0;
  const wrap = node => [...node.childNodes].forEach(ch => {
    if (ch.nodeType === 3) {
      const frag = document.createDocumentFragment();
      ch.textContent.split(/(\s+)/).forEach(part => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.append(part); return; }
        const s = document.createElement('span');
        s.className = 'w'; s.textContent = part; s.style.animationDelay = (0.15 + n++ * 0.07) + 's';
        frag.append(s);
      });
      ch.replaceWith(frag);
    } else if (ch.nodeType === 1) wrap(ch);
  });
  if (!reduce) wrap(h1);
})();

// Reveal on scroll: plays every time a block enters the screen,
// resets once it has fully left, so scrolling back up or down replays it
const io = new IntersectionObserver(es => es.forEach(e => {
  const el = e.target;
  if (e.isIntersecting && e.intersectionRatio >= .12) {
    if (el.classList.contains('in')) return;
    el.classList.add('in');
    el.querySelectorAll('[data-count]').forEach(countUp);
  } else if (!e.isIntersecting) {
    el.classList.remove('in');
  }
}), { threshold: [0, .12] });
document.querySelectorAll('.reveal').forEach(el => {
  const sib = [...el.parentElement.children].filter(x => x.classList.contains('reveal'));
  el.style.transitionDelay = Math.min(sib.indexOf(el), 5) * 90 + 'ms';
  io.observe(el);
});

// Hero text: replay the word-by-word entrance when the hero comes back
const heroCopy = document.querySelector('.hero-copy');
if (heroCopy && !reduce) {
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting) heroCopy.classList.add('play');
    else heroCopy.classList.remove('play');
  }).observe(heroCopy);
} else if (heroCopy) heroCopy.classList.add('play');

document.getElementById('yr').textContent = new Date().getFullYear();
