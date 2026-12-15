import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderCv, renderProject, pageMeta } from './static-render.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const project = path.resolve(here, '..');
const output = path.join(project, 'dist');
const base = '/M-Designer-portfolio-v3/creative-v3/';
const catalog = JSON.parse(await readFile(path.join(project, 'src/data/catalog.generated.json'), 'utf8'));
const template = await readFile(path.join(output, 'index.html'), 'utf8');

function withApp(html, content, view) {
  const page = html.replace(/<main id="main-content"[^>]*>[\s\S]*?<\/main>/, `<main id="main-content" data-view="${view}">${content}</main>`);
  return page.replace(/href="#(selected|work|approach|about|contact|top)"/g, `href="${base}#$1"`);
}

function withMeta(html, title, description) {
  const safeTitle = title.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  const safeDescription = description.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  return html.replace(/<title>[\s\S]*?<\/title>/, `<title>${safeTitle}</title>`)
    .replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${safeDescription}">`);
}

const cv = withMeta(withApp(template, renderCv(catalog), 'cv'), 'السيرة الذاتية — محمد المصري | M DESIGNER', 'السيرة الذاتية لمحمد المصري، مصمم جرافيك وإعلانات سوشيال ميديا في مكة المكرمة.');
const cvPath = path.join(output, 'cv/index.html');
await mkdir(path.dirname(cvPath), { recursive: true });
await writeFile(cvPath, cv);

for (const work of catalog.works) {
  const metadata = pageMeta(work);
  const html = withMeta(withApp(template, renderProject(catalog, work), 'project'), metadata.title, metadata.description);
  const target = path.join(output, 'work', work.id, 'index.html');
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, html);
}

console.log(`Static route generation complete: CV plus ${catalog.works.length} project pages.`);
