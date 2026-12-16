// Limite de envios do formulário de contato, na memória do servidor (o site roda num processo só).
// Por IP: 5 envios a cada 10 minutos. No total: 40 por hora, para não esgotar a cota de e-mail.
// Atrás da Cloudflare, o IP real vem em cf-connecting-ip.

const JANELA_IP_MS = 10 * 60 * 1000;
const MAX_POR_IP = 5;
const JANELA_TOTAL_MS = 60 * 60 * 1000;
const MAX_TOTAL = 40;

const porIp = new Map<string, number[]>();
let total: number[] = [];

export function ipDe(headers: Headers): string {
  return (
    headers.get("cf-connecting-ip") ||
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "desconhecido"
  );
}

/** Registra a tentativa e diz se ela pode seguir. */
export function podeEnviar(ip: string, agora = Date.now()): boolean {
  total = total.filter((t) => agora - t < JANELA_TOTAL_MS);
  const doIp = (porIp.get(ip) ?? []).filter((t) => agora - t < JANELA_IP_MS);
  if (doIp.length >= MAX_POR_IP || total.length >= MAX_TOTAL) {
    porIp.set(ip, doIp);
    return false;
  }
  doIp.push(agora);
  total.push(agora);
  porIp.set(ip, doIp);
  if (porIp.size > 5000) {
    for (const [chave, lista] of porIp) if (!lista.some((t) => agora - t < JANELA_IP_MS)) porIp.delete(chave);
  }
  return true;
}
