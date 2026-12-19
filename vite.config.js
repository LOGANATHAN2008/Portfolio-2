import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CONFIG_FILE = path.resolve(__dirname, 'public', 'portfolio-config.json');

/**
 * Vite plugin providing real-time cross-browser/cross-profile sync via
 * REST (/api/portfolio-state) + Server-Sent Events (/api/portfolio-stream)
 * and persisting live Admin customizations to public/portfolio-config.json.
 */
function portfolioLiveSyncPlugin() {
  const sseClients = new Set();

  const readSavedState = () => {
    try {
      if (!fs.existsSync(CONFIG_FILE)) return null;
      const raw = fs.readFileSync(CONFIG_FILE, 'utf8');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  };

  const broadcast = (payload) => {
    const dataStr = `data: ${JSON.stringify(payload)}\n\n`;
    for (const res of sseClients) {
      try {
        res.write(dataStr);
      } catch {
        sseClients.delete(res);
      }
    }
  };

  const attachMiddleware = (middlewares) => {
    middlewares.use('/api/portfolio-stream', (req, res, next) => {
      if (req.method !== 'GET') return next();
      res.writeHead(200, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive',
      });
      res.write('retry: 1500\n\n');
      const current = readSavedState();
      if (current) {
        res.write(`data: ${JSON.stringify(current)}\n\n`);
      }
      sseClients.add(res);
      req.on('close', () => {
        sseClients.delete(res);
      });
    });

    middlewares.use('/api/portfolio-state', (req, res, next) => {
      if (req.method === 'GET') {
        const current = readSavedState();
        res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
        res.end(JSON.stringify(current || {}));
        return;
      }

      if (req.method === 'POST') {
        let body = '';
        req.on('data', (chunk) => {
          body += chunk;
          if (body.length > 12 * 1024 * 1024) {
            req.destroy();
          }
        });
        req.on('end', () => {
          try {
            const parsed = JSON.parse(body || '{}');
            const payload = {
              data: parsed.data || null,
              settings: parsed.settings || null,
              clientId: parsed.clientId || null,
              updatedAt: Date.now(),
            };
            fs.mkdirSync(path.dirname(CONFIG_FILE), { recursive: true });
            fs.writeFileSync(CONFIG_FILE, JSON.stringify(payload, null, 2), 'utf8');
            broadcast(payload);
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ ok: true, updatedAt: payload.updatedAt }));
          } catch (err) {
            res.writeHead(400, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ ok: false, error: err?.message || 'Invalid JSON' }));
          }
        });
        return;
      }

      if (req.method === 'DELETE') {
        try {
          if (fs.existsSync(CONFIG_FILE)) {
            fs.unlinkSync(CONFIG_FILE);
          }
          const payload = { reset: true, updatedAt: Date.now() };
          broadcast(payload);
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ ok: true }));
        } catch (err) {
          res.writeHead(500, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ ok: false, error: err?.message || 'Failed to reset' }));
        }
        return;
      }

      next();
    });
  };

  return {
    name: 'portfolio-live-sync',
    configureServer(server) {
      attachMiddleware(server.middlewares);
    },
    configurePreviewServer(server) {
      attachMiddleware(server.middlewares);
    },
  };
}

export default defineConfig({
  plugins: [react(), portfolioLiveSyncPlugin()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom'],
          'animation-vendor': ['framer-motion', 'gsap'],
          'ui-vendor': ['lucide-react', 'lenis', 'ogl'],
        },
      },
    },
  },
});
