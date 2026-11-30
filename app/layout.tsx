import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import Providers from "@/components/Providers";
import { listarPosts } from "@/lib/blogFs";
import "@/index.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-inter",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const SITE = "https://www.hurryapp.dev";
const TITULO = "HurryApp — Automação com IA para a sua empresa";
const DESCRICAO =
  "A gente automatiza a rotina da sua empresa com IA: relatórios que chegam sozinhos, cobrança e atendimento no WhatsApp, atendentes de voz e soluções sob medida. Converse agora com a nossa IA no site.";
const DESCRICAO_SOCIAL =
  "Converse agora, por voz, com a nossa IA. A gente automatiza a rotina da sua empresa: relatórios, cobrança e atendimento no WhatsApp com IA.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: TITULO,
  description: DESCRICAO,
  authors: [{ name: "HurryApp" }],
  alternates: { canonical: "/" },
  icons: { icon: [{ url: "/favicon.png", type: "image/png" }] },
  openGraph: {
    type: "website",
    url: `${SITE}/`,
    title: TITULO,
    description: DESCRICAO_SOCIAL,
    images: [`${SITE}/og-image.png`],
  },
  twitter: {
    card: "summary_large_image",
    title: TITULO,
    description: DESCRICAO_SOCIAL,
    images: [`${SITE}/og-image.png`],
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE}/#organization`,
      name: "HurryApp",
      url: `${SITE}/`,
      logo: `${SITE}/favicon.png`,
      description: "Automação de rotinas de empresas com IA: relatórios, cobrança e atendimento no WhatsApp, atendentes de voz e soluções sob medida.",
    },
    {
      "@type": "WebSite",
      "@id": `${SITE}/#website`,
      url: `${SITE}/`,
      name: "HurryApp",
      inLanguage: "pt-BR",
      publisher: { "@id": `${SITE}/#organization` },
    },
    {
      "@type": "Service",
      name: "Automação com IA e soluções sob medida",
      serviceType: "Desenvolvimento de software No-code e IA",
      provider: { "@id": `${SITE}/#organization` },
      areaServed: "BR",
      url: `${SITE}/`,
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Serviços HurryApp",
        itemListElement: [
          "Desenvolvimento de aplicativos No-code",
          "Integrações de API e pagamentos",
          "Automações em N8N e WhatsApp",
          "Inclusão de IA em aplicações",
          "Testes de aplicativos e relatório de UI/UX",
        ].map((name) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name } })),
      },
    },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable}`}>
      <head>
        <link rel="alternate" type="application/rss+xml" title="Blog HurryApp" href="/blog/rss.xml" />
      </head>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\u003c") }}
        />
        <Providers temBlog={listarPosts().length > 0}>{children}</Providers>
      </body>
    </html>
  );
}
