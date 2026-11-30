"use client";

// Orbe da Hurry (v2): esfera de vidro com luz liquida e anel de 72 tracos.
// Estados: parado (respira), ouvindo (anel oscila de leve), falando (anel alto e rapido).
// Os estilos e keyframes (prefixo hurry-orbe-) ficam em src/index.css;
// prefers-reduced-motion para tudo la.
const TRACOS = Array.from({ length: 72 }, (_, k) => ({
  a: k * 5,
  d: -(Math.abs(Math.sin(k * 0.7)) * 0.9),
}));

export function HurryVozOrbe({
  ativo,
  falando,
  tamanho = "h-40 w-40",
}: {
  ativo: boolean;
  falando: boolean;
  tamanho?: string;
}) {
  const estado = !ativo ? "parado" : falando ? "falando" : "ouvindo";
  return (
    <div aria-hidden="true" data-estado={estado} className={`hurry-orbe relative shrink-0 ${tamanho}`}>
      <div className="hurry-orbe-aura" />
      <div className="hurry-orbe-anel">
        {TRACOS.map((t) => (
          <div
            key={t.a}
            className="hurry-orbe-giro"
            style={{ "--a": `${t.a}deg` } as React.CSSProperties}
          >
            <i
              className="hurry-orbe-traco"
              style={{ "--d": `${t.d.toFixed(2)}s` } as React.CSSProperties}
            />
          </div>
        ))}
      </div>
      <div className="hurry-orbe-esfera">
        <b className="hurry-orbe-mancha hurry-orbe-m1" />
        <b className="hurry-orbe-mancha hurry-orbe-m2" />
        <b className="hurry-orbe-mancha hurry-orbe-m3" />
        <b className="hurry-orbe-mancha hurry-orbe-m4" />
      </div>
      <div className="hurry-orbe-vidro" />
    </div>
  );
}
