'use strict';

// The typing round used by every game, the result screen and the bubble game.

// cfg: { sceneId, title, items, intro?, onBack, onFinish(result) }
// item:
//   target       what has to be typed
//   say          sentence spoken when the item appears (recorded voice)
//   emoji        picture; hidePicture keeps it hidden until the word is done (dictation)
//   article      der/die/das, shown as a coloured chip unless typeArticle (then typed) or options
//   show         'copy' (the model stays above the line), 'flash' (the model hides after a few
//                seconds) or 'blind' (no model: picture and voice only)
//   display      the model text instead of target (Groß oder klein shows it in lower case)
//   after        plain text after the writing line (the noun in Der, die oder das)
//   options      shows der / die / das to choose from
//   strict       capitals need Shift, a missing Shift is only a reminder
//   caseStrict   exact case, a wrong case counts as a mistake
//   key, level   word id for the album and the review boxes, and the stage reached
//   visitor      a surprise guest; finishing it adds the guest to the album
//   label        small line above the word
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
        <div class="label"></div>
        <div class="picture"></div>
        <div class="model"></div>
        <div class="line"><span class="chip"></span><div class="word"></div><span class="after"></span></div>
        <div class="options"></div>
        <div class="tip"></div>
      </div>
    </div>
    <div class="shelf">${items.map(() => '<span class="slot"></span>').join('')}</div>
    ${state.settings.keyboard ? `<div class="deck">
      <div class="hand-wrap">${hand('l')}</div>
      <div class="kbd-slot"></div>
      <div class="hand-wrap">${hand('r')}</div>
    </div>` : ''}
  </section>`);
  view.classList.toggle('no-kbd', !state.settings.keyboard);

  const $ = (s) => view.querySelector(s);
  const card = $('.card');
  const word = $('.word');
  const tip = $('.tip');
  const buddy = $('.buddy-art');
  const bubble = $('.say-bubble');
  if ($('.kbd-slot')) $('.kbd-slot').appendChild(keyboard((ch) => press(ch)));
  const guide = fingerGuide($('.deck'));
  const keyHints = () => state.settings.keyboard;

  let index = 0;
  let pos = 0;
  let wrong = 0;
  let hits = 0;
  let errors = 0;
  let itemErrors = 0;
  let peeked = false;
  let locked = true;
  let moodTimer = 0;
  const perItem = [];

  function mood(name, text = '') {
    buddy.innerHTML = flimmi(name, state.outfit);
    bubble.textContent = text;
    bubble.classList.toggle('show', Boolean(text));
    t.cancel(moodTimer);
    if (name !== 'idle') moodTimer = t.after(1300, () => mood('idle'));
  }

  const caret = () => word.querySelector('.caret');

  function lightKey() {
    const item = items[index];
    guide.target(item.target[pos], item.strict || item.caseStrict);
  }

  // Keyboard hints appear only when the parents switched them on.
  function aim() {
    const item = items[index];
    guide.clear();
    if (keyHints() && item.show !== 'blind') lightKey();
  }

  function render() {
    const item = items[index];
    pos = 0;
    wrong = 0;
    itemErrors = 0;
    peeked = false;
    tip.textContent = '';
    const shown = item.display || item.target;
    const articleLength = item.typeArticle ? item.article.length : 0;
    card.classList.toggle('visitor', Boolean(item.visitor));
    $('.label').textContent = item.visitor ? 'Besuch! Wer ist das?' : (item.label || '');
    $('.picture').innerHTML = item.hidePicture
      ? '<span class="emoji ear">👂</span>'
      : item.emoji
        ? `<span class="emoji">${item.emoji}</span>`
        : `<span class="badges">${[...new Set(item.target.replace(/[ ]/g, '').toLowerCase())].slice(0, 4).map((c) => `<b class="f-${fingerFor(c)}">${c}</b>`).join('')}</span>`;
    const chip = $('.chip');
    const showChip = item.article && !item.typeArticle && !item.options;
    chip.className = `chip ${showChip ? `art-${item.article}` : 'none'}`;
    chip.textContent = showChip ? item.article : '';
    $('.after').textContent = item.after || '';
    $('.options').innerHTML = item.options
      ? ['der', 'die', 'das'].map((a) => `<span class="option art-${a}" data-art="${a}">${a}</span>`).join('')
      : '';
    // The model is written above, like in a copybook; the line below starts empty and fills as she types.
    const model = $('.model');
    model.className = `model ${item.show === 'blind' ? 'none' : ''}`;
    model.style.setProperty('--len', Math.max(shown.length, 7));
    model.innerHTML = articleLength
      ? `<span class="art-${item.article}">${shown.slice(0, articleLength)}</span>${escapeHtml(shown.slice(articleLength))}`
      : escapeHtml(shown);
    if (item.show === 'flash') t.after(3200, () => { if (items[index] === item && !card.classList.contains('won')) model.classList.add('gone'); });
    word.className = 'word';
    word.style.setProperty('--len', Math.max(item.target.length, 7));
    word.innerHTML = '<span class="caret"></span>';
    card.classList.remove('won', 'out');
    card.classList.add('in');
    locked = false;
    aim();
    if (item.visitor) {
      mood('happy', 'Oh!');
      t.after(300, () => Sound.speak(LINES.visitor));
      t.after(2500, () => Sound.speak(item.say));
    } else if (item.say) {
      // The word is said once, when it appears. The child can ask again with 🔊 or Enter.
      t.after(420, () => Sound.speak(item.say));
    }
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
    const clean = itemErrors === 0 && !peeked;
    locked = true;
    guide.clear();
    tip.textContent = '';
    caret().remove();
    $('.model').classList.remove('gone');
    card.classList.add('won');
    if (item.hidePicture) $('.picture').innerHTML = `<span class="emoji">${item.emoji}</span>`;
    if (item.options) {
      view.querySelectorAll('.option').forEach((o) => o.classList.toggle('right', o.dataset.art === item.article));
      state.articles.all++;
      if (itemErrors === 0) state.articles.ok++;
    }
    Sound.word();
    perItem.push({ clean, errors: itemErrors });
    if (item.key) {
      recordWord(item.key, clean);
      if (item.level) state.words[item.key] = Math.max(state.words[item.key] || 0, item.level);
    }
    let talk;
    if (item.visitor) {
      state.visitors[item.visitor] = true;
      mood('happy', 'Neuer Freund!');
      confetti(view, 40);
      talk = true;
      t.after(450, () => Sound.speak(LINES.friend));
    } else {
      // Spoken praise after every second word only, so Flimmi does not chatter after each one.
      const cheer = Sound.cheer();
      talk = index % 2 === 1 && index < items.length - 1;
      mood('happy', cheer);
      if (talk) t.after(450, () => Sound.speak(cheer));
    }
    save();
    view.querySelectorAll('.dots i')[index].classList.add('on');
    t.after(650, flyToShelf);
    t.after(item.visitor ? 2900 : talk ? 1900 : 1500, () => {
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
    cfg.onFinish({ stars: starsFor(hits, errors), hits, errors, perItem, items });
  }

  function miss(ch, message) {
    const item = items[index];
    const want = item.target[pos];
    errors++;
    itemErrors++;
    wrong++;
    const lower = want.toLowerCase();
    state.misses[lower] = (state.misses[lower] || 0) + 1;
    Sound.oops();
    guide.flash(ch, 'bad');
    word.classList.remove('miss');
    void word.offsetWidth;
    word.classList.add('miss');
    mood('oops');
    tip.textContent = message || '';
    if (keyHints()) lightKey();
    // Without a visible model the wanted letter shows itself faintly after three tries, so nobody gets stuck.
    const modelVisible = item.show === 'copy' || (item.show === 'flash' && !$('.model').classList.contains('gone'));
    if (!modelVisible && wrong >= 3) {
      caret().dataset.ghost = want === ' ' ? '␣' : want;
      peeked = true;
    }
  }

  function press(ch) {
    if (locked) return;
    const item = items[index];
    const want = item.target[pos];
    const same = ch.toLowerCase() === want.toLowerCase();

    if (same && item.caseStrict && ch !== want) {
      miss(ch, want === want.toUpperCase() ? 'Groß! Halte ⇧ Shift.' : 'Klein! Ohne Shift.');
      return;
    }
    if (same && item.strict && want !== want.toLowerCase() && ch !== want) {
      tip.textContent = 'Halte ⇧ Shift gedrückt';
      Sound.oops();
      return;
    }
    if (!same) { miss(ch); return; }

    hits++;
    Sound.key(pos);
    guide.flash(want, 'good');
    tip.textContent = '';
    const articleLength = item.typeArticle ? item.article.length : 0;
    const typed = el(`<span class="ch ${pos < articleLength ? `art art-${item.article}` : ''}"></span>`);
    typed.textContent = want;
    caret().before(typed);
    delete caret().dataset.ghost;
    word.classList.remove('miss');
    sparkle(view, typed);
    pos++;
    wrong = 0;
    if (pos >= item.target.length) complete();
    else aim();
  }

  // Read-only view of the round for testing in the browser console.
  view.round = { items, get index() { return index; }, get pos() { return pos; } };

  mood('idle');
  if (cfg.intro) {
    const overlay = el(`<div class="overlay">
      <div class="panel intro">
        <h2>${cfg.intro.title}</h2>
        ${cfg.intro.keys ? `<div class="badges big">${[...cfg.intro.keys].map((c) => `<b class="f-${fingerFor(c)}">${c}</b>`).join('')}</div>` : ''}
        ${cfg.intro.icon ? `<div class="intro-icon">${cfg.intro.icon}</div>` : ''}
        <p>${cfg.intro.note}</p>
        <button type="button" class="btn primary" data-act="start">Los!</button>
        <span class="hint-key">oder Leertaste</span>
      </div>
    </div>`);
    view.appendChild(overlay);
    card.classList.add('out');
    t.after(300, () => Sound.speak(cfg.intro.say || cfg.intro.note));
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

// Stores a finished round, updates the day plan and the reward, then shows the result.
// opts: { kind, store(stars)?, stars, line?, extra?, ...resultScreen cfg }
function roundDone(opts) {
  const before = totalStars();
  if (opts.store) opts.store(opts.stars);
  const events = afterRound(opts.kind, opts.stars);
  save();
  go(resultScreen({ ...opts, before, events }));
}

// cfg: { sceneId, title, stars, icons, before, events, extra?, line?, again, next?, nextLabel?, home }
function resultScreen(cfg) {
  const t = timers();
  const fresh = OUTFITS.filter((o) => o.stars > cfg.before && o.stars <= totalStars());
  const praise = pick(PRAISE);
  const events = cfg.events || {};
  const gift = events.gift
    ? `<div class="gift big-gift"><span class="gift-icon">🎁</span><p>${events.gift.visitor
      ? `Geschenk für heute: <b>${events.gift.visitor[2]} ${events.gift.visitor[0]} ${events.gift.visitor[1]}</b> zieht in dein Album!`
      : 'Geschenk für heute: <b>3 Bonussterne ⭐</b>'}</p></div>`
    : '';
  const reward = events.reward ? `<div class="gift reward-done"><span class="gift-icon">🏆</span><p>Geschafft: <b>${escapeHtml(events.reward)}</b>! Zeig es Mama oder Papa.</p></div>` : '';
  const view = el(`<section class="screen result">
    <div class="backdrop">${scene(cfg.sceneId)}</div>
    <div class="panel party">
      <h1>${praise}</h1>
      <div class="big-stars">${starRow(cfg.stars)}</div>
      ${cfg.extra || ''}
      <div class="parade">${cfg.icons.map((e, i) => `<span style="--i:${i}">${e}</span>`).join('')}</div>
      ${fresh.length ? `<div class="gift">Neu für Flimmi: ${fresh.map((o) => `${o.icon} ${o.title}`).join(', ')}</div>` : ''}
      ${gift}${reward}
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
  t.after(200, () => { Sound.fanfare(); confetti(view, events.gift || events.reward ? 120 : 70); });
  t.after(1500, () => Sound.speak(cfg.line || finishLine(praise)));
  if (events.reward) t.after(4300, () => Sound.speak(LINES.reward));
  else if (events.gift) t.after(4300, () => Sound.speak(LINES.gift));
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
    ${state.settings.keyboard ? '<div class="deck compact"><div class="kbd-slot"></div></div>' : ''}
  </section>`);
  const area = view.querySelector('.sky-area');
  if (view.querySelector('.kbd-slot')) view.querySelector('.kbd-slot').appendChild(keyboard((ch) => press(ch)));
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
      t.after(600, () => roundDone({
        kind: 'bubbles', sceneId: 'sky', title: 'Seifenblasen', stars: starsFor(popped, errors), icons: ['🫧', '✨', '🫧', '✨', '🫧'],
        again: () => go(bubbleScreen(level, back)), home: back
      }));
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
