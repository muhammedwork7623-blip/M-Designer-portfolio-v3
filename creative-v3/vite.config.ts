import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import { renderHome } from './scripts/static-render.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const repository = path.resolve(here, '..');
const base = '/M-Designer-portfolio-v3/creative-v3/';
const catalogPath = path.join(here, 'src/data/catalog.generated.json');

function portfolioImages(): Plugin {
  return {
    name: 'm-designer-existing-portfolio-images',
    configureServer(server) {
      const imageDir = path.join(repository, 'assets/img');
      server.middlewares.use('/M-Designer-portfolio-v3/assets/img', (request, response, next) => {
        let name: string;
        try {
          name = decodeURIComponent((request.url ?? '').split('?')[0]).replace(/^\/+/, '');
        } catch {
          response.statusCode = 400;
          response.end('Bad image path');
          return;
        }
        if (!/^[a-z0-9-]+\.(?:webp|jpg|jpeg|png)$/i.test(name)) return next();
        const file = path.resolve(imageDir, name);
        if (!file.startsWith(`${imageDir}${path.sep}`) || !fs.existsSync(file)) return next();
        const type = path.extname(file).toLowerCase() === '.webp' ? 'image/webp' : path.extname(file).toLowerCase() === '.png' ? 'image/png' : 'image/jpeg';
        response.setHeader('Content-Type', type);
        response.setHeader('Cache-Control', 'public, max-age=3600');
        fs.createReadStream(file).pipe(response);
      });
    },
  };
}

function staticHome(): Plugin {
  return {
    name: 'm-designer-static-home',
    transformIndexHtml(html) {
      if (!fs.existsSync(catalogPath)) return html;
      const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
      return html.replace('<!-- V3_STATIC_CONTENT -->', renderHome(catalog));
    },
  };
}

export default defineConfig({
  root: path.join(here, 'app'),
  base,
  publicDir: path.join(here, 'public'),
  plugins: [portfolioImages(), staticHome()],
  resolve: { alias: { '@': path.join(here, 'src') } },
  server: { host: '127.0.0.1', fs: { allow: [here, repository] }, strictPort: true },
  build: {
    outDir: path.join(here, 'dist'),
    emptyOutDir: true,
    assetsDir: 'v3-assets',
    target: 'es2022',
    sourcemap: false,
    cssMinify: true,
  },
});
