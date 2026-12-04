"use client";

import { useState, type FormEvent } from "react";
import { Check } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageContext";
import { useHurryVoz, type CampoDado, type PedidoDado } from "@/voz/HurryVozProvider";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const TIPO: Record<CampoDado, { type: string; autoComplete: string; inputMode?: "email" | "tel" }> = {
  nome: { type: "text", autoComplete: "name" },
  email: { type: "email", autoComplete: "email", inputMode: "email" },
  telefone: { type: "tel", autoComplete: "tel", inputMode: "tel" },
  empresa: { type: "text", autoComplete: "organization" },
};

// Janela em que a pessoa confere, por escrito, o dado que a Hurry entendeu (ou digita, se ela não entendeu).
const HurryVozDado = () => {
  const { pedidoDado, responderDado } = useHurryVoz();
  return (
    <Dialog open={pedidoDado !== null} onOpenChange={(aberto) => !aberto && responderDado(null)}>
      {pedidoDado && (
        // key: cada pedido novo começa com o valor que a Hurry entendeu.
        <Formulario key={`${pedidoDado.campo}:${pedidoDado.valor}`} pedido={pedidoDado} />
      )}
    </Dialog>
  );
};

const Formulario = ({ pedido }: { pedido: PedidoDado }) => {
  const { t } = useLanguage();
  const { responderDado, avisarAtividade } = useHurryVoz();
  const [valor, setValor] = useState(pedido.valor);
  const tipo = TIPO[pedido.campo];

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    if (valor.trim()) responderDado(valor);
  };

  return (
    <DialogContent className="sm:max-w-md">
      <DialogHeader>
        <DialogTitle>{t(pedido.valor ? "voz.dado.tituloConferir" : "voz.dado.tituloDigitar")}</DialogTitle>
        <DialogDescription>{t("voz.dado.descricao")}</DialogDescription>
      </DialogHeader>
      <form onSubmit={enviar} className="space-y-4">
        <div>
          <label htmlFor="hurry-dado" className="mb-1.5 block text-[13px] font-medium text-foreground/90">
            {t(`voz.dado.${pedido.campo}`)}
          </label>
          <input
            id="hurry-dado"
            type={tipo.type}
            inputMode={tipo.inputMode}
            autoComplete={tipo.autoComplete}
            value={valor}
            onChange={(e) => {
              setValor(e.target.value);
              avisarAtividade();
            }}
            className="field"
            autoFocus
            required
          />
        </div>
        {/* Cancelar à esquerda, ação principal à direita. */}
        <div className="-mx-6 flex items-center justify-between gap-3 border-t border-[hsl(222_30%_16%)] px-6 pt-4">
          <button type="button" onClick={() => responderDado(null)} className="btn btn-ghost">
            {t("voz.dado.cancelar")}
          </button>
          <button type="submit" disabled={!valor.trim()} className="btn btn-primary">
            <Check size={18} aria-hidden="true" />
            {t("voz.dado.confirmar")}
          </button>
        </div>
      </form>
    </DialogContent>
  );
};

export default HurryVozDado;
