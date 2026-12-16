import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// En desarrollo, sirve las funciones de /api (las mismas que usa Vercel en producción)
// para que `npm run dev` funcione sin instalar el CLI de Vercel.
function devApi() {
  return {
    name: 'dev-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url, 'http://localhost');
        const match = url.pathname.match(/^\/api\/([\w-]+)$/);
        if (!match) return next();

        let mod;
        try {
          mod = await server.ssrLoadModule(`/api/${match[1]}.js`);
        } catch {
          res.statusCode = 404;
          return res.end('Not found');
        }

        let raw = '';
        for await (const chunk of req) raw += chunk;
        req.query = Object.fromEntries(url.searchParams);
        try { req.body = raw ? JSON.parse(raw) : {}; } catch { req.body = raw; }
        res.status = (code) => { res.statusCode = code; return res; };
        res.json = (data) => { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(data)); return res; };

        try {
          await mod.default(req, res);
        } catch (err) {
          console.error(err);
          if (!res.writableEnded) res.status(500).json({ error: 'Error interno.' });
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  // Carga WOMPI_* desde .env.local (sin prefijo VITE_, así NUNCA se incluyen en el bundle del navegador).
  const env = loadEnv(mode, process.cwd(), 'WOMPI_');
  Object.assign(process.env, env);

  return {
    plugins: [react(), tailwindcss(), devApi()],
  };
});
