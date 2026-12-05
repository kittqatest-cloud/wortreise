'use strict';

// Starting every kind of round: world stages, sentences, review, finger school and the word games.

const toMap = () => go(mapScreen());
const wordItem = ({ entry: [article, noun, emoji], key }, extra) => ({ target: noun, say: `${article} ${noun}`, emoji, article, key, ...extra });

// Words for a round: due for review first, then the ones she has not collected yet, then the rest.
function pickFrom(list, count) {
  const rank = (w) => (isDue(w.key) ? 0 : state.words[w.key] ? 2 : 1);
  return shuffle(list).sort((a, b) => rank(a) - rank(b)).slice(0, count);
}

function worldWords(world) {
  return world.words.map((entry) => ({ world, entry, key: wordKey(world, entry[1]) }));
}

function startStage(world, stage) {
  if (stage === 4) { startSentences(world); return; }
  let pool = worldWords(world);
  // Stage 1 starts with the shorter words; the later stages lean to the long ones.
  if (stage === 1) pool = pool.filter((w) => w.entry[1].length <= 8);
  if (stage === 2) pool = pool.filter((w) => w.entry[1].length >= 5);
  const items = pickFrom(pool, WORDS_PER_ROUND).map((w) => wordItem(w, {
    show: stage === 1 ? 'copy' : stage === 2 ? 'flash' : 'blind',
    typeArticle: stage === 3,
    target: stage === 3 ? `${w.entry[0]} ${w.entry[1]}` : w.entry[1],
    strict: stage === 3 && state.settings.shiftNouns,
    level: stage
  }));
  go(playScreen({
    sceneId: world.id,
    title: `${world.title} · ${STAGES[stage - 1].title}`,
    items: maybeVisitor(items),
    onBack: () => go(worldScreen(world)),
    onFinish: ({ stars }) => roundDone({
      kind: 'world', stars, sceneId: world.id, title: world.title,
      store: (s) => { const id = `${world.id}:${stage}`; state.stages[id] = Math.max(state.stages[id] || 0, s); },
      icons: items.map((i) => i.emoji),
      again: () => startStage(world, stage),
      next: stage < 4 ? () => startStage(world, stage + 1) : null,
      nextLabel: 'Nächste Stufe',
      home: toMap
    })
  }));
}

function startSentences(world) {
  const items = shuffle(SENTENCES[world.id]).slice(0, 5).map(([s, emoji]) => ({ target: s, say: s, emoji, show: 'copy' }));
  go(playScreen({
    sceneId: world.id,
    title: `${world.title} · Kleine Sätze`,
    items,
    intro: { title: 'Kleine Sätze', icon: '✏️', note: 'Schreib den ganzen Satz. Am Ende kommt ein Punkt.', say: LINES.saetze },
    onBack: () => go(worldScreen(world)),
    onFinish: ({ stars }) => roundDone({
      kind: 'saetze', stars, sceneId: world.id, title: 'Kleine Sätze',
      store: (s) => { const id = `${world.id}:4`; state.stages[id] = Math.max(state.stages[id] || 0, s); },
      icons: items.map((i) => i.emoji),
      again: () => startSentences(world),
      home: toMap
    })
  }));
}

function startReview() {
  let pool = dueWords();
  const fresh = pool.length > 0;
  if (!fresh) pool = allWords().filter((w) => strength(w.key) === 'weak');
  if (!pool.length) pool = allWords().filter((w) => state.words[w.key]);
  if (!pool.length) pool = allWords();
  const items = pickFrom(pool, WORDS_PER_ROUND).map((w) => wordItem(w, { show: 'flash' }));
  go(playScreen({
    sceneId: 'sky',
    title: 'Wiederholen',
    items: maybeVisitor(items),
    intro: { title: 'Wiederholen', icon: '🔁', note: fresh ? 'Diese Wörter üben wir heute noch einmal.' : 'Heute ist nichts fällig. Wir üben trotzdem ein bisschen.', say: fresh ? LINES.review : LINES.nothingDue },
    onBack: toMap,
    onFinish: ({ stars }) => roundDone({
      kind: 'review', stars, sceneId: 'sky', title: 'Wiederholen',
      icons: items.map((i) => i.emoji), again: startReview, home: toMap
    })
  }));
}

function lessonItems(lesson) {
  const withWord = (w) => ({ target: w, say: w, show: 'copy', strict: Boolean(lesson.shift) });
  if (lesson.shift) return shuffle(lesson.words).slice(0, 6).map(withWord);
  const fresh = [...lesson.keys];
  const learned = [...LESSONS.slice(0, lesson.id).map((l) => l.keys).join('')];
  const drills = fresh.map((c) => c.repeat(3));
  drills.push(fresh.length === 2 ? fresh[0] + fresh[1] + fresh[0] + fresh[1] : fresh.join(''));
  const mixes = lesson.words.length ? 2 : 5;
  for (let i = 0; i < mixes; i++) drills.push(shuffle([pick(fresh), pick(fresh), pick(learned), pick(learned)]).join(''));
  return drills.map((d) => ({ target: d, show: 'copy' })).concat(shuffle(lesson.words).slice(0, 5).map(withWord));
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
      const next = LESSONS.find((l) => l.id === lesson.id + 1);
      roundDone({
        kind: 'lesson', stars, sceneId: 'sky', title: lesson.title,
        store: (s) => { state.lessons[lesson.id] = Math.max(state.lessons[lesson.id] || 0, s); },
        icons: ['🌟', '🎈', '🌸', '🎀', '🌟'],
        again: () => startLesson(lesson),
        next: next ? () => startLesson(next) : null,
        nextLabel: 'Nächste Lektion',
        home: () => go(schoolScreen())
      });
    }
  }));
}

const nextLesson = () => LESSONS.find((l) => !state.lessons[l.id]) || LESSONS[LESSONS.length - 1];

// The world round the day plan suggests: the world with the fewest stars, its first stage below three stars.
function suggestedWorldRound() {
  const stars = (w) => STAGES.reduce((n, s) => n + (state.stages[`${w.id}:${s.n}`] || 0), 0);
  const world = [...WORLDS].sort((a, b) => stars(a) - stars(b))[0];
  const stage = STAGES.find((s) => (state.stages[`${world.id}:${s.n}`] || 0) < 3 && s.n < 4) || STAGES[0];
  startStage(world, stage.n);
}

// ---------- Word games ----------

function gameRound(id, items, intro) {
  const g = GAMES[id];
  go(playScreen({
    sceneId: 'sky',
    title: g.title,
    items,
    intro: { title: g.title, icon: g.icon, note: intro.note, say: intro.say },
    onBack: toMap,
    onFinish: (result) => intro.finish(result)
  }));
}

function storeGame(id) {
  return (s) => { state.games[id] = Math.max(state.games[id] || 0, s); };
}

function startArtikel() {
  const items = pickFrom(allWords(), 8).map(({ entry: [article, noun, emoji], key }) => ({
    target: article, after: noun, say: `${article} ${noun}`, emoji, article, options: true, show: 'blind'
  }));
  gameRound('artikel', items, {
    note: 'Schau das Bild an und schreib der, die oder das.', say: LINES.artikel,
    finish: ({ stars }) => roundDone({
      kind: 'artikel', stars, store: storeGame('artikel'), sceneId: 'sky', title: GAMES.artikel.title,
      icons: items.map((i) => i.emoji), again: startArtikel, home: toMap
    })
  });
}

function startDiktat() {
  const items = pickFrom(allWords(), 6).map((w) => wordItem(w, { show: 'blind', hidePicture: true }));
  gameRound('diktat', items, {
    note: 'Hör gut zu und schreib das Wort. Mit 🔊 hörst du es noch einmal.', say: LINES.diktat,
    finish: ({ stars }) => roundDone({
      kind: 'diktat', stars, store: storeGame('diktat'), sceneId: 'sky', title: GAMES.diktat.title,
      icons: items.map((i) => i.emoji), again: startDiktat, home: toMap
    })
  });
}

function startGross() {
  const words = shuffle([...shuffle(CASE_WORDS.big).slice(0, 4), ...shuffle(CASE_WORDS.small).slice(0, 4)]);
  const items = words.map(([w, emoji]) => ({ target: w, display: w.toLowerCase(), say: w, emoji, show: 'copy', caseStrict: true, label: 'Groß oder klein?' }));
  gameRound('gross', items, {
    note: 'Namenwörter schreibt man groß: der Hase → Hase. Tunwörter und Wiewörter klein: laufen, rot.', say: LINES.gross,
    finish: ({ stars }) => roundDone({
      kind: 'gross', stars, store: storeGame('gross'), sceneId: 'sky', title: GAMES.gross.title,
      icons: items.map((i) => i.emoji), again: startGross, home: toMap
    })
  });
}

function startExam() {
  const collected = allWords().filter((w) => state.words[w.key]);
  const pool = collected.length >= EXAM_SIZE ? collected : allWords();
  const items = shuffle(pool).slice(0, EXAM_SIZE).map((w) => wordItem(w, { show: 'blind' }));
  gameRound('exam', items, {
    note: 'Zehn Wörter aus allen Welten, nur mit Bild und Stimme. Ab 8 richtigen gibt es Gold!', say: LINES.exam,
    finish: ({ stars, perItem }) => {
      const right = perItem.filter((r) => r.clean).length;
      const gold = right >= EXAM_GOLD;
      if (gold) state.gold = (state.gold || 0) + 1;
      roundDone({
        kind: 'exam', stars, store: storeGame('exam'), sceneId: 'sky', title: GAMES.exam.title,
        line: gold ? LINES.gold : LINES.almost,
        extra: `<div class="score ${gold ? 'gold' : ''}"><b>${right}</b> von ${EXAM_SIZE} richtig${gold ? '<span class="medal">🥇</span>' : ''}</div>`,
        icons: items.map((i) => i.emoji), again: startExam, home: toMap
      });
    }
  });
}

// Starts what a tile of the day plan or of the game row stands for.
function startKind(kind) {
  const run = {
    review: startReview, world: suggestedWorldRound, lesson: () => startLesson(nextLesson()),
    saetze: () => startSentences(pick(WORLDS)), bubbles: () => go(bubbleMenu()),
    artikel: startArtikel, diktat: startDiktat, gross: startGross, exam: startExam
  }[kind];
  if (run) run();
}
