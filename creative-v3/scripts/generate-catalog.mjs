import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../..');
const input = path.join(repo, 'assets/js/data.js');
const outputDir = path.join(here, '../src/data');
const source = await readFile(input, 'utf8');
const lines = source.split(/\r?\n/);
const dataLine = lines.find((line) => line.startsWith('window.MD_DATA = '));
const brandsLine = lines.find((line) => line.startsWith('window.MD_BRANDS = '));

if (!dataLine) throw new Error(`MD_DATA was not found in ${input}`);
const data = JSON.parse(dataLine.slice('window.MD_DATA = '.length).replace(/;\s*$/, ''));
const brands = brandsLine
  ? JSON.parse(brandsLine.slice('window.MD_BRANDS = '.length).replace(/;\s*$/, ''))
  : {};

if (data.meta.totalWorks !== data.works.length) {
  throw new Error(`Metadata says ${data.meta.totalWorks} works, found ${data.works.length}`);
}
const versions = data.works.reduce((total, work) => total + work.imgs.length, 0);
if (data.meta.versions !== versions) {
  throw new Error(`Metadata says ${data.meta.versions} variants, found ${versions}`);
}

await mkdir(outputDir, { recursive: true });
await writeFile(path.join(outputDir, 'catalog.generated.json'), `${JSON.stringify(data)}\n`);
await writeFile(path.join(outputDir, 'brands.generated.json'), `${JSON.stringify(brands)}\n`);
console.log(`Catalog generated from repository data: ${data.works.length} works, ${versions} variants, ${Object.keys(data.cats).length} categories.`);
