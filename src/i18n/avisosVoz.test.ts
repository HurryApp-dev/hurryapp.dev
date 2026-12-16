import { describe, expect, it } from "vitest";
import { translations } from "./translations";

describe("A7 — identificação do provedor de voz", () => {
  it.each(["pt", "en", "de"] as const)("cita a ElevenLabs nos avisos da conversa e da confirmação em %s", (idioma) => {
    for (const chave of ["voz.nota", "voz.dado.descricao"] as const) {
      expect.soft(translations[chave][idioma], chave).toMatch(/ElevenLabs/i);
    }
  });
});
