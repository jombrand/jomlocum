import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

// Static build → any HTTPS host (cPanel / Cloudflare Pages / GitHub Pages). base "./" so it works from any path.
// CSP is injected as a <meta> tag at build time (static hosts can't set headers). connect-src is pinned to the API origin from VITE_API_URL.
// Not expressible in <meta>: frame-ancestors (Telegram embeds the Mini App, so it must stay open anyway).
const DEFAULT_API = "https://zrfgvwlnnnfthlpajldr.supabase.co/functions/v1/api";
function csp(mode: string): Plugin {
  return {
    name: "locumjom-csp",
    apply: "build",
    transformIndexHtml(html) {
      // OFF by default (27 Dec: web + Mini App sign-in broke after it shipped; real Telegram scripts can't be tested from CI).
      // Enable with VITE_CSP=on only after testing in a real Telegram client + the Login Widget.
      if ((process.env.VITE_CSP ?? "off") !== "on") return html;
      const api = loadEnv(mode, process.cwd(), "VITE_").VITE_API_URL || process.env.VITE_API_URL || DEFAULT_API;
      let origin = "";
      try { origin = new URL(api).origin; } catch { /* relative /api → same origin ('self') */ }
      const policy = [
        "default-src 'none'",
        "script-src 'self' 'unsafe-eval' https://telegram.org",   // Mini App SDK + Login Widget; the widget runs data-onauth via eval (inline scripts stay blocked)
        "style-src 'self' 'unsafe-inline'",                  // React inline style attributes
        `connect-src 'self' ${origin}`.trim(),
        "img-src 'self' data: https://telegram.org https://*.telegram.org https://*.cdn-telegram.org",
        "font-src 'self' data:",
        "frame-src https://oauth.telegram.org",              // Login Widget iframe
        "form-action 'none'",
        "base-uri 'none'",
        "object-src 'none'",
        "manifest-src 'self'",
      ].join("; ");
      return html.replace("<head>", `<head>\n    <meta http-equiv="Content-Security-Policy" content="${policy}" />\n    <meta name="referrer" content="strict-origin-when-cross-origin" />`);
    },
  };
}

export default defineConfig(({ mode }) => ({ plugins: [react(), csp(mode)], base: "./", build: { target: "es2020", sourcemap: false } }));
