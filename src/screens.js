'use strict';

// Menus: title, map, world, finger school, album, wardrobe and the parent panel.

const worldStars = (w) => STAGES.reduce((n, s) => n + (state.stages[`${w.id}:${s.n}`] || 0), 0);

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

function planPanel() {
  const plan = todayPlan();
  const all = plan.done.every(Boolean);
  const giftText = plan.gift
    ? plan.gift.visitor ? `${plan.gift.visitor[2]} ${plan.gift.visitor[1]} ist eingezogen!` : '3 Bonussterne ⭐'
    : 'Ein Geschenk wartet';
  return `<section class="today ${all ? 'all' : ''}">
    <h2>Heute</h2>
    <div class="plan">
      ${plan.kinds.map((k, i) => `
        <button type="button" class="plan-tile ${plan.done[i] ? 'done' : ''}" data-act="plan:${k}" style="--i:${i}">
          <span class="plan-icon">${plan.done[i] ? '✓' : PLAN_INFO[k].icon}</span>
          <b>${PLAN_INFO[k].title}</b>
        </button>`).join('')}
      <div class="plan-gift ${all ? 'open' : ''}"><span>${all ? '🎉' : '🎁'}</span><em>${giftText}</em></div>
    </div>
  </section>`;
}

function rewardBanner() {
  const r = state.reward;
  if (!r) return '';
  const done = r.count >= r.goal;
  return `<section class="reward ${done ? 'done' : ''}">
    <span class="reward-icon">${done ? '🏆' : '🎁'}</span>
    <div><b>${escapeHtml(r.text)}</b>
      <em>${done ? 'Geschafft! Zeig es Mama oder Papa.' : `Noch ${r.goal - r.count} Runden mit drei Sternen`}</em>
      <span class="reward-dots">${Array.from({ length: r.goal }, (_, i) => `<i class="${i < r.count ? 'on' : ''}"></i>`).join('')}</span>
    </div>
  </section>`;
}

function mapScreen() {
  const due = dueWords().length;
  const gameTile = (id, extra = '') => `<button type="button" class="extra game" data-act="game:${id}"><span>${GAMES[id].icon}</span><b>${GAMES[id].title}</b><em>${extra || GAMES[id].note}</em></button>`;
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
      <div class="top-row">${planPanel()}${rewardBanner()}</div>
      <div class="worlds">
        ${WORLDS.map((w, i) => `
          <button type="button" class="world" data-act="world:${w.id}" style="--tint:${w.tint};--i:${i}">
            <span class="world-art">${scene(w.id, '150 40 900 560')}</span>
            <span class="world-icon">${w.icon}</span>
            <span class="world-name">${w.title}</span>
            <span class="mini-stars">${starRow(worldStars(w), 12)}</span>
          </button>`).join('')}
      </div>
      <div class="extras">
        ${gameTile('artikel')}
        ${gameTile('diktat')}
        ${gameTile('gross')}
        ${gameTile('exam', `🥇 × ${state.gold || 0}`)}
        <button type="button" class="extra review" data-act="review"><span>🔁</span><b>Wiederholen</b><em>${due ? `${due} Wörter heute` : 'Heute nichts fällig'}</em></button>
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
      else if (act.startsWith('plan:')) startKind(act.slice(5));
      else if (act.startsWith('game:')) startKind(act.slice(5));
      else if (act === 'review') startReview();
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
  const open = (s) => state.settings.unlockAll || s.n === 1 || Boolean(state.stages[`${world.id}:${s.after || s.n - 1}`]);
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
          <button type="button" class="stage-card" data-act="stage:${s.n}" aria-disabled="${!open(s)}" style="--tint:${world.tint};--i:${s.n}">
            <span class="num">${open(s) ? s.n : '🔒'}</span>
            <b>${s.title}</b>
            <em>${s.text}</em>
            <span class="mini-stars">${starRow(state.stages[`${world.id}:${s.n}`] || 0)}</span>
          </button>`).join('')}
      </div>
    </div>
  </section>`);
  const choose = (n) => { if (open(STAGES[n - 1])) startStage(world, n); };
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
      if (input.type === 'enter') choose(STAGES.filter((s) => s.n < 4 && open(s)).pop().n);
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

function albumScreen(pageId) {
  const visitors = pageId === 'visitors';
  const world = WORLDS.find((w) => w.id === pageId);
  const caught = VISITORS.filter(([, n]) => state.visitors[n]).length;
  const sticker = (article, noun, emoji, i, owned, level) => (owned
    ? `<button type="button" class="sticker" data-act="word:${i}" style="--tilt:${((i * 37) % 7) - 3}deg"><span class="emoji">${emoji}</span><span class="label art-${article}"><small>${article}</small> ${noun}</span>${level ? `<span class="mini-stars">${starRow(level)}</span>` : ''}</button>`
    : `<div class="sticker empty"><span class="emoji">${emoji}</span><span class="label">?</span></div>`);
  const entries = visitors ? VISITORS : world.words;
  const view = el(`<section class="screen album">
    <div class="backdrop">${scene(visitors ? 'zoo' : world.id)}</div>
    <header class="bar">
      <button type="button" class="round" data-act="back" aria-label="Zurück">←</button>
      <div class="bar-title">📒 Mein Album</div>
      <div class="tabs">
        ${WORLDS.map((w) => `<button type="button" class="tab ${w.id === pageId ? 'on' : ''}" data-act="tab:${w.id}" aria-label="${w.title}">${w.icon}</button>`).join('')}
        <button type="button" class="tab ${visitors ? 'on' : ''}" data-act="tab:visitors" aria-label="Besuch">🐾</button>
      </div>
    </header>
    <div class="scroll">
      <div class="page">
        <h2>${visitors ? `Besuch <small>${caught} / ${VISITORS.length} · 🥇 × ${state.gold || 0}</small>` : world.title}</h2>
        ${visitors ? '<p class="page-note">Manchmal kommt beim Spielen ein Gast vorbei. Schreib seinen Namen, dann zieht er hier ein.</p>' : ''}
        <div class="stickers">
          ${entries.map(([article, noun, emoji], i) => (visitors
            ? sticker(article, noun, emoji, i, state.visitors[noun], 0)
            : sticker(article, noun, emoji, i, state.words[wordKey(world, noun)], state.words[wordKey(world, noun)]))).join('')}
        </div>
      </div>
    </div>
  </section>`);
  return {
    el: view,
    say: pageId === WORLDS[0].id ? LINES.album : '',
    onClick(act, button) {
      if (act === 'back') go(mapScreen());
      else if (act.startsWith('tab:')) go(albumScreen(act.slice(4)));
      else if (act.startsWith('word:')) {
        const [article, noun] = entries[Number(act.slice(5))];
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
  const total = WORLDS.reduce((n, w) => n + w.words.length, 0);
  const accuracy = state.hits ? Math.round((state.hits / (state.hits + state.errors)) * 100) : null;
  const hard = Object.entries(state.misses).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const tracked = allWords().filter((w) => state.boxes[w.key]);
  const groups = { strong: [], mixed: [], weak: [] };
  tracked.forEach((w) => groups[strength(w.key)].push(w));
  const named = (list) => list.map((w) => `${w.entry[0]} ${w.entry[1]}`).join(', ');
  const art = state.articles.all ? Math.round((state.articles.ok / state.articles.all) * 100) : null;
  const r = state.reward;
  const view = el(`<section class="screen parent" lang="ru">
    <header class="bar">
      <button type="button" class="round" data-act="back" aria-label="Назад">←</button>
      <div class="bar-title">Для родителей</div>
    </header>
    <div class="scroll">
      <div class="sheet">
        <section>
          <h3>Как идут дела</h3>
          ${tracked.length ? `
          <div class="levels">
            <div class="lvl strong"><b>${groups.strong.length}</b><span>знает уверенно</span></div>
            <div class="lvl mixed"><b>${groups.mixed.length}</b><span>стоит повторить</span></div>
            <div class="lvl weak"><b>${groups.weak.length}</b><span>разобрать вместе</span></div>
          </div>
          ${groups.weak.length ? `<p><b>Разобрать вместе:</b> ${escapeHtml(named(groups.weak))}</p>` : ''}
          ${groups.mixed.length ? `<p><b>Повторить:</b> ${escapeHtml(named(groups.mixed))}</p>` : ''}
          <p>Сегодня на повторение: <b>${dueWords().length}</b> слов. Слово с ошибкой возвращается завтра, без ошибок — через 3 дня, неделю, две недели и месяц.</p>`
          : '<p>Пока нет данных: они появятся после первых раундов.</p>'}
          <p>Артикли в игре «Der, die oder das?»: <b>${art === null ? 'ещё не играла' : `${art}% с первого раза`}</b>. Золотых медалей за «Prüfung»: <b>${state.gold || 0}</b>.</p>
        </section>
        <section>
          <h3>Награда</h3>
          ${r ? `<p>Сейчас: <b>${escapeHtml(r.text)}</b>, выполнено ${Math.min(r.count, r.goal)} из ${r.goal} раундов на три звезды${r.count >= r.goal ? ' 🎉' : ''}.</p>
            <button type="button" class="btn" data-act="reward-clear">Убрать награду</button>` : '<p>Назначьте настоящую награду своими словами. Ребёнок видит её на карте и кружочки прогресса. Считаются раунды, пройденные на три звезды.</p>'}
          <label class="select">Награда (видна ребёнку)
            <input type="text" id="reward-text" maxlength="60" placeholder="Eis essen gehen">
          </label>
          <label class="select">Сколько раундов на три звезды
            <select id="reward-goal">${[3, 5, 7, 10, 15, 20].map((n) => `<option value="${n}" ${n === 7 ? 'selected' : ''}>${n}</option>`).join('')}</select>
          </label>
          <button type="button" class="btn" data-act="reward-set">${r ? 'Заменить награду' : 'Назначить награду'}</button>
        </section>
        <section>
          <h3>Настройки</h3>
          ${toggle('effects', 'Звуки')}
          ${toggle('voice', 'Немецкий голос')}
          ${toggle('keyboard', 'Клавиатура и подсказки на экране (подсветка клавиши и пальца)')}
          ${toggle('shiftNouns', 'На ступени «Aus dem Kopf» требовать заглавную букву через Shift')}
          ${toggle('unlockAll', 'Открыть все ступени, уроки и наряды')}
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
          <p>Все ${VOICE_FILES.size} фраз записаны заранее немецким нейроголосом и звучат одинаково на любом устройстве. Если звука нет, проверьте громкость и беззвучный режим планшета.</p>
        </section>
        <section>
          <h3>Статистика</h3>
          <p>Собрано слов: <b>${Object.keys(state.words).length}</b> из ${total}. Гостей: <b>${VISITORS.filter(([, n]) => state.visitors[n]).length}</b> из ${VISITORS.length}. Пройдено уроков: <b>${Object.keys(state.lessons).length}</b> из ${LESSONS.length}.</p>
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
      else if (act === 'voice') Sound.speak(LINES.test, true);
      else if (act === 'reward-set') {
        const text = view.querySelector('#reward-text').value.trim();
        if (!text) { toast('Напишите, какая будет награда'); view.querySelector('#reward-text').focus(); return; }
        state.reward = { text, goal: Number(view.querySelector('#reward-goal').value), count: 0 };
        save();
        go(parentScreen());
        toast('Награда назначена');
      } else if (act === 'reward-clear') {
        state.reward = null;
        save();
        go(parentScreen());
      } else if (act === 'reset') {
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
go(titleScreen());
