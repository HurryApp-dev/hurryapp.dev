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

          <div className="max-w-4xl mx-auto space-y-8">
            {ferramentas.map((ferramenta) => {
              const Icone = icones[ferramenta.icone];
              return (
                <article
                  key={ferramenta.slug}
                  data-reveal
                  className="glass-card flex flex-col gap-8 p-6 md:flex-row-reverse md:items-center md:p-10"
                >
                  {ferramenta.imagem && (
                    // Moldura de celular feita em CSS: aro metálico, borda preta, ilha da câmera e botões laterais.
                    // No celular vem depois do texto (order-last); no computador fica à direita.
                    <div className="relative order-last mx-auto w-48 shrink-0 md:order-none md:mx-0 md:w-56">
                      <span aria-hidden="true" className="absolute -left-[3px] top-[18%] h-8 w-[3px] rounded-l bg-[hsl(222_12%_30%)]" />
                      <span aria-hidden="true" className="absolute -left-[3px] top-[27%] h-12 w-[3px] rounded-l bg-[hsl(222_12%_30%)]" />
                      <span aria-hidden="true" className="absolute -left-[3px] top-[37%] h-12 w-[3px] rounded-l bg-[hsl(222_12%_30%)]" />
                      <span aria-hidden="true" className="absolute -right-[3px] top-[30%] h-16 w-[3px] rounded-r bg-[hsl(222_12%_30%)]" />
                      <div className="rounded-[2.75rem] bg-gradient-to-b from-[hsl(222_14%_42%)] via-[hsl(222_14%_22%)] to-[hsl(222_14%_34%)] p-[3px] shadow-[0_30px_70px_-25px_hsl(var(--brand-yellow)/.4),0_10px_30px_-10px_rgb(0_0_0/.8)]">
                        <div className="rounded-[2.6rem] bg-[#05070c] p-[10px]">
                          <div className="relative overflow-hidden rounded-[2.05rem]">
                            <img
                              src={ferramenta.imagem.src.src}
                              width={ferramenta.imagem.src.width}
                              height={ferramenta.imagem.src.height}
                              alt={ferramenta.imagem.alt[language]}
                              loading="lazy"
                              className="block h-auto w-full"
                            />
                            <span
                              aria-hidden="true"
                              className="absolute left-1/2 top-2.5 h-5 w-[34%] -translate-x-1/2 rounded-full bg-black ring-1 ring-white/5"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="flex flex-1 flex-col">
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
