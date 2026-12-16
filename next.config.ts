import type { NextConfig } from "next";
import createMDX from "@next/mdx";

// Cabeçalhos de segurança (auditoria de 16/12/2026). A CSP está só em modo de relatório
// (Content-Security-Policy-Report-Only): não bloqueia nada, só avisa no console. Ela só vira
// a versão que bloqueia depois de testar o Hurry (voz) e o /teleprompter num celular de verdade.
// Origens liberadas, e por quê:
// - api.elevenlabs.io (https + wss): o assistente de voz Hurry (conexão por WebSocket).
// - fonts.googleapis.com / fonts.gstatic.com: só o /teleprompter (public/teleprompter/index.html).
// - blob: / data: em media-src e worker-src: gravação do teleprompter e áudio da voz (AudioWorklet).
// - 'unsafe-inline' em script-src e style-src: o Next injeta scripts e estilos inline.
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  "img-src 'self' data: blob:",
  "media-src 'self' blob: data:",
  "connect-src 'self' https://api.elevenlabs.io wss://api.elevenlabs.io",
  "worker-src 'self' blob:",
  "frame-src 'none'",
  "frame-ancestors 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

const securityHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  // Microfone (Hurry) e câmera + microfone (/teleprompter) ficam liberados só para o próprio site.
  {
    key: "Permissions-Policy",
    value:
      "camera=(self), microphone=(self), geolocation=(), payment=(), usb=(), bluetooth=(), serial=(), midi=(), magnetometer=(), gyroscope=(), accelerometer=()",
  },
  { key: "Content-Security-Policy-Report-Only", value: csp },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // O next dev reescreve o AGENTS.md sozinho; aqui o conteúdo é mantido à mão.
  agentRules: false,
  pageExtensions: ["ts", "tsx", "md", "mdx"],
  // O endereço oficial é o www: quem chega pelo domínio sem www vai para a mesma página no www
  // (308, permanente; o caminho e a query vão junto).
  // Ferramentas em HTML puro dentro de public/ (ex.: public/teleprompter/index.html) respondem
  // no endereço sem "/index.html".
  async rewrites() {
    return [{ source: "/teleprompter", destination: "/teleprompter/index.html" }];
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "hurryapp.dev" }],
        destination: "https://www.hurryapp.dev/:path*",
        permanent: true,
      },
    ];
  },
};

// Plugins por nome (texto): é o que o Turbopack aceita. O remark-frontmatter só
// faz o bloco `---` do topo do post não aparecer no texto; os campos são lidos
// por src/lib/blog.ts.
const withMDX = createMDX({
  options: { remarkPlugins: ["remark-frontmatter"] },
});

export default withMDX(nextConfig);
