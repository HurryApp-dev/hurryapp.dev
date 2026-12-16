import { describe, expect, it } from "vitest";
import config from "../../next.config";

async function cabecalhosGlobais() {
  const regras = await config.headers?.();
  const regraGlobal = regras?.find((regra) => regra.source === "/:path*");
  if (!regraGlobal) throw new Error("Falta a regra de cabeçalhos para todas as rotas");
  const headers = new Headers();
  for (const { key, value } of regraGlobal.headers) headers.append(key, value);
  return headers;
}

describe("cabeçalhos do site", () => {
  it("restringe o acesso aos dispositivos e a inclusão do site em frames", async () => {
    const headers = await cabecalhosGlobais();
    const permissoes = headers.get("Permissions-Policy")?.split(/,\s*/);
    expect(permissoes).toEqual(expect.arrayContaining(["camera=(self)", "microphone=(self)", "geolocation=()"]));
    expect(headers.get("X-Frame-Options")).toBe("SAMEORIGIN");
    expect(headers.get("X-Content-Type-Options")).toBe("nosniff");
    expect(config.poweredByHeader).toBe(false);
  });

  it("restringe o destino do formulário e a base dos links na política declarada", async () => {
    const headers = await cabecalhosGlobais();
    const csp = headers.get("Content-Security-Policy") ?? headers.get("Content-Security-Policy-Report-Only");
    expect(csp?.split(/;\s*/)).toEqual(expect.arrayContaining(["form-action 'self'", "base-uri 'self'"]));
  });

  // A ativação do bloqueio ficou pendente de validação da voz e do teleprompter.
  // Proposital: o CSP fica só em relatório até o teste da voz no celular. Vira it() quando passar a bloquear.
  it.fails("A12 — aplica o bloqueio de envios para fora do site", async () => {
    const headers = await cabecalhosGlobais();
    const csp = headers.get("Content-Security-Policy");
    expect(csp, "Falta Content-Security-Policy com bloqueio ativo").not.toBeNull();
    expect(csp?.split(/;\s*/)).toContain("form-action 'self'");
  });
});
