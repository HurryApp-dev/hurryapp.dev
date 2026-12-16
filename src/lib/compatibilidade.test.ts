import { describe, expect, it } from "vitest";
import semver from "semver";
import projeto from "../../package.json";
import lock from "../../package-lock.json";

type Pacote = {
  version?: string;
  deprecated?: string;
  optional?: boolean;
  engines?: { node?: string };
};

const pacotes: Record<string, Pacote> = lock.packages;

describe("compatibilidade da instalação registrada no lockfile", () => {
  // Pendente: subir o ESLint. Vira it() quando a versão tiver suporte.
  it.fails("A13 — a versão do ESLint não está marcada como sem suporte", () => {
    const eslint = pacotes["node_modules/eslint"];
    expect(eslint.deprecated ?? "", `ESLint ${eslint.version}`).not.toMatch(/no longer supported/i);
  });

  it("A14 — as dependências obrigatórias aceitam o Node mínimo declarado", () => {
    const minimo = semver.minVersion(projeto.engines.node);
    expect(minimo).not.toBeNull();
    const incompativeis = Object.entries(pacotes)
      .filter(([caminho, pacote]) => caminho && !pacote.optional && pacote.engines?.node
        && !semver.satisfies(minimo, pacote.engines.node))
      .map(([caminho, pacote]) => `${caminho} exige ${pacote.engines?.node}`);
    expect(incompativeis, `Node ${minimo}`).toEqual([]);
  });
});
