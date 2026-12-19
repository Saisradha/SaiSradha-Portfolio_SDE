import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';

// Keep styles split for editing, with one render-blocking request in the export.
const source = await readFile('index.html', 'utf8');
const pattern = /<link rel="stylesheet" href="(styles\/[\w-]+\.css)">/g;
const styleLinks = [...source.matchAll(pattern)];
if (!styleLinks.length) throw Error('Could not find the screen stylesheets');
const styles = await Promise.all(styleLinks.map(([,file]) => readFile(file,'utf8')));
const html = source.replace(pattern, (tag, path) =>
  path === styleLinks[0][1] ? '<link rel="stylesheet" href="styles/site.css">' : ''
).replace(/\n( +\n)+/g, '\n');

await mkdir('dist/styles', { recursive: true });
await Promise.all([
  writeFile('dist/index.html', html),
  writeFile('dist/styles/site.css', styles.join('\n')),
  ...['robots.txt', 'sitemap.xml', 'assets', 'scripts', 'data', 'styles/print.css']
    .map(file => cp(file, 'dist/' + file, { recursive: true })),
]);
console.log('Static website exported to dist/');
