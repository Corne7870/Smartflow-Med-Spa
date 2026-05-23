const fs = require('fs');
let html = fs.readFileSync('index.html', 'utf8');

html = html.replace(/💉|🧪/g, '✚');
html = html.replace(/✨|🌟|💎/g, '✧');
html = html.replace(/🔬|💧|🩸/g, '◈');
html = html.replace(/📋|🎨/g, '❖');
html = html.replace(/💳|🏥/g, '✚');
html = html.replace(/💬|✉️|✉/g, '✉');
html = html.replace(/👋/g, '✧');
html = html.replace(/📸/g, 'IG');
html = html.replace(/📍/g, '⚲');
html = html.replace(/📞/g, '℡');
html = html.replace(/🕐/g, '◷');
html = html.replace(/📘/g, 'FB');
html = html.replace(/▶️/g, 'YT');
html = html.replace(/♡/g, '❤');
html = html.replace(/⚕/g, '✚');

fs.writeFileSync('index.html', html, 'utf8');
console.log('Emojis replaced.');
