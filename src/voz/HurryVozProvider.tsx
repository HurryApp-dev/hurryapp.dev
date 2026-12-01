"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { ConversationProvider, useConversation } from "@elevenlabs/react";
import { useLanguage } from "@/i18n/LanguageContext";

// ID público da agente (não é segredo).
const AGENT_ID = "agent_3501ktxvcarfedzap336h6vgc4h7";
const LIMITE_MS = 3 * 60 * 1000;

export type VozStatus = "idle" | "connecting" | "connected" | "error";

export type RascunhoReuniao = {
  nome?: string;
  email?: string;
  whatsapp?: string;
  necessidade?: string;
};

type VozContexto = {
  status: VozStatus;
  falando: boolean;
  erro: string | null;
  // A agente bateu o limite diário de conversas (painel do ElevenLabs).
  esgotado: boolean;
  iniciar: () => Promise<void>;
  encerrar: () => void;
  ultimaFala: string;
  rascunhoReuniao: RascunhoReuniao | null;
  limparRascunho: () => void;
};

const Ctx = createContext<VozContexto | null>(null);

export const useHurryVoz = () => {
  const v = useContext(Ctx);
  if (!v) throw new Error("useHurryVoz fora do HurryVozProvider");
  return v;
};

const SECOES: Record<string, { rota: string; ancora?: string }> = {
  servicos: { rota: "/", ancora: "services" },
  portfolio: { rota: "/", ancora: "portfolio" },
  depoimentos: { rota: "/", ancora: "depoimentos" },
  reuniao: { rota: "/contato" },
  contato: { rota: "/contato" },
  orcamento: { rota: "/orcamento" },
  inicio: { rota: "/" },
};

const CHAVE_ESGOTADO = "hurry-voz-esgotado";
const hoje = () => new Date().toISOString().slice(0, 10);
const ehLimiteDiario = (texto?: string) => /daily limit/i.test(texto ?? "");

// Espera o elemento existir (a rota pode ter acabado de trocar) e rola até ele.
function rolarAte(id: string) {
  let tentativas = 0;
  const t = window.setInterval(() => {
    const el = document.getElementById(id);
    tentativas += 1;
    if (el) {
      window.clearInterval(t);
      el.scrollIntoView({ behavior: "smooth" });
    } else if (tentativas > 30) {
      window.clearInterval(t);
    }
  }, 100);
}

// Android (S25, Chrome 158): ~1 s após conectar, o AudioContext do microfone do SDK recebe "error"
// e fica suspended; o SDK não retoma e nenhum user_audio_chunk sai. Retomar resolve (testado em 30/11/2026).
function instalarRetomadaDoAudioNoAndroid() {
  if (typeof window === "undefined" || !/Android/i.test(navigator.userAgent)) return;
  const w = window as unknown as { AudioContext: typeof AudioContext; __hurryRetomada?: boolean };
  if (w.__hurryRetomada) return;
  const Original = w.AudioContext;
  function ComRetomada(opts?: AudioContextOptions) {
    const ctx = new Original(opts);
    let tentativas = 0;
    ctx.addEventListener("error", () => {
      if (tentativas++ >= 3) return;
      window.setTimeout(() => {
        if (ctx.state === "suspended") ctx.resume().catch(() => {});
      }, 300);
    });
    return ctx;
  }
  ComRetomada.prototype = Original.prototype;
  w.AudioContext = ComRetomada as unknown as typeof AudioContext;
  w.__hurryRetomada = true;
}

function Interno({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { t } = useLanguage();
  const [erro, setErro] = useState<string | null>(null);
  const [esgotado, setEsgotado] = useState(false);
  const [pedindo, setPedindo] = useState(false);
  const [ultimaFala, setUltimaFala] = useState("");
  const [rascunhoReuniao, setRascunho] = useState<RascunhoReuniao | null>(null);
  const timer = useRef<number | null>(null);
  // Quando conectou e se quem encerrou foi a pessoa: queda logo após conectar
  // (ex.: domínio recusado pelo ElevenLabs) vira erro visível, não silêncio.
  const conectadoEm = useRef<number | null>(null);
  const encerradoPelaPessoa = useRef(false);

  // Referências para as ferramentas sempre verem a rota e o idioma atuais.
  const pathRef = useRef(pathname);
  const tRef = useRef(t);
  useEffect(() => {
    pathRef.current = pathname;
    tRef.current = t;
  });

  const { startSession, endSession, status: statusSdk, isSpeaking } = useConversation();

  // Lembra no navegador que o limite de hoje acabou (só conveniência; sem storage segue funcionando).
  useEffect(() => {
    let lembrado = false;
    try {
      lembrado = window.localStorage.getItem(CHAVE_ESGOTADO) === hoje();
    } catch {
      /* sem storage */
    }
    if (!lembrado) return;
    const id = window.setTimeout(() => setEsgotado(true), 0);
    return () => window.clearTimeout(id);
  }, []);

  const marcarEsgotado = useCallback(() => {
    setEsgotado(true);
    setErro(null);
    try {
      window.localStorage.setItem(CHAVE_ESGOTADO, hoje());
    } catch {
      /* sem storage */
    }
  }, []);

  const limparTimer = () => {
    if (timer.current !== null) {
      window.clearTimeout(timer.current);
      timer.current = null;
    }
  };

  const irPara = useCallback(
    (rota: string, ancora?: string) => {
      if (pathRef.current !== rota) {
        router.push(ancora ? `/#${ancora}` : rota);
      }
      if (ancora) rolarAte(ancora);
      else if (pathRef.current === rota) window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [router],
  );

  const clientTools = useMemo(
    () => ({
      ir_para_secao: ({ secao }: { secao?: string }) => {
        const alvo = SECOES[String(secao ?? "").toLowerCase().trim()];
        if (!alvo) {
          return "Seção não encontrada. Opções: servicos, portfolio, depoimentos, reuniao, orcamento, inicio.";
        }
        irPara(alvo.rota, alvo.ancora);
        return "Pronto, a seção foi mostrada na tela.";
      },
      preencher_reuniao: (p: RascunhoReuniao) => {
        setRascunho({
          nome: p?.nome,
          email: p?.email,
          whatsapp: p?.whatsapp,
          necessidade: p?.necessidade,
        });
        if (pathRef.current !== "/contato") router.push("/contato");
        rolarAte("meeting");
        return "Formulário preenchido na tela. A pessoa precisa conferir e clicar em Enviar.";
      },
    }),
    [irPara, router],
  );

  const encerrar = useCallback(() => {
    encerradoPelaPessoa.current = true;
    limparTimer();
    endSession();
  }, [endSession]);

  const iniciar = useCallback(async () => {
    setErro(null);
    setPedindo(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((tr) => tr.stop());
    } catch {
      setPedindo(false);
      setErro(tRef.current("voz.erroMic"));
      return;
    }
    setPedindo(false);
    encerradoPelaPessoa.current = false;
    conectadoEm.current = null;
    instalarRetomadaDoAudioNoAndroid();
    startSession({
      agentId: AGENT_ID,
      // WebRTC (LiveKit) chega sem Origin e a lista de permitidos recusa; websocket manda o Origin do site.
      connectionType: "websocket",
      clientTools,
      onConnect: () => {
        conectadoEm.current = Date.now();
        limparTimer();
        timer.current = window.setTimeout(() => endSession(), LIMITE_MS);
      },
      onDisconnect: (d: { reason?: string; message?: string; closeReason?: string }) => {
        limparTimer();
        if (ehLimiteDiario(d?.message) || ehLimiteDiario(d?.closeReason)) {
          conectadoEm.current = null;
          marcarEsgotado();
          return;
        }
        const desde = conectadoEm.current;
        const caiuLogo = desde === null || Date.now() - desde < 5000;
        if (d?.reason === "error" || (caiuLogo && !encerradoPelaPessoa.current)) {
          setErro(tRef.current("voz.erroConectar"));
        }
        conectadoEm.current = null;
      },
      onError: (msg?: unknown) => {
        limparTimer();
        if (ehLimiteDiario(String(msg ?? ""))) {
          marcarEsgotado();
          return;
        }
        setErro(tRef.current("voz.erroConectar"));
      },
      onMessage: (m: { source?: string; message?: string }) => {
        if (m?.source === "ai" && m.message) setUltimaFala(m.message);
      },
    });
  }, [startSession, endSession, clientTools, marcarEsgotado]);

  // Encerra ao desmontar ou fechar a aba.
  useEffect(() => {
    const fechar = () => endSession();
    window.addEventListener("pagehide", fechar);
    return () => {
      window.removeEventListener("pagehide", fechar);
      limparTimer();
      endSession();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const status: VozStatus =
    statusSdk === "connected"
      ? "connected"
      : statusSdk === "connecting" || pedindo
        ? "connecting"
        : statusSdk === "error" || erro
          ? "error"
          : "idle";

  const valor = useMemo<VozContexto>(
    () => ({
      status,
      falando: status === "connected" && isSpeaking,
      erro,
      esgotado,
      iniciar,
      encerrar,
      ultimaFala,
      rascunhoReuniao,
      limparRascunho: () => setRascunho(null),
    }),
    [status, isSpeaking, erro, esgotado, iniciar, encerrar, ultimaFala, rascunhoReuniao],
  );

  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>;
}

export function HurryVozProvider({ children }: { children: ReactNode }) {
  return (
    <ConversationProvider>
      <Interno>{children}</Interno>
    </ConversationProvider>
  );
}
