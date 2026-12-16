import { describe, expect, it } from "vitest";
import { filtrarVisiveis, formatarData, ordenarPosts, parsePost } from "./blog";

function lerPost(slug: string, date: string, extras = "") {
  return parsePost(slug, `---
title: Artigo de teste
description: Resumo
author: Erica
date: ${date}
${extras}
---
Texto.`);
}

describe("publicação do blog", () => {
  it("exclui todos os rascunhos antes de escolher a publicação mais recente", () => {
    const posts = [
      lerPost("anterior", "2025-12-31"),
      lerPost("previa", "2026-01-02", "draft: true"),
      lerPost("atual", "2026-01-01", "draft: false"),
      lerPost("oculto", "2026-01-01", "draft: true"),
    ];
    const publicados = ordenarPosts(filtrarVisiveis(posts, false));
    expect(publicados.map((post) => post.slug)).toEqual(["atual", "anterior"]);
    expect(publicados[0].date).toBe("2026-01-01");
    expect(filtrarVisiveis(posts, true)).toEqual(posts);
  });

  it("um blog só com rascunhos não oferece nenhum post em produção", () => {
    const guia = lerPost("guia", "2026-10-27", "draft: true");
    expect(filtrarVisiveis([guia], false)).toEqual([]);
    expect(filtrarVisiveis([guia], true)).toEqual([guia]);
  });

  it.each(['"true"', '"false"', "null", "1"])("recusa draft: %s em vez de publicar por engano", (valor) => {
    expect(() => lerPost("privado", "2026-01-01", `draft: ${valor}`)).toThrow(/privado.*"draft"/);
  });

  it.each(["1900-02-29", "2100-02-29", "2026-02-29", "2026-04-31", "2026-01-01T00:00:00Z"])(
    "rejeita %s sem arredondar para outra data ou aceitar um horário",
    (date) => {
      expect(() => lerPost("calendario", date)).toThrow(/calendario.*"date"/);
    },
  );

  it("preserva o dia bissexto de um ano divisível por 400 na exibição e ordenação", () => {
    const posts = ["2000-02-28", "2000-03-01", "2000-02-29"].map((dia) => lerPost(dia, dia));
    const datas = ordenarPosts(posts).map((p) => p.date);
    expect(datas).toEqual(["2000-03-01", "2000-02-29", "2000-02-28"]);
    expect(formatarData(datas[1])).toBe("29 de fevereiro de 2000");
  });
});
