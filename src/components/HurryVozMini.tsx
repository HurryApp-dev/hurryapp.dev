"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { PhoneOff } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageContext";
import { useHurryVoz } from "@/voz/HurryVozProvider";
import { HurryVozOrbe } from "@/components/HurryVozOrbe";

// Botão flutuante: aparece com a conversa ativa quando o cartão não está na tela.
const HurryVozMini = () => {
  const { t } = useLanguage();
  const { status, falando, encerrar, segundosRestantes } = useHurryVoz();
  const pathname = usePathname();
  const [cartaoVisivel, setCartaoVisivel] = useState(false);

  useEffect(() => {
    if (pathname !== "/") return;
    let io: IntersectionObserver | null = null;
    const procurar = window.setInterval(() => {
      const el = document.querySelector("[data-hurry-voz-card]");
      if (!el) return;
      window.clearInterval(procurar);
      io = new IntersectionObserver(([e]) => setCartaoVisivel(e.isIntersecting), { threshold: 0.2 });
      io.observe(el);
    }, 150);
    return () => {
      window.clearInterval(procurar);
      io?.disconnect();
      setCartaoVisivel(false);
    };
  }, [pathname]);

  if (status !== "connected" || (pathname === "/" && cartaoVisivel)) return null;

  return (
    <button
      type="button"
      onClick={encerrar}
      className="btn btn-secondary fixed bottom-4 right-4 z-50 gap-2 pl-2 shadow-glow"
    >
      <HurryVozOrbe ativo falando={falando} tamanho="h-8 w-8" />
      <PhoneOff className="h-4 w-4" aria-hidden="true" />
      {t("voz.encerrarCurto")}
      {segundosRestantes !== null && (
        <span className="font-mono text-xs text-brand-yellow">{segundosRestantes}s</span>
      )}
    </button>
  );
};

export default HurryVozMini;
