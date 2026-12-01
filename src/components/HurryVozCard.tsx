"use client";

import Link from "next/link";
import { Loader2, Mic, PhoneOff } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageContext";
import { useHurryVoz } from "@/voz/HurryVozProvider";
import { HurryVozOrbe } from "@/components/HurryVozOrbe";

const HurryVozCard = () => {
  const { t } = useLanguage();
  const { status, falando, erro, esgotado, segundosRestantes, fimPorTempo, iniciar, encerrar } = useHurryVoz();
  const conectado = status === "connected";
  const conectando = status === "connecting";
  const contando = conectado && segundosRestantes !== null;

  const texto = conectando
    ? t("voz.conectando")
    : conectado
      ? falando
        ? t("voz.falando")
        : t("voz.ouvindo")
      : "";

  return (
    <div
      data-hurry-voz-card
      className="glass-card relative flex w-full max-w-md flex-col items-center gap-5 p-6 text-center md:p-8"
    >
      <span className="font-mono text-[11px] uppercase tracking-[.08em] text-[hsl(260_80%_82%)]">
        {"// "}
        {t("voz.etiqueta")}
      </span>
      <div>
        <h2 className="font-display text-2xl font-bold tracking-tight">{t("voz.titulo")}</h2>
        <p className="mt-2 text-sm text-muted-foreground">{t("voz.subtitulo")}</p>
      </div>

      <HurryVozOrbe ativo={conectado} falando={falando} />

      {esgotado && !conectado ? (
        <div className="flex flex-col items-center gap-3">
          <p className="text-sm text-foreground/90">{t("voz.esgotado")}</p>
          <Link href="/contato" className="btn btn-primary btn-lg">
            {t("voz.esgotadoCta")}
          </Link>
        </div>
      ) : conectado ? (
        <button type="button" onClick={encerrar} className="btn btn-secondary btn-lg">
          <PhoneOff className="h-4 w-4" aria-hidden="true" />
          {t("voz.encerrar")}
        </button>
      ) : (
        <button type="button" onClick={iniciar} disabled={conectando} className="btn btn-voz btn-lg">
          {conectando ? (
            <Loader2 className="h-4 w-4 animate-spin text-[hsl(320_90%_80%)]" aria-hidden="true" />
          ) : (
            <Mic className="h-4 w-4 text-[hsl(320_90%_80%)]" aria-hidden="true" />
          )}
          <span className="btn-voz-texto">{conectando ? t("voz.conectando") : t("voz.falar")}</span>
        </button>
      )}

      <p aria-live="polite" className="min-h-5 text-sm font-medium text-foreground/90">
        {texto}
        {contando && (
          <span className="ml-2 font-mono text-brand-yellow">
            · {t("voz.restam").replace("{s}", String(segundosRestantes))}
          </span>
        )}
      </p>
      {fimPorTempo && !conectado && !conectando && !esgotado && (
        <div className="flex flex-col items-center gap-3">
          <p className="text-sm text-foreground/90">{t("voz.fimTempo")}</p>
          <Link href="/contato" className="btn btn-secondary">
            {t("voz.esgotadoCta")}
          </Link>
        </div>
      )}
      {erro && !esgotado && (
        <p role="alert" className="text-sm text-destructive">
          {erro}
        </p>
      )}
      <p className="text-xs text-muted-foreground">{t("voz.nota")}</p>
    </div>
  );
};

export default HurryVozCard;
