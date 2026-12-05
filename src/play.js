'use strict';

// The typing round (worlds and finger school), the result screen and the bubble game.

// cfg: { sceneId, title, items, intro?, onBack, onFinish(result) }
// item: { target, say?, emoji?, article?, typeArticle?, hint: 'always'|'later'|'hidden', strict?, key?, level? }
function playScreen(cfg) {
  const t = timers();
  const { items } = cfg;
  const view = el(`<section class="screen play theme-${cfg.sceneId}">
    <div class="backdrop">${scene(cfg.sceneId)}</div>
    <header class="bar">
      <button type="button" class="round" data-act="back" aria-label="Zurück">←</button>
      <div class="bar-title">${cfg.title}</div>
      <div class="dots" aria-label="Fortschritt">${items.map(() => '<i></i>').join('')}</div>
      <button type="button" class="round" data-act="say" aria-label="Noch einmal hören">🔊</button>
    </header>
    <div class="stage">
      <div class="buddy"><div class="say-bubble"></div><div class="buddy-art"></div></div>
      <div class="card">
        <div class="picture"></div>
        <div class="line"><span class="chip"></span><div class="word"></div></div>
        <div class="tip"></div>
      </div>
    </div>
    <div class="shelf">${items.map(() => '<span class="slot"></span>').join('')}</div>
    <div class="deck">
      <div class="hand-wrap">${hand('l')}</div>
      <div class="kbd-slot"></div>
      <div class="hand-wrap">${hand('r')}</div>
    </div>
  </section>`);

  const $ = (s) => view.querySelector(s);
  const card = $('.card');
  const word = $('.word');
  const tip = $('.tip');
  const buddy = $('.buddy-art');
  const bubble = $('.say-bubble');
  $('.kbd-slot').appendChild(keyboard((ch) => press(ch)));
  const guide = fingerGuide($('.deck'));

  let index = 0;
  let pos = 0;
  let wrong = 0;
  let hits = 0;
  let errors = 0;
  let locked = true;
  let hintTimer = 0;
  let moodTimer = 0;

  function mood(name, text = '') {
    buddy.innerHTML = flimmi(name, state.outfit);
    bubble.textContent = text;
    bubble.classList.toggle('show', Boolean(text));
    t.cancel(moodTimer);
    if (name !== 'idle') moodTimer = t.after(1300, () => mood('idle'));
  }

  const tiles = () => word.querySelectorAll('.tile');

  function showHint() {
    const item = items[index];
    const name = guide.target(item.target[pos], item.strict);
    tip.textContent = name;
    const tile = tiles()[pos];
    if (tile) tile.classList.add('peek');
  }

  function aim() {
    const item = items[index];
    t.cancel(hintTimer);
    guide.clear();
    tip.textContent = '';
    tiles().forEach((tile, i) => tile.classList.toggle('current', i === pos));
    if (item.hint === 'always') showHint();
    else hintTimer = t.after(item.hint === 'later' ? 4500 : 9000, showHint);
  }

  function render() {
    const item = items[index];
    pos = 0;
    wrong = 0;
    const articleLength = item.typeArticle ? item.article.length : 0;
    $('.picture').innerHTML = item.emoji
      ? `<span class="emoji">${item.emoji}</span>`
      : `<span class="badges">${[...new Set(item.target.replace(/[ ]/g, '').toLowerCase())].slice(0, 4).map((c) => `<b class="f-${fingerFor(c)}">${c}</b>`).join('')}</span>`;
    const chip = $('.chip');
    chip.className = `chip ${item.article && !item.typeArticle ? `art-${item.article}` : 'none'}`;
    chip.textContent = item.article && !item.typeArticle ? item.article : '';
    word.className = `word ${item.hint === 'hidden' ? 'blind' : ''}`;
    word.style.setProperty('--len', Math.max(item.target.length, 6));
    word.innerHTML = [...item.target].map((c, i) => {
      const cls = ['tile', c === ' ' ? 'space' : '', i < articleLength ? `art art-${item.article}` : ''];
      return `<span class="${cls.join(' ')}"><b>${c === ' ' ? '␣' : c}</b></span>`;
    }).join('');
    card.classList.remove('won', 'out');
    card.classList.add('in');
    locked = false;
    aim();
    // The word is said once, when it appears. The child can ask again with 🔊 or Enter.
    if (item.say) t.after(420, () => Sound.speak(item.say));
    const next = items[index + 1];
    if (next && next.say) Sound.preload([next.say]);
  }

  function flyToShelf() {
    const slot = view.querySelectorAll('.slot')[index];
    const from = $('.picture').getBoundingClientRect();
    const to = slot.getBoundingClientRect();
    const box = view.getBoundingClientRect();
    const icon = items[index].emoji || '⭐';
    const flyer = el(`<span class="flyer" aria-hidden="true">${icon}</span>`);
    flyer.style.left = `${from.left - box.left + from.width / 2}px`;
    flyer.style.top = `${from.top - box.top + from.height / 2}px`;
    view.appendChild(flyer);
    const dx = to.left + to.width / 2 - (from.left + from.width / 2);
    const dy = to.top + to.height / 2 - (from.top + from.height / 2);
    const land = () => {
      flyer.remove();
      slot.innerHTML = `<span>${icon}</span>`;
      slot.classList.add('filled');
    };
    if (!flyer.animate) { land(); return; }
    flyer.animate([
      { transform: 'translate(-50%,-50%) scale(1.5)' },
      { transform: `translate(calc(-50% + ${dx * 0.5}px), calc(-50% + ${dy * 0.5 - 110}px)) scale(1.8) rotate(-12deg)`, offset: 0.5 },
      { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(1) rotate(0deg)` }
    ], { duration: 850, easing: 'cubic-bezier(.45,.05,.35,1)', fill: 'forwards' }).onfinish = land;
  }

  function complete() {
    const item = items[index];
    locked = true;
    t.cancel(hintTimer);
    guide.clear();
    tip.textContent = '';
    tiles().forEach((tile) => tile.classList.remove('current'));
    card.classList.add('won');
    Sound.word();
    // Spoken praise after every second word only, so Flimmi does not chatter after each one.
    const cheer = Sound.cheer();
    const talk = index % 2 === 1 && index < items.length - 1;
    mood('happy', cheer);
    if (talk) t.after(450, () => Sound.speak(cheer));
    if (item.key) state.words[item.key] = Math.max(state.words[item.key] || 0, item.level);
    save();
    view.querySelectorAll('.dots i')[index].classList.add('on');
    t.after(650, flyToShelf);
    t.after(talk ? 1900 : 1500, () => {
      card.classList.remove('in');
      card.classList.add('out');
      t.after(280, () => {
        index++;
        if (index < items.length) render();
        else finish();
      });
    });
  }

  function finish() {
    state.hits += hits;
    state.errors += errors;
    save();
    cfg.onFinish({ stars: starsFor(hits, errors), hits, errors });
  }

  function press(ch) {
    if (locked) return;
    const item = items[index];
    const want = item.target[pos];
    const same = ch.toLowerCase() === want.toLowerCase();
    const needsShift = item.strict && want !== want.toLowerCase();
    const tile = tiles()[pos];

    if (same && needsShift && ch !== want) {
      guide.target(want, true);
      tip.textContent = 'Halte ⇧ Shift gedrückt';
      Sound.oops();
      return;
    }
    if (same) {
      hits++;
      Sound.key(pos);
      guide.flash(want, 'good');
      tile.classList.remove('current', 'peek', 'miss');
      tile.classList.add('done');
      sparkle(view, tile);
      pos++;
      wrong = 0;
      if (pos >= item.target.length) complete();
      else aim();
      return;
    }
    errors++;
    wrong++;
    const lower = want.toLowerCase();
    state.misses[lower] = (state.misses[lower] || 0) + 1;
    Sound.oops();
    guide.flash(ch, 'bad');
    tile.classList.remove('miss');
    void tile.offsetWidth;
    tile.classList.add('miss');
    mood('oops');
    if (item.hint !== 'hidden' || wrong >= 2) {
      t.cancel(hintTimer);
      showHint();
    }
  }

  mood('idle');
  if (cfg.intro) {
    const overlay = el(`<div class="overlay">
      <div class="panel intro">
        <h2>${cfg.intro.title}</h2>
        ${cfg.intro.keys ? `<div class="badges big">${[...cfg.intro.keys].map((c) => `<b class="f-${fingerFor(c)}">${c}</b>`).join('')}</div>` : ''}
        <p>${cfg.intro.note}</p>
        <button type="button" class="btn primary" data-act="start">Los!</button>
        <span class="hint-key">oder Leertaste</span>
      </div>
    </div>`);
    view.appendChild(overlay);
    card.classList.add('out');
    t.after(300, () => Sound.speak(cfg.intro.note));
  } else {
    t.after(250, render);
  }

  function start() {
    const overlay = view.querySelector('.overlay');
    if (!overlay) return;
    overlay.remove();
    Sound.hush();
    render();
  }

  return {
    el: view,
    typing: true,
    cleanup: () => { t.clear(); save(); },
    onClick(act) {
      if (act === 'back') cfg.onBack();
      else if (act === 'say') {
        const item = items[Math.min(index, items.length - 1)];
        Sound.speak(item.say || letterSay(item.target[Math.min(pos, item.target.length - 1)]), true);
      }
      else if (act === 'start') start();
    },
    onKey(input) {
      if (input.type === 'esc') { cfg.onBack(); return; }
      if (view.querySelector('.overlay')) {
        if (input.type === 'enter' || input.ch === ' ') start();
        return;
      }
      if (input.type === 'enter') this.onClick('say');
      else if (input.type === 'char') press(input.ch);
    }
  };
}

// cfg: { sceneId, title, stars, icons, before, again, next?, nextLabel?, home }
function resultScreen(cfg) {
  const t = timers();
  const fresh = OUTFITS.filter((o) => o.stars > cfg.before && o.stars <= totalStars());
  const praise = pick(PRAISE);
  const view = el(`<section class="screen result">
    <div class="backdrop">${scene(cfg.sceneId)}</div>
    <div class="panel party">
      <h1>${praise}</h1>
      <div class="big-stars">${starRow(cfg.stars)}</div>
      <div class="parade">${cfg.icons.map((e, i) => `<span style="--i:${i}">${e}</span>`).join('')}</div>
      ${fresh.length ? `<div class="gift">Neu für Flimmi: ${fresh.map((o) => `${o.icon} ${o.title}`).join(', ')}</div>` : ''}
      <div class="actions">
        <button type="button" class="btn" data-act="home">Zur Karte</button>
        <button type="button" class="btn" data-act="again">Noch einmal</button>
        ${cfg.next ? `<button type="button" class="btn primary" data-act="next">${cfg.nextLabel}</button>` : ''}
      </div>
    </div>
    <div class="result-buddy">${flimmi('happy', fresh.length ? fresh[fresh.length - 1].id : state.outfit)}</div>
  </section>`);
  if (fresh.length) { state.outfit = fresh[fresh.length - 1].id; save(); }
  let ready = false;
  t.after(1400, () => { ready = true; });
  t.after(200, () => { Sound.fanfare(); confetti(view); });
  t.after(1500, () => Sound.speak(finishLine(praise)));
  const run = (act) => {
    if (act === 'home') restThen(cfg.home);
    else if (act === 'again') restThen(cfg.again);
    else if (act === 'next') restThen(cfg.next);
  };
  return {
    el: view,
    cleanup: () => t.clear(),
    onClick: run,
    onKey(input) {
      if (!ready) return;
      if (input.type === 'enter') run(cfg.next ? 'next' : 'home');
      if (input.type === 'esc') run('home');
    }
  };
}

const BUBBLE_LEVELS = [
  { n: 1, title: 'Grundreihe', keys: 'asdfghjkl', seconds: 15 },
  { n: 2, title: 'Plus obere Reihe', keys: 'asdfghjklqwertyuiop', seconds: 13 },
  { n: 3, title: 'Alle Buchstaben', keys: 'abcdefghijklmnopqrstuvwxyzäöü', seconds: 11 }
];
const BUBBLE_GOAL = 20;

function bubbleScreen(level, back) {
  const t = timers();
  const view = el(`<section class="screen bubbles">
    <div class="backdrop">${scene('sky')}</div>
    <header class="bar">
      <button type="button" class="round" data-act="back" aria-label="Zurück">←</button>
      <div class="bar-title">Seifenblasen</div>
      <div class="meter" aria-label="Geplatzte Blasen"><i></i></div>
      <div class="count">0 / ${BUBBLE_GOAL}</div>
    </header>
    <div class="sky-area"></div>
    <div class="deck compact"><div class="kbd-slot"></div></div>
  </section>`);
  const area = view.querySelector('.sky-area');
  view.querySelector('.kbd-slot').appendChild(keyboard((ch) => press(ch)));
  const guide = fingerGuide(view.querySelector('.deck'));
  let live = [];
  let popped = 0;
  let errors = 0;
  let over = false;
  let last = performance.now();
  let sinceSpawn = 99;
  let frame = 0;

  function spawn() {
    const used = new Set(live.map((b) => b.ch));
    const choices = [...level.keys].filter((c) => !used.has(c));
    const ch = pick(choices);
    const node = el(`<button type="button" tabindex="-1" class="soap f-${fingerFor(ch)}"><b>${ch.toUpperCase()}</b></button>`);
    const bubble = { ch, node, y: 0, x: 8 + Math.random() * 84, phase: Math.random() * 6 };
    node.addEventListener('pointerdown', (e) => { e.preventDefault(); Sound.unlock(); press(ch); });
    area.appendChild(node);
    live.push(bubble);
  }

  function tick(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    sinceSpawn += dt;
    if (!over && live.length < 5 && (sinceSpawn > 2.1 || live.length === 0)) { spawn(); sinceSpawn = 0; }
    const height = area.clientHeight;
    live.forEach((b) => {
      b.y += dt / level.seconds;
      b.node.style.left = `${b.x + Math.sin(now / 900 + b.phase) * 2.4}%`;
      b.node.style.transform = `translate(-50%, ${height - b.y * (height + 100)}px)`;
    });
    live.filter((b) => b.y >= 1).forEach((b) => b.node.remove());
    live = live.filter((b) => b.y < 1);
    frame = requestAnimationFrame(tick);
  }

  function press(ch) {
    if (over) return;
    const lower = ch.toLowerCase();
    const hit = live.filter((b) => b.ch === lower).sort((a, b) => b.y - a.y)[0];
    if (!hit) {
      errors++;
      guide.flash(lower, 'bad');
      Sound.oops();
      return;
    }
    popped++;
    live = live.filter((b) => b !== hit);
    guide.flash(lower, 'good');
    Sound.pop();
    Sound.key(popped);
    sparkle(view, hit.node);
    hit.node.classList.add('popped');
    t.after(320, () => hit.node.remove());
    view.querySelector('.count').textContent = `${popped} / ${BUBBLE_GOAL}`;
    view.querySelector('.meter i').style.width = `${(popped / BUBBLE_GOAL) * 100}%`;
    if (popped >= BUBBLE_GOAL) {
      over = true;
      state.hits += popped;
      state.errors += errors;
      save();
      const before = totalStars();
      t.after(600, () => go(resultScreen({
        sceneId: 'sky', title: 'Seifenblasen', stars: starsFor(popped, errors), icons: ['🫧', '✨', '🫧', '✨', '🫧'], before,
        again: () => go(bubbleScreen(level, back)), home: back
      })));
    }
  }

  frame = requestAnimationFrame(tick);
  return {
    el: view,
    typing: true,
    cleanup: () => { t.clear(); cancelAnimationFrame(frame); },
    onClick(act) { if (act === 'back') back(); },
    onKey(input) {
      if (input.type === 'esc') back();
      else if (input.type === 'char') press(input.ch);
    }
  };
}
