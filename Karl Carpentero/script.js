// ===== Portfolio interactions (vanilla JavaScript) =====
document.documentElement.classList.add('js');

const toggle = document.getElementById('navToggle');
const menu = document.getElementById('navMenu');
const navLinks = menu.querySelectorAll('a');

// Mobile menu: open and close
function setMenu(open) {
  menu.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}
toggle.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
navLinks.forEach(link => link.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

// Active link follows the section in view
const sections = document.querySelectorAll('main section[id]');
const linkFor = id => menu.querySelector('a[href="#' + id + '"]');

if ('IntersectionObserver' in window) {
  const navObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      navLinks.forEach(l => l.classList.remove('active'));
      const link = linkFor(entry.target.id);
      if (link) link.classList.add('active');
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  sections.forEach(s => navObserver.observe(s));

  // Reveal sections once as they scroll into view
  const revealObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });
  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));
} else {
  document.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
}

// Footer year
document.getElementById('year').textContent = new Date().getFullYear();

// ===== Calculator demo (Projects section) =====
(function () {
  const calc = document.getElementById('calc');
  if (!calc) return;
  const display = calc.querySelector('.calc-display');
  const history = calc.querySelector('.calc-history');
  const symbols = { '+': '+', '-': '\u2212', '*': '\u00d7', '/': '\u00f7' };
  let current = '0', previous = null, operator = null, fresh = false;

  function show() {
    display.textContent = current;
    history.textContent = previous !== null ? previous + ' ' + symbols[operator] : '';
  }

  function calculate(a, b, op) {
    a = parseFloat(a); b = parseFloat(b);
    let result;
    if (op === '+') result = a + b;
    else if (op === '-') result = a - b;
    else if (op === '*') result = a * b;
    else result = b === 0 ? NaN : a / b;
    return isFinite(result) ? String(parseFloat(result.toPrecision(12))) : 'Error';
  }

  function press(key) {
    if (current === 'Error') { current = '0'; previous = null; operator = null; fresh = false; }

    if (key >= '0' && key <= '9') {
      if (fresh) { current = key; fresh = false; }
      else if (current.length < 12) current = current === '0' ? key : current + key;
    } else if (key === '.') {
      if (fresh) { current = '0.'; fresh = false; }
      else if (!current.includes('.')) current += '.';
    } else if (key === 'C') {
      current = '0'; previous = null; operator = null; fresh = false;
    } else if (key === 'back') {
      current = (!fresh && current.length > 1) ? current.slice(0, -1) : '0';
    } else if (key === '=') {
      if (operator !== null) {
        current = calculate(previous, current, operator);
        previous = null; operator = null; fresh = true;
      }
    } else if (symbols[key]) {
      if (operator !== null && fresh) { operator = key; }   // changed my mind: swap operator
      else {
        if (operator !== null) current = calculate(previous, current, operator);
        if (current === 'Error') { previous = null; operator = null; fresh = true; }
        else { previous = current; operator = key; fresh = true; }
      }
    }
    show();
  }

  calc.addEventListener('click', e => {
    const btn = e.target.closest('button[data-key]');
    if (btn) press(btn.dataset.key);
  });

  // Keyboard works while focus is inside the calculator
  calc.addEventListener('keydown', e => {
    let key = e.key;
    if (key === 'Enter' && e.target.tagName !== 'BUTTON') key = '=';
    if (key === 'Backspace') key = 'back';
    if (key === 'Escape') key = 'C';
    if (/^[0-9.+\-*\/=]$/.test(key) || key === 'back' || key === 'C') {
      e.preventDefault();
      press(key);
    }
  });
})();
