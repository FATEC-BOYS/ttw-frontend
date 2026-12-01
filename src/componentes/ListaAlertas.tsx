import type { Alerta, Severidade } from "../tipos";

const GRUPOS: { severidade: Severidade; titulo: string }[] = [
  { severidade: "alta", titulo: "Resolver antes de fechar o mês" },
  { severidade: "média", titulo: "Conferir" },
  { severidade: "info", titulo: "Para registro" },
];

/** Nome legível de cada tipo de alerta emitido pela API; tipos novos aparecem pelo código. */
const NOMES: Record<string, string> = {
  CREDITO_NAO_IDENTIFICADO: "Crédito sem registro no CRM",
  DUPLICIDADE_CRM: "Possível duplicidade no CRM",
  DUPLICIDADE_EXTRATO: "Possível duplicidade no extrato",
  MOEDA_DIVERGENTE: "Moeda diferente",
  MOEDA_INCOMPATIVEL_COM_CONTA: "Moeda incompatível com a conta",
  REPASSE_COM_CREDITO: "Repasse com crédito correspondente",
  EMPATE: "Empate entre registros",
  ESTORNO: "Crédito estornado",
  ESTORNO_SEM_ORIGEM: "Estorno sem crédito de origem",
  REGISTRO_EM_OUTRO_MES: "Registro em outro mês",
  REGISTRO_FORA_DO_PERIODO: "Registro fora do período",
  VALOR_DIVERGENTE: "Valor acima da tolerância",
  DIFERENCA_TOLERADA: "Diferença dentro da tolerância",
  SALDO_INCONSISTENTE: "Saldo do extrato não fecha",
  TIPO_INCONSISTENTE: "Tipo do lançamento incoerente",
};

export function ListaAlertas({ alertas }: { alertas: Alerta[] }) {
  if (alertas.length === 0) {
    return <p className="vazio">Nenhum alerta neste mês.</p>;
  }
  return (
    <div className="alertas">
      {GRUPOS.map(({ severidade, titulo }) => {
        const itens = alertas.filter((a) => a.severidade === severidade);
        if (itens.length === 0) return null;
        return (
          <section key={severidade} className={`alertas-grupo alertas-${severidade === "média" ? "media" : severidade}`}>
            <h3>
              {titulo} <span className="filtro-n">{itens.length}</span>
            </h3>
            <ul>
              {itens.map((a, i) => (
                <li key={`${a.tipo}-${i}`}>
                  <p className="alerta-tipo">{NOMES[a.tipo] ?? a.tipo}</p>
                  <p className="alerta-mensagem">{a.mensagem}</p>
                  <p className="alerta-refs">{a.referencias.join(", ")}</p>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
