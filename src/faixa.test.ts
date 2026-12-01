import { describe, expect, it } from "vitest";
import { montarFaixas } from "./faixa";
import { formatarValor, rotuloPeriodo } from "./formatacao";
import type { Credito } from "./tipos";

function credito(conta: string, linha: number, valor: string, data = "2026-10-05", moeda = "BRL"): Credito {
  return {
    origem: conta,
    conta,
    linha_origem: linha,
    data,
    descricao: "PIX",
    valor,
    moeda,
    classificacao: "Sim",
    tipo_associacao: "única",
    ids_crm: ["F001"],
    motivo: "valor exato",
  };
}

describe("montarFaixas", () => {
  it("separa por conta e não soma moedas diferentes", () => {
    const faixas = montarFaixas([
      credito("itau", 2, "300.00"),
      credito("chase", 2, "1000.00", "2026-10-03", "USD"),
      credito("itau", 3, "100.00"),
    ]);
    expect(faixas.map((f) => [f.conta, f.total])).toEqual([
      ["itau", 400],
      ["chase", 1000],
    ]);
  });

  it("proporção de cada crédito soma 1 dentro da conta", () => {
    const [itau] = montarFaixas([credito("itau", 2, "300.00"), credito("itau", 3, "100.00")]);
    expect(itau.trechos.map((t) => t.proporcao)).toEqual([0.75, 0.25]);
  });
});

describe("rotuloPeriodo", () => {
  it("um mês", () => {
    expect(rotuloPeriodo([credito("itau", 2, "1", "2026-10-05"), credito("itau", 3, "1", "2026-10-31")])).toBe(
      "Outubro de 2026",
    );
  });

  it("mais de um mês", () => {
    expect(rotuloPeriodo([credito("itau", 2, "1", "2026-09-30"), credito("itau", 3, "1", "2026-10-02")])).toBe(
      "Setembro de 2026 a outubro de 2026",
    );
  });
});

describe("formatarValor", () => {
  it("usa a moeda de cada crédito", () => {
    expect(formatarValor("12500.00", "BRL")).toMatch(/R\$\s12\.500,00/);
    expect(formatarValor("25000.00", "USD")).toMatch(/US\$\s25\.000,00/);
  });
});
