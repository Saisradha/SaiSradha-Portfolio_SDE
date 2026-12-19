import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
import { join, resolve, extname, sep } from 'node:path';
import { gzipSync } from 'node:zlib';

const base = resolve(fileURLToPath(new URL('../', import.meta.url)), process.argv.includes('--dist') ? 'dist' : '.');
const mime = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.avif': 'image/avif',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml', '.pdf': 'application/pdf', '.ico': 'image/x-icon',
};
const config = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'));
const port = Number(process.env.PORT || 4173);
createServer(async (req, res) => {
  try {
    if (!['HEAD', 'GET'].includes(req.method)) return res.writeHead(405).end();
    const file = decodeURIComponent(new URL(req.url, 'http://localhost').pathname.slice(1)) || 'index.html';
    if (!/^(?:(?:assets|styles|scripts|data)\/[\w./-]+|index\.html|robots\.txt|sitemap\.xml|favicon\.ico)$/.test(file) ||
        file.includes('..')) return res.writeHead(404).end();
    const path = join(base, file);
    if (!path.startsWith(base + sep) || !(await stat(path)).isFile()) throw Error();
    let body = await readFile(path);
    const type = mime[extname(path)] || 'application/octet-stream';
    res.setHeader('Content-Type', type);
    for (const { key, value } of config.headers[0].headers) res.setHeader(key, value);
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Vary', 'Accept-Encoding');
    if (/\bgzip\b/.test(req.headers['accept-encoding'] || '') && /text|javascript|svg|xml/.test(type)) {
      body = gzipSync(body);
      res.setHeader('Content-Encoding', 'gzip');
    }
    res.setHeader('Content-Length', body.length);
    res.end(req.method === 'HEAD' ? null : body);
  } catch { res.writeHead(404).end('Not found'); }
}).listen(port, '127.0.0.1', function ready() {
  console.log(`SaiSradha OS → http://127.0.0.1:${this.address().port}`);
});
