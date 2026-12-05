'use strict';

// Game content: worlds with German words, finger school lessons, keyboard map.
// A word is [article, noun, emoji].

const WORLDS = [
  {
    id: 'island', title: 'Blumeninsel', icon: '🌺', tint: '#12b5b0',
    intro: 'Sonne, Wellen und Muscheln',
    words: [
      ['die', 'Welle', '🌊'], ['der', 'Strand', '🏖️'], ['die', 'Insel', '🏝️'], ['die', 'Palme', '🌴'],
      ['die', 'Blume', '🌺'], ['die', 'Muschel', '🐚'], ['der', 'Fisch', '🐠'], ['die', 'Krabbe', '🦀'],
      ['der', 'Delfin', '🐬'], ['die', 'Ananas', '🍍'], ['die', 'Kokosnuss', '🥥'], ['das', 'Boot', '⛵'],
      ['die', 'Schildkröte', '🐢'], ['der', 'Vulkan', '🌋'], ['der', 'Regenbogen', '🌈'], ['der', 'Wal', '🐳'],
      ['der', 'Oktopus', '🐙'], ['die', 'Gitarre', '🎸'],
      ['der', 'Sonnenschirm', '⛱️'], ['die', 'Sonnenbrille', '🕶️'], ['das', 'Surfbrett', '🏄'], ['die', 'Badehose', '🩳'],
      ['der', 'Rettungsring', '🛟'], ['die', 'Wassermelone', '🍉']
    ]
  },
  {
    id: 'breakfast', title: 'Frühstückscafé', icon: '🥐', tint: '#f08a3c',
    intro: 'Guten Morgen! Was gibt es heute?',
    words: [
      ['das', 'Brot', '🍞'], ['das', 'Ei', '🥚'], ['die', 'Milch', '🥛'], ['der', 'Käse', '🧀'],
      ['der', 'Honig', '🍯'], ['der', 'Apfel', '🍎'], ['die', 'Banane', '🍌'], ['die', 'Erdbeere', '🍓'],
      ['das', 'Croissant', '🥐'], ['der', 'Pfannkuchen', '🥞'], ['die', 'Waffel', '🧇'], ['der', 'Saft', '🧃'],
      ['die', 'Butter', '🧈'], ['der', 'Tee', '🍵'], ['die', 'Birne', '🍐'], ['die', 'Brezel', '🥨'],
      ['das', 'Müsli', '🥣'], ['die', 'Orange', '🍊'],
      ['das', 'Spiegelei', '🍳'], ['der', 'Speck', '🥓'], ['die', 'Avocado', '🥑'], ['das', 'Brötchen', '🥯'],
      ['die', 'Weintraube', '🍇'], ['das', 'Würstchen', '🌭'], ['der', 'Kakao', '☕'], ['die', 'Blaubeere', '🫐']
    ]
  },
  {
    id: 'sweets', title: 'Zuckerbäckerei', icon: '🧁', tint: '#e55c9c',
    intro: 'Heute backen wir etwas Süßes',
    words: [
      ['der', 'Kuchen', '🍰'], ['die', 'Torte', '🎂'], ['der', 'Keks', '🍪'], ['die', 'Schokolade', '🍫'],
      ['das', 'Eis', '🍨'], ['der', 'Cupcake', '🧁'], ['der', 'Donut', '🍩'], ['das', 'Bonbon', '🍬'],
      ['der', 'Lolli', '🍭'], ['die', 'Kirsche', '🍒'], ['der', 'Pudding', '🍮'], ['die', 'Kerze', '🕯️'],
      ['der', 'Löffel', '🥄'], ['das', 'Popcorn', '🍿'], ['der', 'Ballon', '🎈'], ['die', 'Party', '🎉'],
      ['die', 'Bäckerin', '👩‍🍳'], ['das', 'Mehl', '🌾'], ['der', 'Apfelkuchen', '🥧'], ['die', 'Zitrone', '🍋'],
      ['die', 'Teekanne', '🫖'], ['die', 'Kuchengabel', '🍴'], ['das', 'Lebkuchenherz', '💝'], ['der', 'Milchshake', '🥤'],
      ['das', 'Geburtstagsfest', '🥳'], ['die', 'Erdnuss', '🥜']
    ]
  },
  {
    id: 'zoo', title: 'Tierpark', icon: '🦁', tint: '#4caf50',
    intro: 'Hol alle Tiere in deinen Park',
    words: [
      ['der', 'Hase', '🐰'], ['die', 'Katze', '🐱'], ['der', 'Hund', '🐶'], ['die', 'Maus', '🐭'],
      ['die', 'Ente', '🦆'], ['der', 'Löwe', '🦁'], ['das', 'Pferd', '🐴'], ['das', 'Schaf', '🐑'],
      ['die', 'Ziege', '🐐'], ['die', 'Biene', '🐝'], ['die', 'Ameise', '🐜'], ['die', 'Raupe', '🐛'],
      ['der', 'Vogel', '🐦'], ['der', 'Wolf', '🐺'], ['der', 'Bär', '🐻'], ['der', 'Elefant', '🐘'],
      ['die', 'Giraffe', '🦒'], ['der', 'Affe', '🐵'], ['der', 'Frosch', '🐸'], ['der', 'Igel', '🦔'],
      ['der', 'Fuchs', '🦊'], ['die', 'Eule', '🦉'], ['der', 'Pinguin', '🐧'], ['der', 'Schmetterling', '🦋'],
      ['die', 'Schnecke', '🐌'], ['die', 'Kuh', '🐮'],
      ['das', 'Krokodil', '🐊'], ['das', 'Nashorn', '🦏'], ['die', 'Schlange', '🐍'], ['der', 'Hirsch', '🦌'],
      ['der', 'Gorilla', '🦍'], ['das', 'Kamel', '🐫']
    ]
  },
  {
    id: 'castle', title: 'Prinzessinnenschloss', icon: '👑', tint: '#8e6ce0',
    intro: 'Im Schloss wartet ein Fest',
    words: [
      ['die', 'Krone', '👑'], ['das', 'Schloss', '🏰'], ['die', 'Prinzessin', '👸'], ['der', 'Prinz', '🤴'],
      ['das', 'Kleid', '👗'], ['der', 'Ring', '💍'], ['die', 'Fee', '🧚'], ['das', 'Einhorn', '🦄'],
      ['der', 'Drache', '🐉'], ['die', 'Rose', '🌹'], ['der', 'Schuh', '👠'], ['die', 'Tasche', '👜'],
      ['der', 'Schlüssel', '🔑'], ['der', 'Brief', '💌'], ['das', 'Herz', '💖'], ['der', 'Diamant', '💎'],
      ['das', 'Geschenk', '🎁'], ['die', 'Schleife', '🎀'],
      ['der', 'Zauberstab', '🪄'], ['der', 'Spiegel', '🪞'], ['das', 'Schwert', '🗡️'], ['der', 'Ritter', '🛡️'],
      ['die', 'Perlenkette', '📿'], ['das', 'Feuerwerk', '🎆']
    ]
  },
  {
    id: 'space', title: 'Weltraum', icon: '🚀', tint: '#5566d6',
    intro: 'Flieg mit Flimmi zu den Sternen',
    words: [
      ['der', 'Stern', '⭐'], ['der', 'Mond', '🌙'], ['die', 'Sonne', '☀️'], ['die', 'Erde', '🌍'],
      ['die', 'Rakete', '🚀'], ['der', 'Planet', '🪐'], ['der', 'Komet', '☄️'], ['die', 'Astronautin', '👩‍🚀'],
      ['das', 'Ufo', '🛸'], ['der', 'Roboter', '🤖'], ['das', 'Teleskop', '🔭'], ['der', 'Satellit', '🛰️'],
      ['die', 'Galaxie', '🌌'], ['der', 'Außerirdische', '👽'], ['die', 'Nacht', '🌃'], ['die', 'Wolke', '☁️'],
      ['die', 'Sternschnuppe', '🌠'], ['der', 'Fallschirm', '🪂'], ['der', 'Sonnenaufgang', '🌅'], ['der', 'Vollmond', '🌕'],
      ['der', 'Blitz', '⚡'], ['das', 'Raumschiff', '🚀']
    ]
  }
];

const STAGES = [
  { n: 1, title: 'Abschreiben', text: 'Das Wort steht als Beispiel da' },
  { n: 2, title: 'Merken', text: 'Das Beispiel verschwindet nach 3 Sekunden' },
  { n: 3, title: 'Aus dem Kopf', text: 'Nur Bild und Stimme, mit der, die, das' },
  { n: 4, title: 'Kleine Sätze', text: 'Ganze Sätze mit Punkt', after: 1 }
];

// Short sentences per world for stage 4. [sentence, emoji]
const SENTENCES = {
  island: [['Der Fisch schwimmt.', '🐠'], ['Die Sonne ist warm.', '☀️'], ['Ich sehe eine Palme.', '🌴'], ['Der Wal ist groß.', '🐳'], ['Die Blume ist rot.', '🌺'], ['Wir spielen am Strand.', '🏖️']],
  breakfast: [['Ich esse ein Ei.', '🥚'], ['Die Milch ist kalt.', '🥛'], ['Ich mag Honig.', '🍯'], ['Das Brot ist frisch.', '🍞'], ['Mama trinkt Tee.', '🍵'], ['Der Apfel ist rot.', '🍎']],
  sweets: [['Der Kuchen ist süß.', '🍰'], ['Ich backe Kekse.', '🍪'], ['Das Eis ist kalt.', '🍨'], ['Wir feiern eine Party.', '🎉'], ['Die Torte hat Kerzen.', '🎂'], ['Ich mag Schokolade.', '🍫']],
  zoo: [['Der Hase hüpft.', '🐰'], ['Die Katze schläft.', '🐱'], ['Der Hund bellt.', '🐶'], ['Der Löwe ist stark.', '🦁'], ['Die Biene summt.', '🐝'], ['Der Frosch springt.', '🐸']],
  castle: [['Die Prinzessin tanzt.', '👸'], ['Die Krone glänzt.', '👑'], ['Das Schloss ist groß.', '🏰'], ['Der Drache fliegt.', '🐉'], ['Die Fee kann zaubern.', '🧚'], ['Ich trage ein Kleid.', '👗']],
  space: [['Die Rakete fliegt.', '🚀'], ['Der Mond ist hell.', '🌙'], ['Die Sterne funkeln.', '⭐'], ['Das Ufo landet.', '🛸'], ['Der Roboter winkt.', '🤖'], ['Die Erde ist rund.', '🌍']]
};

// Surprise guests that sometimes drop in during a round. [article, noun, emoji]
const VISITORS = [
  ['der', 'Waschbär', '🦝'], ['das', 'Faultier', '🦥'], ['der', 'Papagei', '🦜'], ['der', 'Flamingo', '🦩'],
  ['der', 'Pfau', '🦚'], ['der', 'Otter', '🦦'], ['das', 'Lama', '🦙'], ['der', 'Dino', '🦕'],
  ['der', 'Koala', '🐨'], ['der', 'Panda', '🐼'], ['der', 'Hamster', '🐹'], ['das', 'Küken', '🐥'],
  ['der', 'Seehund', '🦭'], ['der', 'Marienkäfer', '🐞'], ['das', 'Zebra', '🦓'], ['das', 'Känguru', '🦘'],
  ['der', 'Tiger', '🐯'], ['das', 'Nilpferd', '🦛'], ['das', 'Eichhörnchen', '🐿️'], ['der', 'Schwan', '🦢']
];

// "Groß oder klein?": nouns start with a capital, verbs and adjectives do not. [word, emoji]
const CASE_WORDS = {
  big: [['Hase', '🐰'], ['Apfel', '🍎'], ['Katze', '🐱'], ['Krone', '👑'], ['Stern', '⭐'], ['Kuchen', '🍰'], ['Blume', '🌺'], ['Fisch', '🐠'],
    ['Mond', '🌙'], ['Brot', '🍞'], ['Ball', '⚽'], ['Hund', '🐶'], ['Haus', '🏠'], ['Baum', '🌳'], ['Schule', '🏫']],
  small: [['laufen', '🏃'], ['springen', '🤸'], ['schwimmen', '🏊'], ['tanzen', '💃'], ['singen', '🎤'], ['lesen', '📖'], ['malen', '🎨'], ['schlafen', '😴'],
    ['essen', '🍽️'], ['trinken', '🥤'], ['rot', '🔴'], ['blau', '🔵'], ['schnell', '⚡'], ['lustig', '😂'], ['kalt', '❄️']]
};

// Games outside the worlds. `plan` marks the ones the daily plan may suggest.
const GAMES = {
  artikel: { title: 'Der, die oder das?', icon: '🎨', note: 'Schreib das richtige Wort' },
  diktat: { title: 'Hör-Diktat', icon: '👂', note: 'Hören und schreiben' },
  gross: { title: 'Groß oder klein?', icon: '🔠', note: 'Namenwörter groß' },
  exam: { title: 'Prüfung', icon: '🏅', note: '10 Wörter, Gold ab 8' }
};
const EXAM_SIZE = 10;
const EXAM_GOLD = 8;

const WORDS_PER_ROUND = 6;

// Finger school. `keys` are the new keys of the lesson, `words` use only keys learned so far.
const LESSONS = [
  { id: 1, keys: 'fj', title: 'F und J', note: 'Die Zeigefinger fühlen die kleinen Striche.', words: [] },
  { id: 2, keys: 'dk', title: 'D und K', note: 'Jetzt helfen die Mittelfinger.', words: [] },
  { id: 3, keys: 'sl', title: 'S und L', note: 'Die Ringfinger sind dran.', words: [] },
  { id: 4, keys: 'aö', title: 'A und Ö', note: 'Die kleinen Finger machen mit.', words: ['ja', 'da', 'das', 'als', 'Saal', 'Fass', 'Öl', 'all'] },
  { id: 5, keys: 'gh', title: 'G und H', note: 'Die Zeigefinger strecken sich zur Mitte.', words: ['Glas', 'Hals', 'Gas', 'sag', 'lag', 'Saga'] },
  { id: 6, keys: 'ei', title: 'E und I', note: 'Die Mittelfinger gehen nach oben.', words: ['Ei', 'Eis', 'die', 'Igel', 'Seil', 'Feld', 'Esel', 'Seife', 'Geige'] },
  { id: 7, keys: 'ru', title: 'R und U', note: 'Die Zeigefinger gehen nach oben.', words: ['Rad', 'Haus', 'Kuh', 'Uhr', 'Ufer', 'Krug', 'Gurke', 'Frau', 'Reis'] },
  { id: 8, keys: 'ty', title: 'T und Y', note: 'Die Zeigefinger recken sich zur Mitte.', words: ['Tag', 'Hut', 'Salat', 'Tiger', 'Teddy', 'Stuhl', 'Gitarre', 'Teller'] },
  { id: 9, keys: 'wo', title: 'W und O', note: 'Die Ringfinger gehen nach oben.', words: ['Wal', 'Rose', 'Wolf', 'Sofa', 'Dose', 'Hose', 'Wolke', 'Löwe'] },
  { id: 10, keys: 'qp', title: 'Q und P', note: 'Die kleinen Finger gehen nach oben.', words: ['Opa', 'Papa', 'Post', 'Puppe', 'Apfel', 'Qualle', 'Pirat', 'Pferd'] },
  { id: 11, keys: 'vm', title: 'V und M', note: 'Die Zeigefinger gehen nach unten.', words: ['Oma', 'Mama', 'Maus', 'Vase', 'Vogel', 'Himmel', 'Museum'] },
  { id: 12, keys: 'bn', title: 'B und N', note: 'Weiter unten mit den Zeigefingern.', words: ['Baum', 'Banane', 'Biene', 'Mond', 'Sonne', 'Ente', 'Boot', 'Vulkan'] },
  { id: 13, keys: 'c,', title: 'C und Komma', note: 'Die Mittelfinger gehen nach unten.', words: ['ich', 'Schule', 'Kuchen', 'Milch', 'Schaf', 'Mama, Papa', 'ja, ja'] },
  { id: 14, keys: 'xz', title: 'X und Z', note: 'X mit dem Ringfinger, Z mit dem Zeigefinger unten links.', words: ['Zebra', 'Katze', 'Hexe', 'Taxi', 'Zahn', 'Herz', 'Pizza', 'Zwerg'] },
  { id: 15, keys: 'äüß', title: 'Ä, Ü und ß', note: 'Alle drei tippt der rechte kleine Finger.', words: ['Bär', 'Käse', 'Tür', 'süß', 'Fuß', 'groß', 'Müsli', 'Möwe', 'grün'] },
  { id: 16, keys: '', title: 'Große Buchstaben', note: 'Halte Shift mit dem kleinen Finger der anderen Hand.', shift: true, words: ['Anna', 'Ida', 'Das Haus', 'Der Hund', 'Die Maus', 'Oma und Opa', 'Guten Morgen', 'Ich mag Eis'] }
];

// Physical US QWERTY keyboard. `code` is KeyboardEvent.code, `ch` the character the game expects.
const KEY_ROWS = [
  [
    { code: 'Digit1', ch: '1', off: true }, { code: 'Digit2', ch: '2', off: true }, { code: 'Digit3', ch: '3', off: true },
    { code: 'Digit4', ch: '4', off: true }, { code: 'Digit5', ch: '5', off: true }, { code: 'Digit6', ch: '6', off: true },
    { code: 'Digit7', ch: '7', off: true }, { code: 'Digit8', ch: '8', off: true }, { code: 'Digit9', ch: '9', off: true },
    { code: 'Digit0', ch: '0', off: true }, { code: 'Minus', ch: 'ß', printed: '-' }
  ],
  [
    { code: 'KeyQ', ch: 'q' }, { code: 'KeyW', ch: 'w' }, { code: 'KeyE', ch: 'e' }, { code: 'KeyR', ch: 'r' },
    { code: 'KeyT', ch: 't' }, { code: 'KeyY', ch: 'y' }, { code: 'KeyU', ch: 'u' }, { code: 'KeyI', ch: 'i' },
    { code: 'KeyO', ch: 'o' }, { code: 'KeyP', ch: 'p' }, { code: 'BracketLeft', ch: 'ü', printed: '[' }
  ],
  [
    { code: 'KeyA', ch: 'a' }, { code: 'KeyS', ch: 's' }, { code: 'KeyD', ch: 'd' }, { code: 'KeyF', ch: 'f', bump: true },
    { code: 'KeyG', ch: 'g' }, { code: 'KeyH', ch: 'h' }, { code: 'KeyJ', ch: 'j', bump: true }, { code: 'KeyK', ch: 'k' },
    { code: 'KeyL', ch: 'l' }, { code: 'Semicolon', ch: 'ö', printed: ';' }, { code: 'Quote', ch: 'ä', printed: '\'' }
  ],
  [
    { code: 'ShiftLeft', ch: 'shift-l', label: '⇧ Shift', wide: 1.7 }, { code: 'KeyZ', ch: 'z' }, { code: 'KeyX', ch: 'x' },
    { code: 'KeyC', ch: 'c' }, { code: 'KeyV', ch: 'v' }, { code: 'KeyB', ch: 'b' }, { code: 'KeyN', ch: 'n' },
    { code: 'KeyM', ch: 'm' }, { code: 'Comma', ch: ',' }, { code: 'Period', ch: '.' },
    { code: 'ShiftRight', ch: 'shift-r', label: '⇧ Shift', wide: 1.7 }
  ],
  [{ code: 'Space', ch: ' ', label: 'Leertaste', wide: 6 }]
];

// Fingers: l5..l1 left pinky to thumb, r1..r5 right thumb to pinky.
const FINGER_OF = {
  '1': 'l5', q: 'l5', a: 'l5', z: 'l5',
  '2': 'l4', w: 'l4', s: 'l4', x: 'l4',
  '3': 'l3', e: 'l3', d: 'l3', c: 'l3',
  '4': 'l2', '5': 'l2', r: 'l2', f: 'l2', v: 'l2', t: 'l2', g: 'l2', b: 'l2',
  '6': 'r2', '7': 'r2', y: 'r2', h: 'r2', n: 'r2', u: 'r2', j: 'r2', m: 'r2',
  '8': 'r3', i: 'r3', k: 'r3', ',': 'r3',
  '9': 'r4', o: 'r4', l: 'r4', '.': 'r4',
  '0': 'r5', p: 'r5', 'ö': 'r5', 'ä': 'r5', 'ü': 'r5', 'ß': 'r5',
  ' ': 'r1', 'shift-l': 'l5', 'shift-r': 'r5'
};

const FINGER_NAMES = {
  l5: 'linker kleiner Finger', l4: 'linker Ringfinger', l3: 'linker Mittelfinger', l2: 'linker Zeigefinger', l1: 'Daumen',
  r1: 'Daumen', r2: 'rechter Zeigefinger', r3: 'rechter Mittelfinger', r4: 'rechter Ringfinger', r5: 'rechter kleiner Finger'
};

const PRAISE = ['Super!', 'Toll!', 'Prima!', 'Klasse!', 'Wunderbar!', 'Sehr gut!', 'Spitze!', 'Fantastisch!'];
// Short spoken praise after a word. Picked so the same one never comes twice in a row.
const CHEERS = ['Super!', 'Toll gemacht!', 'Prima!', 'Klasse!', 'Genau!', 'Richtig!', 'Weiter so!', 'Sehr schön!', 'Du bist spitze!', 'Wow!', 'Ja, genau so!', 'Wunderbar!'];

// Every sentence the game says out loud. They are recorded in advance (tools/voices.py).
const LINES = {
  hello: 'Hallo! Ich bin Flimmi. Wohin fliegen wir?',
  rest: 'Zeit für eine Pause! Schüttle deine Hände.',
  bubbles: 'Drücke den Buchstaben, dann platzt die Blase!',
  wardrobe: 'Was ziehe ich heute an?',
  album: 'Das ist dein Album. Tippe auf ein Bild!',
  test: 'Guten Morgen!',
  visitor: 'Oh, wer kommt denn da?',
  friend: 'Ein neuer Freund für dein Album!',
  gift: 'Alles für heute geschafft! Hier ist ein Geschenk für dich.',
  reward: 'Hurra! Zeig das Mama oder Papa!',
  artikel: 'Der, die oder das? Schreib das richtige Wort.',
  diktat: 'Hör gut zu und schreib das Wort.',
  gross: 'Groß oder klein? Namenwörter schreibt man groß.',
  saetze: 'Schreib den ganzen Satz. Am Ende kommt ein Punkt.',
  exam: 'Zehn Wörter. Schaffst du die Goldmedaille?',
  gold: 'Goldmedaille! Du bist super!',
  almost: 'Fast geschafft! Probier es bald noch einmal.',
  review: 'Diese Wörter üben wir heute noch einmal.',
  nothingDue: 'Heute ist nichts zu wiederholen. Wir üben trotzdem ein bisschen.'
};
const finishLine = (praise) => `${praise} Du hast es geschafft!`;

const LETTER_SAY = { ä: 'Ä', ö: 'Ö', ü: 'Ü', ß: 'Eszett', ',': 'Komma', '.': 'Punkt', ' ': 'Leertaste' };
const letterSay = (ch) => LETTER_SAY[ch.toLowerCase()] || ch.toUpperCase();

// The same tiny hash in the build and in the game turns a sentence into its file name.
function voiceId(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

function allPhrases() {
  const set = new Set(Object.values(LINES));
  WORLDS.forEach((w) => { set.add(w.intro); w.words.forEach(([a, n]) => set.add(`${a} ${n}`)); });
  LESSONS.forEach((l) => { set.add(l.note); l.words.forEach((x) => set.add(x)); });
  PRAISE.forEach((p) => set.add(finishLine(p)));
  CHEERS.forEach((p) => set.add(p));
  VISITORS.forEach(([a, n]) => set.add(`${a} ${n}`));
  Object.values(SENTENCES).forEach((list) => list.forEach(([s]) => set.add(s)));
  [...CASE_WORDS.big, ...CASE_WORDS.small].forEach(([w]) => set.add(w));
  'abcdefghijklmnopqrstuvwxyzäöüß,. '.split('').forEach((c) => set.add(letterSay(c)));
  return [...set];
}

const OUTFITS = [
  { id: 'lei', title: 'Blumenkette', icon: '🌸', stars: 0 },
  { id: 'flower', title: 'Hibiskusblüte', icon: '🌺', stars: 3 },
  { id: 'chef', title: 'Bäckermütze', icon: '👩‍🍳', stars: 8 },
  { id: 'crown', title: 'Krone', icon: '👑', stars: 15 },
  { id: 'helmet', title: 'Raumhelm', icon: '🚀', stars: 24 },
  { id: 'glasses', title: 'Sternenbrille', icon: '🤩', stars: 35 },
  { id: 'wings', title: 'Feenflügel', icon: '🧚', stars: 50 }
];

if (typeof module !== 'undefined') {
  module.exports = { WORLDS, STAGES, LESSONS, KEY_ROWS, FINGER_OF, FINGER_NAMES, OUTFITS, PRAISE, WORDS_PER_ROUND, allPhrases, voiceId, VISITORS, SENTENCES, CASE_WORDS, GAMES, LINES };
}
