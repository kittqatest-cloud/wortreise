'use strict';

// Saved progress, keyboard input, screen transitions and shared widgets.

const SAVE_KEY = 'flimmi-wortreise-v1';

function freshState() {
  return {
    words: {}, stages: {}, lessons: {}, games: {}, misses: {}, outfit: 'lei', hits: 0, errors: 0, seconds: 0,
    boxes: {}, visitors: {}, gold: 0, bonus: 0, plan: null, reward: null, articles: { ok: 0, all: 0 },
    settings: { effects: true, voice: true, keyboard: false, shiftNouns: false, unlockAll: false, rest: true, layout: 'qwerty' }
  };
}

function loadState() {
  const base = freshState();
  try {
    const saved = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
    if (saved) return { ...base, ...saved, settings: { ...base.settings, ...saved.settings } };
  } catch (e) { /* storage may be blocked, the game then keeps progress only until it is closed */ }
  return base;
}

let state = loadState();

function save() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (e) { /* see loadState */ }
}

function applySettings() {
  Sound.enabled = state.settings.effects;
  Sound.voiceEnabled = state.settings.voice;
}

// On a German keyboard Y and Z swap places, so they swap fingers too.
function fingerFor(ch) {
  if (state.settings.layout === 'qwertz' && (ch === 'y' || ch === 'z')) return ch === 'y' ? 'l5' : 'r2';
  return FINGER_OF[ch];
}

const sum = (obj) => Object.values(obj).reduce((a, b) => a + b, 0);
const totalStars = () => sum(state.stages) + sum(state.lessons) + sum(state.games) + (state.bonus || 0);
const starsFor = (hits, errors) => {
  const rate = errors / Math.max(1, hits + errors);
  return rate <= 0.06 ? 3 : rate <= 0.18 ? 2 : 1;
};
const starRow = (n, max = 3) => Array.from({ length: max }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('');

const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function el(html) {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}

function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const pick = (a) => a[Math.floor(Math.random() * a.length)];

function timers() {
  const ids = new Set();
  return {
    after(ms, fn) {
      const id = setTimeout(() => { ids.delete(id); fn(); }, ms);
      ids.add(id);
      return id;
    },
    every(ms, fn) {
      const id = setInterval(fn, ms);
      ids.add(id);
      return id;
    },
    cancel(id) { clearTimeout(id); ids.delete(id); },
    clear() { ids.forEach((id) => { clearTimeout(id); clearInterval(id); }); ids.clear(); }
  };
}

// ---------- Screens ----------

let active = null;
let lastKeyAt = 0;
let sessionSeconds = 0;

// A screen is { el, onKey?, onClick?, cleanup?, typing? }.
function go(screen) {
  const root = document.getElementById('app');
  if (active) {
    if (active.cleanup) active.cleanup();
    const old = active.el;
    old.classList.add('leaving');
    setTimeout(() => old.remove(), 450);
  }
  Sound.hush();
  active = screen;
  screen.el.addEventListener('click', (e) => {
    const button = e.target.closest('[data-act]');
    if (!button || active !== screen) return;
    button.blur();
    Sound.unlock();
    if (button.getAttribute('aria-disabled') === 'true') { Sound.oops(); return; }
    Sound.click();
    if (screen.onClick) screen.onClick(button.dataset.act, button);
  });
  root.appendChild(screen.el);
  // A screen may greet once when it opens; the repeat guard in Sound keeps it from nagging.
  if (screen.say) setTimeout(() => { if (active === screen) Sound.speak(screen.say); }, 380);
}

// ---------- Keyboard input ----------

const CODE_CHARS = { Semicolon: 'ö', Quote: 'ä', BracketLeft: 'ü', Minus: 'ß', Comma: ',', Period: '.', Space: ' ' };
const US_PUNCT = { ';': 'ö', ':': 'ö', '\'': 'ä', '"': 'ä', '[': 'ü', '{': 'ü', '-': 'ß', _: 'ß' };

// Turns a KeyboardEvent into the character the child pressed. With a QWERTY keyboard the physical
// key code wins, so it does not matter whether the tablet is set to English, German or Russian.
function readKey(e) {
  if (e.ctrlKey || e.metaKey || e.altKey) return null;
  const key = e.key || '';
  const code = e.code || '';
  if (key === 'Escape') return { type: 'esc' };
  if (key === 'Enter') return { type: 'enter' };
  const qwerty = state.settings.layout === 'qwerty';
  let ch = null;
  if (/^[äöüß]$/i.test(key)) ch = key;
  else if (qwerty && /^Key[A-Z]$/.test(code)) ch = code.slice(3);
  else if (qwerty && CODE_CHARS[code]) ch = CODE_CHARS[code];
  else if (/^[a-z ,.]$/i.test(key)) ch = key;
  else if (US_PUNCT[key]) ch = US_PUNCT[key];
  if (ch === null) return /[Ѐ-ӿ]/.test(key) ? { type: 'cyrillic' } : null;
  const caps = e.getModifierState ? e.getModifierState('CapsLock') : false;
  const upper = e.shiftKey !== caps;
  if (ch !== 'ß') ch = upper ? ch.toUpperCase() : ch.toLowerCase();
  return { type: 'char', ch };
}

window.addEventListener('keydown', (e) => {
  // Text fields (the parents' reward) get their keys as usual.
  if (e.target && e.target.closest && e.target.closest('input[type="text"], textarea')) return;
  const input = readKey(e);
  if (!input || !active) return;
  e.preventDefault();
  if (e.repeat) return;
  lastKeyAt = Date.now();
  Sound.unlock();
  if (input.type === 'cyrillic') { toast('Stell die Tastatur auf Englisch oder Deutsch um 🌐'); return; }
  if (active.onKey) active.onKey(input, e);
});

setInterval(() => {
  if (active && active.typing && Date.now() - lastKeyAt < 20000 && !document.hidden) {
    sessionSeconds++;
    state.seconds++;
    if (state.seconds % 20 === 0) save();
  }
}, 1000);

document.addEventListener('visibilitychange', () => { if (document.hidden) { Sound.hush(); save(); } });

// ---------- Shared widgets ----------

let toastTimer = 0;
function toast(text) {
  let box = document.querySelector('.toast');
  if (!box) {
    box = el('<div class="toast" role="status"></div>');
    document.body.appendChild(box);
  }
  box.textContent = text;
  box.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => box.classList.remove('show'), 3200);
}

function keyboard(onTap) {
  const root = el('<div class="kbd" aria-label="Tastatur"></div>');
  const qwertz = state.settings.layout === 'qwertz';
  KEY_ROWS.forEach((row, index) => {
    const line = el(`<div class="kbd-row row-${index}"></div>`);
    row.forEach((original) => {
      const k = { ...original };
      if (qwertz) {
        if (k.code === 'KeyY') k.ch = 'z';
        if (k.code === 'KeyZ') k.ch = 'y';
        delete k.printed;
      }
      const label = k.label || (k.ch === 'ß' ? 'ß' : k.ch.toUpperCase());
      const cls = ['key', `f-${fingerFor(k.ch)}`, k.off ? 'off' : '', k.bump ? 'bump' : '', k.label ? 'wide' : ''];
      const button = el(`<button type="button" tabindex="-1" class="${cls.join(' ')}" style="--w:${k.wide || 1}">
        <span>${label}</span>${k.printed ? `<small>${k.printed}</small>` : ''}</button>`);
      button.dataset.ch = k.ch;
      button.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        Sound.unlock();
        lastKeyAt = Date.now();
        if (onTap && !k.off && !k.ch.startsWith('shift')) onTap(k.ch);
      });
      line.appendChild(button);
    });
    root.appendChild(line);
  });
  return root;
}

// Lights up the key to press next and the finger that should press it.
// Without an on-screen keyboard (the default) every call does nothing.
function fingerGuide(container) {
  if (!container) return { clear() {}, target() { return ''; }, flash() {} };
  const keyOf = (ch) => [...container.querySelectorAll('.key')].find((k) => k.dataset.ch === ch);
  const fingerOf = (id) => container.querySelector(`.finger[data-finger="${id}"]`);
  const light = (ch) => {
    const key = keyOf(ch);
    const finger = fingerFor(ch);
    if (key) key.classList.add('target');
    const shape = fingerOf(finger);
    if (shape) shape.classList.add('on');
    return finger;
  };
  return {
    clear() { container.querySelectorAll('.target, .finger.on').forEach((n) => n.classList.remove('target', 'on')); },
    target(want, strict) {
      this.clear();
      const lower = want.toLowerCase();
      const finger = light(lower);
      if (strict && want !== lower) light(finger && finger.startsWith('l') ? 'shift-r' : 'shift-l');
      return FINGER_NAMES[finger] || '';
    },
    flash(ch, kind) {
      const key = keyOf(ch.toLowerCase());
      if (!key) return;
      key.classList.remove('good', 'bad');
      void key.offsetWidth;
      key.classList.add(kind);
    }
  };
}

function confetti(host, amount = 70) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const colors = ['#ff6f91', '#ffd54a', '#3ecfb2', '#9b7bff', '#5ec8ff', '#ff9f5a'];
  const layer = el('<div class="confetti" aria-hidden="true"></div>');
  for (let i = 0; i < amount; i++) {
    const bit = document.createElement('i');
    bit.style.cssText = `left:${Math.random() * 100}%;background:${pick(colors)};animation-delay:${Math.random() * 0.7}s;` +
      `animation-duration:${2.2 + Math.random() * 1.8}s;--drift:${(Math.random() - 0.5) * 220}px;--spin:${(Math.random() - 0.5) * 1100}deg;` +
      `border-radius:${Math.random() > 0.6 ? '50%' : '3px'}`;
    layer.appendChild(bit);
  }
  host.appendChild(layer);
  setTimeout(() => layer.remove(), 5000);
}

function sparkle(host, from) {
  const box = host.getBoundingClientRect();
  const at = from.getBoundingClientRect();
  for (let i = 0; i < 5; i++) {
    const s = el('<i class="spark" aria-hidden="true">✦</i>');
    s.style.left = `${at.left - box.left + at.width / 2}px`;
    s.style.top = `${at.top - box.top + at.height / 2}px`;
    s.style.setProperty('--dx', `${(Math.random() - 0.5) * 90}px`);
    s.style.setProperty('--dy', `${-20 - Math.random() * 60}px`);
    s.style.color = pick(['#ffd54a', '#ff6f91', '#fff', '#3ecfb2']);
    host.appendChild(s);
    setTimeout(() => s.remove(), 750);
  }
}

// Shows a short stretching break once ten minutes of typing have passed, then continues.
function restThen(next) {
  if (!state.settings.rest || sessionSeconds < 600) { next(); return; }
  sessionSeconds = 0;
  const screen = {
    el: el(`<section class="screen plain">
      <div class="backdrop">${scene('sky')}</div>
      <div class="panel rest">
        <div class="rest-buddy">${flimmi('happy', state.outfit)}</div>
        <h1>Zeit für eine Pause!</h1>
        <p>Schüttle die Hände. Mach eine Faust und öffne sie. Schau kurz aus dem Fenster.</p>
        <button type="button" class="btn primary" data-act="ok">Ich bin wieder da</button>
      </div>
    </section>`),
    onClick: () => next(),
    onKey: (input) => { if (input.type === 'enter') next(); }
  };
  go(screen);
  Sound.speak(LINES.rest);
}
