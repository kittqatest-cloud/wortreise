'use strict';

// Prints every spoken sentence of the game with its file id, as JSON lines.
// Usage: node tools/phrases.js > phrases.jsonl

const { allPhrases, voiceId } = require('../src/data.js');

for (const text of allPhrases()) process.stdout.write(`${JSON.stringify({ id: voiceId(text), text })}\n`);
