'use strict';

// Spaced repetition, the daily plan, the parents' reward and the surprise visitors.

const wordKey = (world, noun) => `${world.id}:${noun}`;
const allWords = () => WORLDS.flatMap((w) => w.words.map((entry) => ({ world: w, entry, key: wordKey(w, entry[1]) })));

// Local calendar day as a number, so "tomorrow" follows the child's clock.
function today() {
  const d = new Date();
  return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000);
}

// ---------- Spaced repetition (Leitner boxes 1-5) ----------
// A word typed cleanly moves up a box and comes back later; a word with a mistake goes back to box 1
// and returns tomorrow. A word right the very first time starts in box 2, so box 1 only ever holds
// words that had a mistake.
const BOX_DAYS = [0, 1, 3, 7, 14, 30];

function recordWord(key, clean) {
  const old = state.boxes[key] || { box: 1 };
  const box = clean ? Math.min(5, old.box + 1) : 1;
  state.boxes[key] = { box, due: today() + BOX_DAYS[box] };
}

const isDue = (key) => Boolean(state.boxes[key]) && state.boxes[key].due <= today();
const dueWords = () => allWords().filter((w) => isDue(w.key));

function strength(key) {
  const b = state.boxes[key];
  if (!b) return null;
  return b.box >= 3 ? 'strong' : b.box === 2 ? 'mixed' : 'weak';
}

// ---------- Daily plan ----------
const PLAN_ROTATION = ['artikel', 'diktat', 'gross', 'saetze', 'bubbles', 'exam'];
const PLAN_INFO = {
  review: { icon: '🔁', title: 'Wiederholen' },
  world: { icon: '🗺️', title: 'Eine Welt' },
  lesson: { icon: '✋', title: 'Fingerschule' },
  saetze: { icon: '✏️', title: 'Kleine Sätze' },
  bubbles: { icon: '🫧', title: 'Seifenblasen' },
  artikel: { icon: GAMES.artikel.icon, title: GAMES.artikel.title },
  diktat: { icon: GAMES.diktat.icon, title: GAMES.diktat.title },
  gross: { icon: GAMES.gross.icon, title: GAMES.gross.title },
  exam: { icon: GAMES.exam.icon, title: GAMES.exam.title }
};

function todayPlan() {
  const day = today();
  if (!state.plan || state.plan.day !== day) {
    const first = dueWords().length >= 3 ? 'review' : 'world';
    state.plan = { day, kinds: [first, 'lesson', PLAN_ROTATION[day % PLAN_ROTATION.length]], done: [false, false, false], gift: null };
    save();
  }
  return state.plan;
}

// Marks a finished round in the plan. A world round also counts for "review" and the other way round.
function markPlan(kind) {
  const plan = todayPlan();
  const same = (k) => k === kind || (k === 'world' && kind === 'review') || (k === 'review' && kind === 'world');
  const i = plan.kinds.findIndex((k, n) => same(k) && !plan.done[n]);
  if (i < 0) return false;
  plan.done[i] = true;
  return plan.done.every(Boolean) && !plan.gift;
}

// The gift for a finished day: a new visitor if one is left, otherwise three bonus stars.
function giveGift() {
  const plan = todayPlan();
  const free = VISITORS.filter(([, n]) => !state.visitors[n]);
  if (free.length) {
    const v = pick(free);
    state.visitors[v[1]] = true;
    plan.gift = { visitor: v };
  } else {
    state.bonus = (state.bonus || 0) + 3;
    plan.gift = { stars: 3 };
  }
  return plan.gift;
}

// ---------- After every round ----------
// Returns what happened beyond the round itself, for the result screen.
function afterRound(kind, stars) {
  const events = {};
  if (markPlan(kind)) events.gift = giveGift();
  const r = state.reward;
  if (r && r.count < r.goal && stars === 3) {
    r.count++;
    if (r.count >= r.goal) events.reward = r.text;
  }
  save();
  return events;
}

// ---------- Visitors ----------
// Sometimes a guest drops into a round. Typing its name puts it into the album.
function maybeVisitor(items) {
  const free = VISITORS.filter(([, n]) => !state.visitors[n]);
  if (!free.length || items.length < 4 || Math.random() > 0.3) return items;
  const [article, noun, emoji] = pick(free);
  const at = 2 + Math.floor(Math.random() * (items.length - 2));
  const guest = { target: noun, say: `${article} ${noun}`, emoji, article, visitor: noun, hint: 'show' };
  return [...items.slice(0, at), guest, ...items.slice(at)];
}
