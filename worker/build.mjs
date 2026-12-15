import { mkdir, readFile, writeFile } from 'node:fs/promises';

const assets = {};
for (const [file, type] of Object.entries({
  'index.html': 'text/html',
  'app.js': 'text/javascript',
  'style.css': 'text/css'
})) {
  assets['/' + file] = { type: type + '; charset=utf-8', body: await readFile('dist/' + file, 'utf8') };
}
assets['/tobias-palasesuk.webp'] = {
  type: 'image/webp',
  body: (await readFile('dist/tobias-palasesuk.webp')).toString('base64'),
  base64: true
};
await mkdir('dist/server', { recursive: true });
await writeFile('dist/server/index.js',
  'const assets = ' + JSON.stringify(assets) + ';\n' + await readFile('worker/handler.mjs', 'utf8'));
