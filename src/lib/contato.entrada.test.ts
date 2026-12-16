import { afterEach, describe, expect, it, vi } from "vitest";
import { validarContato } from "./contato";

const contato = {
  name: "Ana",
  email: "ana@example.org",
  whatsapp: "11999990000",
  message: "Vamos conversar?",
  origem: "calculadora",
};

describe("dados aceitos pelo formulário de contato", () => {
  it("descarta destinatários, cabeçalhos e anexos fornecidos pelo visitante", () => {
    const entrada = {
      ...contato,
      from: "outra@example.org",
      to: "outra@example.org",
      cc: "outra@example.org",
      bcc: "outra@example.org",
      replyTo: "outra@example.org",
      subject: "Outro assunto",
      html: "<b>Mensagem</b>",
      attachments: [{ filename: "arquivo.txt", content: "texto" }],
    };
    expect(validarContato(entrada)).toStrictEqual({ tipo: "ok", dados: contato });
  });

  it.each([
    ["name", ["Ana"]],
    ["email", ["ana@example.org"]],
    ["email", "ana@example.org\r\nCópia"],
    ["message", { type: "text/plain", size: 1 }],
    ["message", "\r\n\t "],
  ] as const)("recusa o campo %s com valor %j", (campo, valor) => {
    expect(validarContato({ ...contato, [campo]: valor })).toEqual({ tipo: "invalido", campo });
  });

  it("normaliza campos de uma linha sem alterar as quebras internas da mensagem", () => {
    expect(validarContato({
      ...contato,
      whatsapp: " 11\r\n99999-0000 ",
      origem: " reuniao\r\n",
      message: "  Primeira\r\nSegunda  ",
    })).toEqual({
      tipo: "ok",
      dados: { ...contato, whatsapp: "11 99999-0000", origem: "reuniao", message: "Primeira\r\nSegunda" },
    });
  });

  it("não transforma listas de opções em uma origem ou telefone válidos", () => {
    expect(validarContato({ ...contato, origem: ["reuniao"], whatsapp: ["123"] })).toEqual({
      tipo: "ok",
      dados: { ...contato, origem: "site", whatsapp: "" },
    });
  });

  // Os números vêm do contrato do formulário, independentemente das constantes do validador.
  it.each([
    ["name", "a".repeat(120)],
    ["email", "a".repeat(64) + "@" + "b".repeat(63) + "." + "c".repeat(63) + "." + "d".repeat(61)],
    ["whatsapp", "1".repeat(40)],
    ["message", "m".repeat(5000)],
  ])("aceita %s no limite após trim e rejeita um caractere a mais", (campo, valor) => {
    expect(validarContato({ ...contato, [campo]: ` ${valor} ` })).toEqual({
      tipo: "ok",
      dados: { ...contato, [campo]: valor },
    });
    expect(validarContato({ ...contato, [campo]: valor + "x" })).toEqual({ tipo: "invalido", campo });
  });
});

describe("A8 — origens do contato por ambiente", () => {
  async function regraDeOrigem(ambiente: "development" | "production", extras = "") {
    vi.stubEnv("NODE_ENV", ambiente);
    vi.stubEnv("CONTATO_HOSTS_EXTRA", extras);
    vi.resetModules();
    return (await import("./contato")).origemPermitida;
  }

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it("permite localhost no desenvolvimento", async () => {
    const origemPermitida = await regraDeOrigem("development");
    expect(origemPermitida("http://localhost:3210")).toBe(true);
  });

  it("aceita os dois endereços HTTPS oficiais com a porta padrão", async () => {
    const origemPermitida = await regraDeOrigem("production");
    expect(origemPermitida("https://hurryapp.dev")).toBe(true);
    expect(origemPermitida("https://www.hurryapp.dev:443")).toBe(true);
  });

  it.each([
    "http://localhost:3210",
    "http://www.hurryapp.dev",
    "https://hurryapp.dev:8443",
    "null",
    "https://hurryapp.dev@outro.example",
  ])("recusa %s em produção sem exceções configuradas", async (origin) => {
    const origemPermitida = await regraDeOrigem("production");
    expect(origemPermitida(origin)).toBe(false);
  });

  it("normaliza a lista de hosts extras e não a estende a subdomínios", async () => {
    const origemPermitida = await regraDeOrigem("production", " teste.example, , PREVIA.EXAMPLE ");
    expect(origemPermitida("https://teste.example")).toBe(true);
    expect(origemPermitida("https://previa.example")).toBe(true);
    expect(origemPermitida("https://sub.previa.example")).toBe(false);
  });
});
