import fs from 'node:fs';
import path from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

/**
 * Netlify forwards /api and /uploads to the backend site, so the browser only ever talks to one
 * address and the sign-in cookie is not blocked as a third-party cookie. Other paths open the app.
 */
function netlifyRedirects(backend) {
  let outDir;
  return {
    name: 'netlify-redirects',
    apply: 'build',
    configResolved(config) { outDir = path.resolve(config.root, config.build.outDir); },
    buildStart() {
      if (!backend && process.env.NETLIFY) this.error('Set BACKEND_URL in the Netlify environment variables to the address of the backend site, then deploy again.');
      if (backend && !/^https:\/\/[^/\s]+$/.test(backend)) this.error('BACKEND_URL must look like https://your-backend.netlify.app');
    },
    writeBundle() {
      const rules = backend ? [`/api/* ${backend}/api/:splat 200!`, `/uploads/* ${backend}/uploads/:splat 200!`] : [];
      fs.writeFileSync(path.join(outDir, '_redirects'), `${[...rules, '/* /index.html 200'].join('\n')}\n`);
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, import.meta.dirname, '');
  const target = env.API_PROXY_TARGET || 'http://localhost:5000';
  return {
    plugins: [react(), tailwindcss(), netlifyRedirects(env.BACKEND_URL?.trim().replace(/\/+$/, ''))],
    server: { port: 5173, strictPort: true, proxy: Object.fromEntries(['/api', '/uploads'].map((path) => [path, { target, changeOrigin: true }])) },
  };
});
