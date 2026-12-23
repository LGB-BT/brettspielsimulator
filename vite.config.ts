import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { loadEnv, type Plugin } from 'vite'
import { defineConfig } from 'vitest/config'
import { relayUrls } from './src/net/relay-urls.ts'

// GitHub Pages erlaubt keine eigenen HTTP-Header, daher steht die CSP als Meta-Tag im Build.
const contentSecurityPolicy = (styles: string) => [
  "default-src 'none'",
  "script-src 'self' 'wasm-unsafe-eval'", // WebAssembly für die Physik (Rapier)
  `style-src ${styles}`,
  "img-src 'self' blob: data:",
  "font-src 'self'",
  // Live-Runden: Vermittlung (src/net/direct.ts) und Umweg (src/net/relay.ts)
  `connect-src 'self' blob: https://0.peerjs.com wss://0.peerjs.com ${relayUrls.map((url) => new URL(url).origin).join(' ')}`,
  "worker-src 'self' blob:",
  "base-uri 'none'",
  "form-action 'none'",
].join('; ')

const securityPolicyPlugin: Plugin = {
  name: 'content-security-policy',
  apply: 'build',
  transformIndexHtml: (_html, { path }) => [
    {
      tag: 'meta',
      attrs: {
        'http-equiv': 'Content-Security-Policy',
        // Die eingebauten Spiele zeichnen mit style-Attributen. Spielpakete kommen auf diese Seite nicht.
        content: contentSecurityPolicy(path.endsWith('/spielen.html') ? "'self' 'unsafe-inline'" : "'self'"),
      },
      injectTo: 'head-prepend',
    },
  ],
}

export default defineConfig(({ mode }) => {
  const basePath = loadEnv(mode, import.meta.dirname, '').BASE_PATH ?? ''
  return {
    base: basePath.endsWith('/') ? basePath : `${basePath}/`,
    plugins: [react(), tailwindcss(), securityPolicyPlugin],
    // Sonst lädt der Entwicklungsserver die Seite beim ersten gemeinsamen Tisch neu.
    optimizeDeps: { include: ['peerjs'] },
    build: { rolldownOptions: { input: ['index.html', 'spielen.html'] } },
    test: { include: ['tests/**/*.test.ts'] },
  }
})
