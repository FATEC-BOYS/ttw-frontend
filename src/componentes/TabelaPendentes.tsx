import { formatarData, formatarValor } from "../formatacao";
import type { RegistroPendente } from "../tipos";

export function TabelaPendentes({ registros }: { registros: RegistroPendente[] }) {
  if (registros.length === 0) {
    return <p className="vazio">Todos os registros do CRM encontraram um crédito correspondente.</p>;
  }
  return (
    <table className="tabela tabela-pendentes">
      <thead>
        <tr>
          <th scope="col">ID</th>
          <th scope="col">Pagador</th>
          <th scope="col">Oportunidade</th>
          <th scope="col">Data</th>
          <th scope="col" className="num">Valor</th>
          <th scope="col">Situação</th>
          <th scope="col">Observação</th>
        </tr>
      </thead>
      <tbody>
        {registros.map((r) => (
          <tr key={r.id_crm} className={r.situacao.startsWith("descartado") ? "linha-descartada" : undefined}>
            <td data-rotulo="ID" className="ids">{r.id_crm}</td>
            <td data-rotulo="Pagador">
              {r.pagador}
              <span className="sub">{r.nome_financeiro}</span>
            </td>
            <td data-rotulo="Oportunidade">{r.oportunidade}</td>
            <td data-rotulo="Data">{formatarData(r.data)}</td>
            <td data-rotulo="Valor" className="num">{formatarValor(r.valor, r.moeda)}</td>
            <td data-rotulo="Situação">{r.situacao}</td>
            <td data-rotulo="Observação" className="motivo">{r.observacao}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
