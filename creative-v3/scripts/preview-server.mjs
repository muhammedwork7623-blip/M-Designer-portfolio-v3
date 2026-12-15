import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const prefix = '/M-Designer-portfolio-v3/';
const port = Number(process.env.PORT ?? 4173);
const contentTypes = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8',
};

createServer((request, response) => {
  let pathname;
  try { pathname = decodeURIComponent(new URL(request.url ?? '/', 'http://127.0.0.1').pathname); }
  catch { response.writeHead(400).end('Bad path'); return; }
  if (pathname === '/') { response.writeHead(302, { Location: `${prefix}creative-v3/` }).end(); return; }
  if (!pathname.startsWith(prefix)) { response.writeHead(404).end('Preview is served at the repository path.'); return; }
  const relative = pathname.slice(prefix.length);
  let target = path.resolve(root, ...relative.split('/').filter(Boolean));
  if (target !== root && !target.startsWith(`${root}${path.sep}`)) { response.writeHead(403).end('Forbidden'); return; }
  if (existsSync(target) && statSync(target).isDirectory()) target = path.join(target, 'index.html');
  if (!existsSync(target) || !statSync(target).isFile()) { response.writeHead(404).end('Not found'); return; }
  const type = contentTypes[path.extname(target).toLowerCase()] ?? 'application/octet-stream';
  response.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff' });
  createReadStream(target).pipe(response);
}).listen(port, '127.0.0.1', () => {
  console.log(`M DESIGNER V3 local preview: http://127.0.0.1:${port}${prefix}creative-v3/`);
});
