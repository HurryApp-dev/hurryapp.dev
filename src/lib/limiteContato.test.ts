import { describe, it, expect } from "vitest";
import { ipDe, podeEnviar } from "./limiteContato";

describe("limite do formulário de contato", () => {
  it("aceita 5 envios do mesmo IP em 10 minutos e barra o 6º", () => {
    const r = Array.from({ length: 6 }, (_, i) => podeEnviar("10.0.0.1", 1_000 + i));
    expect(r).toEqual([true, true, true, true, true, false]);
  });

  it("libera o mesmo IP depois de 10 minutos", () => {
    expect(podeEnviar("10.0.0.1", 1_000 + 10 * 60 * 1000 + 1)).toBe(true);
  });

  it("barra no total depois de 40 envios na hora, mesmo de IPs diferentes", () => {
    const base = 10_000_000;
    const aceitos = Array.from({ length: 60 }, (_, i) => podeEnviar(`ip-${i}`, base + i)).filter(Boolean).length;
    expect(aceitos).toBe(40);
  });

  it("lê o IP da Cloudflare antes do x-forwarded-for", () => {
    const h = new Headers({ "cf-connecting-ip": "1.2.3.4", "x-forwarded-for": "5.6.7.8, 9.9.9.9" });
    expect(ipDe(h)).toBe("1.2.3.4");
    expect(ipDe(new Headers({ "x-forwarded-for": "5.6.7.8, 9.9.9.9" }))).toBe("5.6.7.8");
  });
});
