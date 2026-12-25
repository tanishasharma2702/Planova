import { defineConfig, loadEnv, Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// Server-Side Zero-Cost Gemini Proxy Plugin for Vite Dev Server (College Live Demo)
// Reads GEMINI_API_KEY from server environment (.env) and never sends it to client bundle.
const geminiDevProxyPlugin = (apiKey: string, defaultModel: string): Plugin => ({
  name: 'gemini-dev-proxy',
  configureServer(server) {
    server.middlewares.use('/api/gemini/generateContent', async (req, res) => {
      if (req.method !== 'POST') {
        res.statusCode = 405;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ error: { message: 'Method not allowed. Use POST.' } }));
        return;
      }

      if (!apiKey || apiKey.trim() === '') {
        res.statusCode = 503;
        res.setHeader('Content-Type', 'application/json');
        res.end(
          JSON.stringify({
            error: {
              code: 'API_KEY_MISSING',
              message:
                'Gemini API key is not configured on the server. Please add GEMINI_API_KEY to your .env file in the workspace root.',
              messageHi:
                'सर्वर पर जेमिनी एपीआई कुंजी (GEMINI_API_KEY) कॉन्फ़िगर नहीं है। कृपया .env फ़ाइल में कुंजी जोड़ें।',
            },
          })
        );
        return;
      }

      let body = '';
      req.on('data', (chunk) => {
        body += chunk;
      });

      req.on('end', async () => {
        try {
          const parsed = JSON.parse(body || '{}');

          // STRICT ZERO-COST RULE: Only allow verified free-tier models. Never allow paid models.
          const requestedModel = parsed.model || defaultModel || 'gemini-3.5-flash';
          const allowedFreeModels = [
            'gemini-3.5-flash',
            'gemini-3.5-flash-lite',
            'gemini-3.1-flash-lite',
          ];

          if (!allowedFreeModels.some((m) => requestedModel.toLowerCase().includes(m))) {
            res.statusCode = 400;
            res.setHeader('Content-Type', 'application/json');
            res.end(
              JSON.stringify({
                error: {
                  code: 'DISALLOWED_PAID_MODEL',
                  message: `Model "${requestedModel}" is not an eligible free-tier model. PLANOVA strictly permits free flash models only.`,
                  messageHi: `मॉडल "${requestedModel}" निःशुल्क मॉडल नहीं है। प्लानोवा केवल निःशुल्क फ़्लैश मॉडल की अनुमति देता है।`,
                },
              })
            );
            return;
          }

          const targetUrl = `https://generativelanguage.googleapis.com/v1beta/models/${requestedModel}:generateContent?key=${apiKey}`;

          const payload = {
            contents: parsed.contents,
            generationConfig: parsed.generationConfig,
            systemInstruction: parsed.systemInstruction,
          };

          let apiResponse = await fetch(targetUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          });

          // High-demand resilience: if primary flash model returns 503 (temporary spike) or 404, fallback to gemini-3.5-flash-lite
          if ((apiResponse.status === 503 || apiResponse.status === 404) && requestedModel !== 'gemini-3.5-flash-lite') {
            const fallbackUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`;
            const fallbackResp = await fetch(fallbackUrl, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload),
            });
            if (fallbackResp.ok) {
              apiResponse = fallbackResp;
            }
          }

          const data = await apiResponse.json();

          res.statusCode = apiResponse.status;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify(data));
        } catch (err: any) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(
            JSON.stringify({
              error: {
                code: 'INTERNAL_PROXY_ERROR',
                message: err.message || 'Internal proxy error',
                messageHi: 'सर्वर प्रॉक्सी में आंतरिक त्रुटि हुई।',
              },
            })
          );
        }
      });
    });
  },
});

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // Load server-side environment variables (without requiring VITE_ prefix)
  const env = loadEnv(mode, process.cwd(), '');
  const apiKey = env.GEMINI_API_KEY || process.env.GEMINI_API_KEY || '';
  const defaultModel = env.GEMINI_MODEL || process.env.GEMINI_MODEL || 'gemini-3.5-flash';

  return {
    plugins: [react(), geminiDevProxyPlugin(apiKey, defaultModel)],
    resolve: {
      alias: {
        '@': path.resolve(process.cwd(), './src'),
      },
    },
    server: {
      port: 3000,
      open: false,
    },
    build: {
      chunkSizeWarningLimit: 1200,
      rollupOptions: {
        output: {
          manualChunks: {
            'vendor-react': ['react', 'react-dom', 'react-router-dom'],
            'vendor-three': ['three', '@react-three/fiber', '@react-three/drei'],
            'vendor-firebase': ['firebase/app', 'firebase/auth', 'firebase/firestore'],
          },
        },
      },
    },
  };
});
