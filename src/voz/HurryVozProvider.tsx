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
// Quanto antes do fim a tela mostra a contagem e a Hurry é avisada para se despedir.
const AVISO_MS = 30 * 1000;

export type VozStatus = "idle" | "connecting" | "connected" | "error";

export type RascunhoReuniao = {
  nome?: string;
  email?: string;
  whatsapp?: string;
  necessidade?: string;
};

// Dados difíceis de entender por voz: a Hurry mostra por escrito o que entendeu e a pessoa confere.
export const CAMPOS_DADO = ["nome", "email", "telefone", "empresa"] as const;
export type CampoDado = (typeof CAMPOS_DADO)[number];
export type PedidoDado = { campo: CampoDado; valor: string };

// Como cada campo é citado na mensagem que volta para a agente.
const NOME_DO_CAMPO: Record<CampoDado, string> = {
  nome: "nome",
  email: "e-mail",
  telefone: "telefone",
  empresa: "nome da empresa",
};

type VozContexto = {
  status: VozStatus;
  falando: boolean;
  erro: string | null;
  // A agente bateu o limite diário de conversas (painel do ElevenLabs).
  esgotado: boolean;
  // Segundos até o fim do tempo de teste; só existe nos últimos 30 s.
  segundosRestantes: number | null;
  // A última conversa terminou porque o tempo de teste acabou.
  fimPorTempo: boolean;
  iniciar: () => Promise<void>;
  encerrar: () => void;
  ultimaFala: string;
  rascunhoReuniao: RascunhoReuniao | null;
  limparRascunho: () => void;
  // Dado que a Hurry pediu para a pessoa conferir por escrito (null = janela fechada).
  pedidoDado: PedidoDado | null;
  // Valor confirmado, ou null se a pessoa fechou sem confirmar.
  responderDado: (valor: string | null) => void;
  // Avisa a agente que a pessoa está ativa (digitando), para ela não perguntar se ainda está aí.
  avisarAtividade: () => void;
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
  const [segundosRestantes, setSegundosRestantes] = useState<number | null>(null);
  const [fimPorTempo, setFimPorTempo] = useState(false);
  const [pedidoDado, setPedidoDado] = useState<PedidoDado | null>(null);
  const pedidoRef = useRef<PedidoDado | null>(null);
  // O que a pessoa confirmou por escrito vale mais do que o que a agente transcreveu.
  const confirmados = useRef<Partial<Record<CampoDado, string>>>({});
  const timer = useRef<number | null>(null);
  const timerAviso = useRef<number | null>(null);
  const contagem = useRef<number | null>(null);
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

  const conversa = useConversation();
  const { startSession, endSession, status: statusSdk, isSpeaking } = conversa;
  // Os temporizadores e as ferramentas rodam fora do render: leem o SDK sempre atual por aqui.
  const sdkRef = useRef(conversa);
  useEffect(() => {
    sdkRef.current = conversa;
  });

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
    if (timer.current !== null) window.clearTimeout(timer.current);
    if (timerAviso.current !== null) window.clearTimeout(timerAviso.current);
    if (contagem.current !== null) window.clearInterval(contagem.current);
    timer.current = null;
    timerAviso.current = null;
    contagem.current = null;
    setSegundosRestantes(null);
  };

  // Fecha a janela de conferência (se aberta) e devolve o microfone.
  const fecharPedido = () => {
    pedidoRef.current = null;
    setPedidoDado(null);
  };

  const responderDado = useCallback((valor: string | null) => {
    const pedido = pedidoRef.current;
    fecharPedido();
    if (!pedido) return;
    const sdk = sdkRef.current;
    if (sdk.status !== "connected") return;
    sdk.setMuted(false);
    const nome = NOME_DO_CAMPO[pedido.campo];
    const limpo = valor?.trim();
    if (limpo) {
      confirmados.current[pedido.campo] = limpo;
      sdk.sendUserMessage(`Confirmei por escrito na tela o meu ${nome}: ${limpo}`);
    } else {
      sdk.sendContextualUpdate(`A pessoa fechou a janela sem confirmar o ${nome}.`);
    }
  }, []);

  const avisarAtividade = useCallback(() => {
    if (sdkRef.current.status === "connected") sdkRef.current.sendUserActivity();
  }, []);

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
      confirmar_dado: ({ campo, valor }: { campo?: string; valor?: string }) => {
        const c = String(campo ?? "").toLowerCase().trim() as CampoDado;
        if (!CAMPOS_DADO.includes(c)) {
          return "Campo inválido. Opções: nome, email, telefone, empresa.";
        }
        const pedido = { campo: c, valor: String(valor ?? "").trim() };
        pedidoRef.current = pedido;
        setPedidoDado(pedido);
        // Enquanto a pessoa lê e digita, o microfone fica mudo (barulho do teclado não vira fala).
        if (sdkRef.current.status === "connected") sdkRef.current.setMuted(true);
        return (
          "O dado apareceu escrito na tela para a pessoa conferir ou digitar. " +
          "Diga no máximo uma frase curta pedindo para ela conferir e espere em silêncio: " +
          "a resposta chega como mensagem dela começando com 'Confirmei por escrito'."
        );
      },
      preencher_reuniao: (p: RascunhoReuniao) => {
        const ok = confirmados.current;
        setRascunho({
          nome: ok.nome ?? p?.nome,
          email: ok.email ?? p?.email,
          whatsapp: ok.telefone ?? p?.whatsapp,
          necessidade: p?.necessidade,
        });
        if (pathRef.current !== "/contato") router.push("/contato");
        rolarAte("meeting");
        return "Formulário preenchido na tela. A pessoa precisa conferir e clicar em Enviar.";
      },
    }),
    [irPara, router],
  );

  // Só no `npm run dev`: abre a janela de conferência sem a agente, para testar.
  // Ex.: http://localhost:3000/?testar-dado=email&valor=fulano@exmplo.com
  useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    const p = new URLSearchParams(window.location.search);
    const campo = p.get("testar-dado");
    if (campo) clientTools.confirmar_dado({ campo, valor: p.get("valor") ?? "" });
  }, [clientTools]);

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
    setFimPorTempo(false);
    confirmados.current = {};
    encerradoPelaPessoa.current = false;
    conectadoEm.current = null;
    instalarRetomadaDoAudioNoAndroid();
    startSession({
      agentId: AGENT_ID,
      // WebRTC (LiveKit) chega sem Origin e a lista de permitidos recusa; websocket manda o Origin do site.
      connectionType: "websocket",
      clientTools,
      onConnect: () => {
        const agora = Date.now();
        const fimEm = agora + LIMITE_MS;
        conectadoEm.current = agora;
        limparTimer();
        // Últimos 30 s: contagem na tela e a Hurry é avisada para se despedir (antes cortava seco).
        timerAviso.current = window.setTimeout(() => {
          const atualizar = () => setSegundosRestantes(Math.max(0, Math.ceil((fimEm - Date.now()) / 1000)));
          atualizar();
          contagem.current = window.setInterval(atualizar, 1000);
          sdkRef.current.sendContextualUpdate(
            "Faltam 30 segundos para acabar o tempo desta demonstração. Em uma ou duas frases, " +
              "avise a pessoa, diga que ela pode continuar pelo formulário de contato do site e se despeça.",
          );
        }, LIMITE_MS - AVISO_MS);
        timer.current = window.setTimeout(() => {
          setFimPorTempo(true);
          encerradoPelaPessoa.current = true;
          endSession();
        }, LIMITE_MS);
      },
      onDisconnect: (d: { reason?: string; message?: string; closeReason?: string }) => {
        limparTimer();
        fecharPedido();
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
      segundosRestantes,
      fimPorTempo,
      iniciar,
      encerrar,
      ultimaFala,
      rascunhoReuniao,
      limparRascunho: () => setRascunho(null),
      pedidoDado,
      responderDado,
      avisarAtividade,
    }),
    [
      status,
      isSpeaking,
      erro,
      esgotado,
      segundosRestantes,
      fimPorTempo,
      iniciar,
      encerrar,
      ultimaFala,
      rascunhoReuniao,
      pedidoDado,
      responderDado,
      avisarAtividade,
    ],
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
