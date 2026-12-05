'use strict';

// Builds the whole game into one self-contained page: docs/index.html (served by GitHub Pages).
// Usage: node build.js

const fs = require('fs');
const path = require('path');

const src = (name) => fs.readFileSync(path.join(__dirname, 'src', name), 'utf8');
const voiceDir = path.join(__dirname, 'docs', 'v');
const voiceIds = fs.existsSync(voiceDir) ? fs.readdirSync(voiceDir).filter((f) => f.endsWith('.mp3')).map((f) => f.slice(0, -4)).sort() : [];
const voiceList = `// Recorded sentences in docs/v (made by tools/voices.py).\nconst VOICE_FILES = new Set(${JSON.stringify(voiceIds)});\n`;

const scripts = voiceList + ['data.js', 'art.js', 'audio.js', 'core.js', 'learn.js', 'play.js', 'games.js', 'screens.js']
  .map((name) => `// ---- ${name} ----\n${src(name).replace(/^'use strict';\s*/, '')}`)
  .join('\n');

const page = `<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, user-scalable=no">
<meta name="theme-color" content="#bfe6ff">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="description" content="Flimmis Wortreise: ein Tipp-Spiel für Kinder, die mit zehn Fingern schreiben und Deutsch lernen.">
<title>Flimmis Wortreise</title>
<link rel="icon" href="data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">🌟</text></svg>')}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Andika:wght@400;700&family=Baloo+2:wght@500;700;800&display=swap">
<style>
${src('style.css')}
</style>
</head>
<body>
<div id="app"></div>
<script>
'use strict';
${scripts}
</script>
</body>
</html>
`;

fs.mkdirSync(path.join(__dirname, 'docs'), { recursive: true });
fs.writeFileSync(path.join(__dirname, 'docs', 'index.html'), page);
console.log(`docs/index.html: ${(page.length / 1024).toFixed(1)} KB`);
