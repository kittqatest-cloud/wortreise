'use strict';

// Menus: title, map, world, finger school, album, wardrobe and the parent panel.

const wordKey = (world, noun) => `${world.id}:${noun}`;

function pickWords(world, stage) {
  const maxLength = stage === 1 ? 5 : stage === 2 ? 9 : 99;
  const pool = world.words.filter(([, noun]) => noun.length <= maxLength);
  const known = ([, noun]) => state.words[wordKey(world, noun)] || 0;
  return shuffle(pool).sort((a, b) => known(a) - known(b)).slice(0, WORDS_PER_ROUND);
}

function startStage(world, stage) {
  const words = pickWords(world, stage);
  const items = words.map(([article, noun, emoji]) => {
    const typeArticle = stage === 3;
    return {
      target: typeArticle ? `${article} ${noun}` : noun,
      say: `${article} ${noun}`,
      emoji, article, typeArticle,
      hint: stage === 1 ? 'always' : stage === 2 ? 'later' : 'hidden',
      strict: stage === 3 && state.settings.shiftNouns,
      key: wordKey(world, noun),
      level: stage
    };
  });
  go(playScreen({
    sceneId: world.id,
    title: `${world.title} ${'★'.repeat(stage)}`,
    items,
    onBack: () => go(worldScreen(world)),
    onFinish: ({ stars }) => {
      const before = totalStars();
      const id = `${world.id}:${stage}`;
      state.stages[id] = Math.max(state.stages[id] || 0, stars);
      save();
      go(resultScreen({
        sceneId: world.id, title: world.title, stars, before,
        icons: items.map((i) => i.emoji),
        again: () => startStage(world, stage),
        next: stage < 3 ? () => startStage(world, stage + 1) : null,
        nextLabel: 'Nächste Stufe',
        home: () => go(mapScreen())
      }));
    }
  }));
}

function lessonItems(lesson) {
  const withWord = (w) => ({ target: w, say: w, hint: 'always', strict: Boolean(lesson.shift) });
  if (lesson.shift) return shuffle(lesson.words).slice(0, 6).map(withWord);
  const fresh = [...lesson.keys];
  const learned = [...LESSONS.slice(0, lesson.id).map((l) => l.keys).join('')];
  const drills = fresh.map((c) => c.repeat(3));
  drills.push(fresh.length === 2 ? fresh[0] + fresh[1] + fresh[0] + fresh[1] : fresh.join(''));
  const mixes = lesson.words.length ? 2 : 5;
  for (let i = 0; i < mixes; i++) drills.push(shuffle([pick(fresh), pick(fresh), pick(learned), pick(learned)]).join(''));
  const drillItems = drills.map((d) => ({ target: d, hint: 'always' }));
  return drillItems.concat(shuffle(lesson.words).slice(0, 5).map(withWord));
}

function startLesson(lesson) {
  const items = lessonItems(lesson);
  go(playScreen({
    sceneId: 'sky',
    title: `Fingerschule ${lesson.id}: ${lesson.title}`,
    items,
    intro: { title: lesson.title, keys: lesson.keys, note: lesson.note },
    onBack: () => go(schoolScreen()),
    onFinish: ({ stars }) => {
      const before = totalStars();
      state.lessons[lesson.id] = Math.max(state.lessons[lesson.id] || 0, stars);
      save();
      const next = LESSONS.find((l) => l.id === lesson.id + 1);
      go(resultScreen({
        sceneId: 'sky', title: lesson.title, stars, before,
        icons: ['🌟', '🎈', '🌸', '🎀', '🌟'],
        again: () => startLesson(lesson),
        next: next ? () => startLesson(next) : null,
        nextLabel: 'Nächste Lektion',
        home: () => go(schoolScreen())
      }));
    }
  }));
}

function titleScreen() {
  const view = el(`<section class="screen title">
    <div class="backdrop">${scene('sky')}</div>
    <div class="hero">
      <div class="hero-buddy">${flimmi('idle', state.outfit)}</div>
      <h1><span>Flimmis</span> Wortreise</h1>
      <button type="button" class="btn primary huge" data-act="start">Los geht’s!</button>
      <p class="kbd-check">Drücke eine Taste, um die Tastatur zu prüfen</p>
    </div>
  </section>`);
  const start = () => {
    Sound.unlock();
    go(mapScreen());
    Sound.speak(LINES.hello);
  };
  return {
    el: view,
    onClick: start,
    onKey(input) {
      if (input.type === 'enter' || input.ch === ' ') { start(); return; }
      const check = view.querySelector('.kbd-check');
      if (input.type === 'char') {
        Sound.key(Math.floor(Math.random() * 8));
        check.textContent = `Tastatur verbunden ✓  (${input.ch.toUpperCase()})  Weiter mit der Leertaste`;
        check.classList.add('ok');
      }
    }
  };
}

function mapScreen() {
  const worldStars = (w) => STAGES.reduce((n, s) => n + (state.stages[`${w.id}:${s.n}`] || 0), 0);
  const view = el(`<section class="screen map">
    <div class="backdrop">${scene('sky')}</div>
    <header class="bar">
      <button type="button" class="round buddy-button" data-act="wardrobe" aria-label="Flimmi anziehen">${flimmi('idle', state.outfit)}</button>
      <h1>Flimmis Wortreise</h1>
      <div class="star-count" aria-label="Sterne">⭐ ${totalStars()}</div>
      <button type="button" class="round" data-act="album" aria-label="Sticker-Album">📒</button>
      <button type="button" class="round" data-act="full" aria-label="Vollbild">⛶</button>
    </header>
    <div class="scroll">
      <div class="worlds">
        ${WORLDS.map((w, i) => `
          <button type="button" class="world" data-act="world:${w.id}" style="--tint:${w.tint};--i:${i}">
            <span class="world-art">${scene(w.id, '150 40 900 560')}</span>
            <span class="world-icon">${w.icon}</span>
            <span class="world-name">${w.title}</span>
            <span class="mini-stars">${starRow(worldStars(w), 9)}</span>
          </button>`).join('')}
      </div>
      <div class="extras">
        <button type="button" class="extra school" data-act="school"><span>✋</span><b>Fingerschule</b><em>${Object.keys(state.lessons).length} / ${LESSONS.length}</em></button>
        <button type="button" class="extra soap-link" data-act="bubbles"><span>🫧</span><b>Seifenblasen</b><em>Finde die Taste</em></button>
        <button type="button" class="extra parents" aria-label="Для родителей: удерживайте"><span>⚙️</span><b>Для родителей</b><em>удерживайте</em></button>
      </div>
    </div>
  </section>`);

  // The parent panel opens only after holding the button, so a child does not wander in by accident.
  const parents = view.querySelector('.parents');
  let hold = 0;
  const release = () => { clearTimeout(hold); parents.classList.remove('holding'); };
  parents.addEventListener('pointerdown', () => {
    parents.classList.add('holding');
    hold = setTimeout(() => { release(); go(parentScreen()); }, 1300);
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => parents.addEventListener(ev, release));
  parents.addEventListener('contextmenu', (e) => e.preventDefault());

  return {
    el: view,
    cleanup: release,
    onClick(act) {
      if (act.startsWith('world:')) go(worldScreen(WORLDS.find((w) => w.id === act.slice(6))));
      else if (act === 'school') go(schoolScreen());
      else if (act === 'bubbles') go(bubbleMenu());
      else if (act === 'album') go(albumScreen(WORLDS[0].id));
      else if (act === 'wardrobe') go(wardrobeScreen());
      else if (act === 'full') {
        const root = document.documentElement;
        if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
        else if (root.requestFullscreen) root.requestFullscreen().catch(() => toast('Vollbild geht hier nicht'));
        else toast('Vollbild geht hier nicht');
      }
    }
  };
}

function worldScreen(world) {
  const open = (n) => state.settings.unlockAll || n === 1 || Boolean(state.stages[`${world.id}:${n - 1}`]);
  const collected = world.words.filter(([, noun]) => state.words[wordKey(world, noun)]).length;
  const view = el(`<section class="screen world-view">
    <div class="backdrop">${scene(world.id)}</div>
    <header class="bar">
      <button type="button" class="round" data-act="back" aria-label="Zurück">←</button>
      <div class="bar-title">${world.icon} ${world.title}</div>
      <button type="button" class="pill" data-act="album">📒 ${collected} / ${world.words.length}</button>
    </header>
    <div class="world-body">
      <div class="world-buddy"><div class="say-bubble show">${world.intro}</div>${flimmi('idle', state.outfit)}</div>
      <div class="stages">
        ${STAGES.map((s) => `
          <button type="button" class="stage-card" data-act="stage:${s.n}" aria-disabled="${!open(s.n)}" style="--tint:${world.tint};--i:${s.n}">
            <span class="num">${open(s.n) ? s.n : '🔒'}</span>
            <b>${s.title}</b>
            <em>${s.text}</em>
            <span class="mini-stars">${starRow(state.stages[`${world.id}:${s.n}`] || 0)}</span>
          </button>`).join('')}
      </div>
    </div>
  </section>`);
  const choose = (n) => { if (open(n)) startStage(world, n); };
  return {
    el: view,
    say: world.intro,
    onClick(act) {
      if (act === 'back') go(mapScreen());
      else if (act === 'album') go(albumScreen(world.id));
      else if (act.startsWith('stage:')) choose(Number(act.slice(6)));
    },
    onKey(input) {
      if (input.type === 'esc') go(mapScreen());
      if (input.type === 'enter') choose(STAGES.map((s) => s.n).filter(open).pop());
    }
  };
}

function schoolScreen() {
  const open = (id) => state.settings.unlockAll || id === 1 || Boolean(state.lessons[id - 1]);
  const current = LESSONS.find((l) => !state.lessons[l.id]);
  const view = el(`<section class="screen school-view">
    <div class="backdrop">${scene('sky')}</div>
    <header class="bar">
      <button type="button" class="round" data-act="back" aria-label="Zurück">←</button>
      <div class="bar-title">✋ Fingerschule</div>
    </header>
    <div class="scroll">
      <div class="lessons">
        ${LESSONS.map((l) => `
          <button type="button" class="lesson ${current && current.id === l.id ? 'current' : ''}" data-act="lesson:${l.id}" aria-disabled="${!open(l.id)}">
            <span class="lesson-keys">${l.shift ? '<b class="f-l5">⇧</b>' : [...l.keys].map((c) => `<b class="f-${fingerFor(c)}">${c}</b>`).join('')}</span>
            <em>${open(l.id) ? `Lektion ${l.id}` : '🔒'}</em>
            <span class="mini-stars">${starRow(state.lessons[l.id] || 0)}</span>
          </button>`).join('')}
      </div>
    </div>
  </section>`);
  return {
    el: view,
    onClick(act) {
      if (act === 'back') go(mapScreen());
      else if (act.startsWith('lesson:')) startLesson(LESSONS.find((l) => l.id === Number(act.slice(7))));
    },
    onKey(input) {
      if (input.type === 'esc') go(mapScreen());
      if (input.type === 'enter') startLesson(current || LESSONS[0]);
    }
  };
}

function bubbleMenu() {
  const view = el(`<section class="screen school-view">
    <div class="backdrop">${scene('sky')}</div>
    <header class="bar">
      <button type="button" class="round" data-act="back" aria-label="Zurück">←</button>
      <div class="bar-title">🫧 Seifenblasen</div>
    </header>
    <div class="world-body">
      <div class="world-buddy"><div class="say-bubble show">${LINES.bubbles}</div>${flimmi('happy', state.outfit)}</div>
      <div class="stages">
        ${BUBBLE_LEVELS.map((l) => `
          <button type="button" class="stage-card" data-act="level:${l.n}" style="--tint:#5b8def;--i:${l.n}">
            <span class="num">${l.n}</span><b>${l.title}</b>
          </button>`).join('')}
      </div>
    </div>
  </section>`);
  const start = (n) => go(bubbleScreen(BUBBLE_LEVELS[n - 1], () => go(bubbleMenu())));
  return {
    el: view,
    say: LINES.bubbles,
    onClick(act) {
      if (act === 'back') go(mapScreen());
      else if (act.startsWith('level:')) start(Number(act.slice(6)));
    },
    onKey(input) {
      if (input.type === 'esc') go(mapScreen());
      if (input.type === 'enter') start(1);
    }
  };
}

function albumScreen(worldId) {
  const world = WORLDS.find((w) => w.id === worldId);
  const view = el(`<section class="screen album">
    <div class="backdrop">${scene(world.id)}</div>
    <header class="bar">
      <button type="button" class="round" data-act="back" aria-label="Zurück">←</button>
      <div class="bar-title">📒 Mein Album</div>
      <div class="tabs">${WORLDS.map((w) => `<button type="button" class="tab ${w.id === worldId ? 'on' : ''}" data-act="tab:${w.id}" aria-label="${w.title}">${w.icon}</button>`).join('')}</div>
    </header>
    <div class="scroll">
      <div class="page">
        <h2>${world.title}</h2>
        <div class="stickers">
          ${world.words.map(([article, noun, emoji], i) => {
            const level = state.words[wordKey(world, noun)] || 0;
            return level
              ? `<button type="button" class="sticker" data-act="word:${i}" style="--tilt:${((i * 37) % 7) - 3}deg"><span class="emoji">${emoji}</span><span class="label art-${article}"><small>${article}</small> ${noun}</span><span class="mini-stars">${starRow(level)}</span></button>`
              : `<div class="sticker empty"><span class="emoji">${emoji}</span><span class="label">?</span></div>`;
          }).join('')}
        </div>
      </div>
    </div>
  </section>`);
  return {
    el: view,
    say: worldId === WORLDS[0].id ? LINES.album : '',
    onClick(act, button) {
      if (act === 'back') go(mapScreen());
      else if (act.startsWith('tab:')) go(albumScreen(act.slice(4)));
      else if (act.startsWith('word:')) {
        const [article, noun] = world.words[Number(act.slice(5))];
        Sound.speak(`${article} ${noun}`, true);
        button.classList.remove('wiggle');
        void button.offsetWidth;
        button.classList.add('wiggle');
      }
    },
    onKey(input) { if (input.type === 'esc') go(mapScreen()); }
  };
}

function wardrobeScreen() {
  const stars = totalStars();
  const has = (o) => state.settings.unlockAll || stars >= o.stars;
  const view = el(`<section class="screen school-view">
    <div class="backdrop">${scene('sky')}</div>
    <header class="bar">
      <button type="button" class="round" data-act="back" aria-label="Zurück">←</button>
      <div class="bar-title">Flimmis Kleiderschrank</div>
      <div class="star-count">⭐ ${stars}</div>
    </header>
    <div class="scroll">
      <div class="wardrobe">
        <div class="mirror">${flimmi('happy', state.outfit)}</div>
        <div class="outfits">
          ${OUTFITS.map((o) => `
            <button type="button" class="outfit ${state.outfit === o.id ? 'on' : ''}" data-act="wear:${o.id}" aria-disabled="${!has(o)}">
              <span>${has(o) ? o.icon : '🔒'}</span><b>${o.title}</b><em>${has(o) ? '' : `ab ⭐ ${o.stars}`}</em>
            </button>`).join('')}
        </div>
      </div>
    </div>
  </section>`);
  return {
    el: view,
    say: LINES.wardrobe,
    onClick(act) {
      if (act === 'back') go(mapScreen());
      else if (act.startsWith('wear:')) {
        state.outfit = act.slice(5);
        save();
        view.querySelector('.mirror').innerHTML = flimmi('happy', state.outfit);
        view.querySelectorAll('.outfit').forEach((b) => b.classList.toggle('on', b.dataset.act === act));
      }
    },
    onKey(input) { if (input.type === 'esc') go(mapScreen()); }
  };
}

function parentScreen() {
  const s = state.settings;
  const toggle = (id, text) => `<label class="toggle"><input type="checkbox" id="set-${id}" data-set="${id}" ${s[id] ? 'checked' : ''}><span>${text}</span></label>`;
  const allWords = WORLDS.reduce((n, w) => n + w.words.length, 0);
  const accuracy = state.hits ? Math.round((state.hits / (state.hits + state.errors)) * 100) : null;
  const hard = Object.entries(state.misses).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const view = el(`<section class="screen parent" lang="ru">
    <header class="bar">
      <button type="button" class="round" data-act="back" aria-label="Назад">←</button>
      <div class="bar-title">Для родителей</div>
    </header>
    <div class="scroll">
      <div class="sheet">
        <section>
          <h3>Настройки</h3>
          ${toggle('effects', 'Звуки')}
          ${toggle('voice', 'Немецкий голос читает слова')}
          ${toggle('shiftNouns', 'На уровне «Aus dem Kopf» требовать заглавную букву через Shift')}
          ${toggle('unlockAll', 'Открыть все уровни, уроки и наряды')}
          ${toggle('rest', 'Напоминать об отдыхе после 10 минут набора')}
          <label class="select">Что напечатано на клавишах
            <select id="set-layout" data-set="layout">
              <option value="qwerty" ${s.layout === 'qwerty' ? 'selected' : ''}>QWERTY (английская клавиатура)</option>
              <option value="qwertz" ${s.layout === 'qwertz' ? 'selected' : ''}>QWERTZ (немецкая клавиатура)</option>
            </select>
          </label>
        </section>
        <section>
          <h3>Проверка клавиатуры</h3>
          <p>Нажмите любую клавишу.</p>
          <output class="probe">ещё ничего не нажато</output>
          <p>На английской клавиатуре немецкие буквы стоят так: <b>;</b> это Ö, <b>'</b> это Ä, <b>[</b> это Ü, <b>-</b> это ß. Удобно наклеить на эти четыре клавиши наклейки.</p>
        </section>
        <section>
          <h3>Проверка голоса</h3>
          <button type="button" class="btn" data-act="voice">Сказать «Guten Morgen»</button>
          <p class="voices"></p>
        </section>
        <section>
          <h3>Успехи</h3>
          <p>Собрано слов: <b>${Object.keys(state.words).length}</b> из ${allWords}. Пройдено уроков: <b>${Object.keys(state.lessons).length}</b> из ${LESSONS.length}.</p>
          <p>Верных нажатий: <b>${accuracy === null ? 'пока нет данных' : `${accuracy}%`}</b>. Время набора: <b>${Math.round(state.seconds / 60)} мин</b>.</p>
          <p>Чаще всего ошибки на: <b>${hard.length ? hard.map(([c, n]) => `${c === ' ' ? 'пробел' : c.toUpperCase()} (${n})`).join(', ') : 'пока нет данных'}</b></p>
        </section>
        <section>
          <h3>Сброс</h3>
          <button type="button" class="btn danger" data-act="reset">Стереть весь прогресс</button>
        </section>
      </div>
    </div>
  </section>`);

  const voices = () => {
    view.querySelector('.voices').textContent =
      `Все ${VOICE_FILES.size} фраз записаны заранее немецким нейроголосом и звучат одинаково на любом устройстве. Если звука нет, проверьте громкость и беззвучный режим планшета.`;
  };
  voices();

  view.addEventListener('change', (e) => {
    const id = e.target.dataset.set;
    if (!id) return;
    state.settings[id] = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    save();
    applySettings();
  });

  let armed = false;
  return {
    el: view,
    onClick(act, button) {
      if (act === 'back') go(mapScreen());
      else if (act === 'voice') { voices(); Sound.speak(LINES.test, true); }
      else if (act === 'reset') {
        if (!armed) {
          armed = true;
          button.textContent = 'Нажмите ещё раз, чтобы стереть';
          return;
        }
        const keep = state.settings;
        state = freshState();
        state.settings = keep;
        save();
        go(parentScreen());
        toast('Прогресс стёрт');
      }
    },
    onKey(input, e) {
      if (input.type === 'esc') { go(mapScreen()); return; }
      view.querySelector('.probe').textContent =
        `клавиша: ${e.key === ' ' ? 'пробел' : e.key}, код: ${e.code || 'нет'}, игра видит: ${input.type === 'char' ? (input.ch === ' ' ? 'пробел' : input.ch) : input.type}`;
    }
  };
}

applySettings();
if ('speechSynthesis' in window) window.speechSynthesis.getVoices();
go(titleScreen());
