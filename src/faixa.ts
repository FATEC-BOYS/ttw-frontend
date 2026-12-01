import type { Credito } from "./tipos";

export interface TrechoFaixa {
  credito: Credito;
  /** Fração do total da conta, entre 0 e 1. */
  proporcao: number;
}

export interface FaixaConta {
  conta: string;
  origem: string;
  moeda: string;
  total: number;
  trechos: TrechoFaixa[];
}

/**
 * Agrupa os créditos por conta, na ordem em que aparecem, com a proporção de cada um
 * no total daquela conta. Contas não se somam entre si: cada uma tem sua moeda.
 */
export function montarFaixas(creditos: Credito[]): FaixaConta[] {
  const porConta = new Map<string, Credito[]>();
  for (const credito of creditos) {
    const lista = porConta.get(credito.conta) ?? [];
    lista.push(credito);
    porConta.set(credito.conta, lista);
  }
  return [...porConta.entries()].map(([conta, itens]) => {
    const total = itens.reduce((soma, c) => soma + Number(c.valor), 0);
    return {
      conta,
      origem: itens[0].origem,
      moeda: itens[0].moeda,
      total,
      trechos: itens.map((credito) => ({
        credito,
        proporcao: total > 0 ? Number(credito.valor) / total : 1 / itens.length,
      })),
    };
  });
}

export function chaveCredito(credito: Credito): string {
  return `${credito.conta}:${credito.linha_origem}`;
}
