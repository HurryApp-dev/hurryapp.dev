"use client";

import { Check, ExternalLink, Gift, ScrollText, type LucideIcon } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useLanguage } from "@/i18n/LanguageContext";
import { useReveal } from "@/hooks/use-reveal";
import { ferramentas, type FerramentaIcone } from "@/data/gratuitos";

const icones: Record<FerramentaIcone, LucideIcon> = {
  teleprompter: ScrollText,
};

const Gratuitos = () => {
  const { language, t } = useLanguage();
  useReveal();

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 pb-20">
        <div className="container mx-auto px-4">
          <header data-reveal className="max-w-3xl mx-auto mb-14 flex flex-col items-center gap-3.5 text-center">
            <span className="eyebrow">{`// ${t("free.eyebrow")}`}</span>
            <h1 className="text-balance font-display text-3xl md:text-4xl font-bold leading-[1.1] tracking-[-0.02em]">
              {t("free.title")} <span className="text-gradient-brand">{t("free.titleHighlight")}</span>
            </h1>
            <p className="text-muted-foreground">{t("free.subtitle")}</p>
          </header>

          <div className="max-w-5xl mx-auto flex flex-wrap justify-center gap-6">
            {ferramentas.map((ferramenta) => {
              const Icone = icones[ferramenta.icone];
              return (
                <article
                  key={ferramenta.slug}
                  data-reveal
                  className="glass-card flex w-full flex-col p-6 md:p-8 md:basis-[calc(50%-0.75rem)]"
                >
                  <span className="mb-5 inline-flex w-fit items-center gap-1.5 rounded-full border border-brand-yellow/50 bg-brand-yellow/10 px-3 py-1 text-xs font-semibold text-brand-yellow">
                    <Gift className="h-3.5 w-3.5" aria-hidden="true" />
                    {t("free.badge")}
                  </span>

                  <div className="mb-3 flex items-center gap-3">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary/10">
                      <Icone className="h-6 w-6 text-primary" aria-hidden="true" />
                    </span>
                    <h2 className="text-2xl font-semibold">{ferramenta.nome[language]}</h2>
                  </div>

                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {ferramenta.descricao[language]}
                  </p>

                  <ul className="mt-5 space-y-2 text-sm">
                    {ferramenta.destaques.map((destaque) => (
                      <li key={destaque.pt} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
                        <span>{destaque[language]}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-auto pt-8">
                    <a
                      href={ferramenta.href}
                      target="_blank"
                      rel="noopener"
                      className="btn btn-primary"
                    >
                      {ferramenta.botao[language]}
                      <ExternalLink className="h-4 w-4" aria-hidden="true" />
                      <span className="sr-only">{t("free.newTab")}</span>
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Gratuitos;
