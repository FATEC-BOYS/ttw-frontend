import type { Classificacao, Credito } from "./tipos";

const LOCALE = "pt-BR";

/** Exibição apenas: o cálculo dos valores é feito na API, em Decimal. */
export function formatarValor(valor: string, moeda: string): string {
  return new Intl.NumberFormat(LOCALE, { style: "currency", currency: moeda }).format(Number(valor));
}

export function formatarData(iso: string): string {
  const [ano, mes, dia] = iso.split("-");
  return `${dia}/${mes}/${ano}`;
}

function nomeMes(ano: number, mes: number): string {
  return new Intl.DateTimeFormat(LOCALE, { month: "long", year: "numeric", timeZone: "UTC" })
    .format(new Date(Date.UTC(ano, mes - 1, 1)));
}

/** "outubro de 2026", ou "setembro de 2026 a outubro de 2026" quando há mais de um mês. */
export function rotuloPeriodo(creditos: Credito[]): string {
  if (creditos.length === 0) return "";
  const meses = [...new Set(creditos.map((c) => c.data.slice(0, 7)))].sort();
  const [primeiro, ultimo] = [meses[0], meses[meses.length - 1]];
  const rotulo = (am: string) => nomeMes(Number(am.slice(0, 4)), Number(am.slice(5, 7)));
  const texto = primeiro === ultimo ? rotulo(primeiro) : `${rotulo(primeiro)} a ${rotulo(ultimo)}`;
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

export const SIGNIFICADO: Record<Classificacao, string> = {
  Sim: "conciliado",
  Parcial: "conferir",
  Não: "sem correspondência",
};

export function plural(n: number, singular: string, pluralTexto: string): string {
  return `${n} ${n === 1 ? singular : pluralTexto}`;
}
