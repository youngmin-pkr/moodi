// 루트의 index.html / style.css / app.js 를 하나의 HTML 문자열로 합쳐 src/moodiHtml.js 로 만듭니다.
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..', '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');

let html = read('index.html');
const css = read('style.css');
const js = read('app.js');
if (js.includes('</script')) throw new Error('app.js contains </script');

html = html
  .replace('<link rel="manifest" href="manifest.json">', '')
  .replace('<link rel="stylesheet" href="style.css">', () => `<style>${css}</style>`)
  .replace('<script src="app.js"></script>', () => `<script>${js}</script>`);
if (html.includes('href="style.css"') || html.includes('src="app.js"')) throw new Error('inline failed');

fs.writeFileSync(
  path.join(__dirname, '..', 'src', 'moodiHtml.js'),
  `// 자동 생성 파일입니다. 직접 수정하지 말고 \`npm run build:web\` 을 실행하세요.\nexport default ${JSON.stringify(html)};\n`
);
console.log('src/moodiHtml.js 생성 완료 (' + html.length + ' bytes)');
