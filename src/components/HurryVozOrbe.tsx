"use client";

// Orbe animado: pulsa forte quando a Hurry fala, suave quando ouve.
// prefers-reduced-motion: sem pulso (motion-safe).
export function HurryVozOrbe({
  ativo,
  falando,
  tamanho = "h-40 w-40",
}: {
  ativo: boolean;
  falando: boolean;
  tamanho?: string;
}) {
  const anim = !ativo ? "" : falando ? "motion-safe:animate-pulse" : "motion-safe:animate-[pulse_3s_ease-in-out_infinite]";
  return (
    <div aria-hidden="true" className={`relative shrink-0 ${tamanho}`}>
      <div
        className={`absolute inset-0 rounded-full bg-gradient-to-br from-primary to-accent blur-xl transition-opacity duration-500 ${
          falando ? "opacity-70" : ativo ? "opacity-40" : "opacity-25"
        } ${anim}`}
      />
      <div
        className={`absolute inset-[12%] rounded-full bg-gradient-to-br from-primary to-accent shadow-glow transition-transform duration-300 ${
          falando ? "scale-110" : "scale-100"
        } ${anim}`}
      />
      <div className="absolute inset-[34%] rounded-full bg-white/25 blur-md" />
    </div>
  );
}
