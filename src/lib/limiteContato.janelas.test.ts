import { beforeEach, describe, expect, it, vi } from "vitest";
import { ipDe } from "./limiteContato";

describe("identificação do visitante", () => {
  it("preserva o IPv6 da Cloudflare mesmo quando há uma cadeia de proxies", () => {
    const headers = new Headers({
      "CF-Connecting-IP": "2001:db8::1",
      "X-Forwarded-For": "192.0.2.10, 192.0.2.20",
    });
    expect(ipDe(headers)).toBe("2001:db8::1");
  });

  it("usa a mesma chave de contingência quando falta o primeiro endereço", () => {
    const semIp = ipDe(new Headers());
    expect(semIp).toBe("desconhecido");
    expect(ipDe(new Headers({ "x-forwarded-for": " , 192.0.2.1" }))).toBe(semIp);
  });
});

describe("A1 — janelas móveis do contato", () => {
  const dezMinutos = 600_000;
  const umaHora = 3_600_000;
  const ip = "192.0.2.1";
  let podeEnviar: typeof import("./limiteContato").podeEnviar;

  beforeEach(async () => {
    // Os contadores ficam no módulo. Cada cenário começa com as duas cotas intactas.
    vi.resetModules();
    ({ podeEnviar } = await import("./limiteContato"));
  });

  it("expira cada envio no milissegundo em que completa dez minutos", () => {
    for (const t of [0, 100, 200, 300, 400]) expect(podeEnviar(ip, t)).toBe(true);
    expect(podeEnviar(ip, dezMinutos - 1)).toBe(false);
    expect(podeEnviar(ip, dezMinutos)).toBe(true);
    expect(podeEnviar(ip, dezMinutos + 99)).toBe(false);
    expect(podeEnviar(ip, dezMinutos + 100)).toBe(true);
  });

  it("recusas por IP não consomem a cota dos demais visitantes", () => {
    for (let i = 0; i < 5; i++) expect(podeEnviar(ip, 0)).toBe(true);
    for (let i = 0; i < 40; i++) expect(podeEnviar(ip, 1)).toBe(false);
    for (let i = 2; i <= 36; i++) expect(podeEnviar(`192.0.2.${i}`, 2)).toBe(true);
    expect(podeEnviar("192.0.2.37", 2)).toBe(false);
  });

  it("mantém a cota global após dez minutos e só libera as vagas que completaram uma hora", () => {
    expect(podeEnviar(ip, 0)).toBe(true);
    for (let i = 2; i <= 40; i++) expect(podeEnviar(`192.0.2.${i}`, 100)).toBe(true);
    expect(podeEnviar(ip, dezMinutos)).toBe(false);
    expect(podeEnviar(ip, umaHora - 1)).toBe(false);
    expect(podeEnviar(ip, umaHora)).toBe(true);
    expect(podeEnviar(ip, umaHora + 99)).toBe(false);
    expect(podeEnviar(ip, umaHora + 100)).toBe(true);
  });

  it("recusas globais não bloqueiam o IP quando a cota volta", () => {
    for (let i = 1; i <= 40; i++) expect(podeEnviar(`198.51.100.${i}`, 0)).toBe(true);
    for (let i = 0; i < 5; i++) expect(podeEnviar(ip, umaHora - 1)).toBe(false);
    for (let i = 0; i < 5; i++) expect(podeEnviar(ip, umaHora)).toBe(true);
    expect(podeEnviar(ip, umaHora)).toBe(false);
  });
});
