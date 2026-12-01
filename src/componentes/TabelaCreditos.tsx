import { useEffect, useMemo, useRef, useState } from "react";
import { chaveCredito } from "../faixa";
import { formatarData, formatarValor, SIGNIFICADO } from "../formatacao";
import { CLASSIFICACOES, type Classificacao, type Credito } from "../tipos";
import { classeCss } from "./Faixas";

interface Props {
  creditos: Credito[];
  filtro: Classificacao | null;
  onFiltrar: (filtro: Classificacao | null) => void;
  selecionado: string | null;
}

export function TabelaCreditos({ creditos, filtro, onFiltrar, selecionado }: Props) {
  const [busca, setBusca] = useState("");
  const linhaSelecionada = useRef<HTMLTableRowElement>(null);

  const contagem = useMemo(() => {
    const total: Record<Classificacao, number> = { Sim: 0, Parcial: 0, Não: 0 };
    for (const c of creditos) total[c.classificacao] += 1;
    return total;
  }, [creditos]);

  const termo = normalizar(busca);
  const visiveis = creditos.filter(
    (c) =>
      (filtro === null || c.classificacao === filtro) &&
      (termo === "" ||
        normalizar(`${c.descricao} ${c.motivo} ${c.ids_crm.join(" ")} ${c.origem}`).includes(termo)),
  );

  useEffect(() => {
    linhaSelecionada.current?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [selecionado]);

  return (
    <div className="painel-creditos">
      <div className="filtros">
        <div className="filtro-grupo" role="group" aria-label="Filtrar por classificação">
          <button type="button" className="filtro" aria-pressed={filtro === null} onClick={() => onFiltrar(null)}>
            Todos <span className="filtro-n">{creditos.length}</span>
          </button>
          {CLASSIFICACOES.map((c) => (
            <button
              key={c}
              type="button"
              className={`filtro filtro-${classeCss(c)}`}
              aria-pressed={filtro === c}
              onClick={() => onFiltrar(filtro === c ? null : c)}
            >
              {c} <span className="filtro-n">{contagem[c]}</span>
            </button>
          ))}
        </div>
        <label className="busca">
          <span className="sr-only">Buscar nos créditos</span>
          <input
            type="search"
            placeholder="Buscar nome, ID ou motivo"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </label>
      </div>

      {visiveis.length === 0 ? (
        <p className="vazio">Nenhum crédito corresponde ao filtro. Limpe a busca ou escolha “Todos”.</p>
      ) : (
        <table className="tabela tabela-creditos">
          <thead>
            <tr>
              <th scope="col">Data</th>
              <th scope="col">Conta</th>
              <th scope="col">Descrição no extrato</th>
              <th scope="col" className="num">Valor</th>
              <th scope="col">Classificação</th>
              <th scope="col">CRM</th>
              <th scope="col">Motivo</th>
            </tr>
          </thead>
          <tbody>
            {visiveis.map((c) => {
              const chave = chaveCredito(c);
              const ativo = chave === selecionado;
              return (
                <tr key={chave} ref={ativo ? linhaSelecionada : undefined} className={ativo ? "linha-ativa" : undefined}>
                  <td data-rotulo="Data">{formatarData(c.data)}</td>
                  <td data-rotulo="Conta">{c.origem}</td>
                  <td data-rotulo="Descrição" className="descricao">{c.descricao}</td>
                  <td data-rotulo="Valor" className="num">{formatarValor(c.valor, c.moeda)}</td>
                  <td data-rotulo="Classificação">
                    <span className={`selo selo-${classeCss(c.classificacao)}`}>
                      {c.classificacao}
                      <span className="selo-significado">{SIGNIFICADO[c.classificacao]}</span>
                    </span>
                  </td>
                  <td data-rotulo="CRM" className="ids">{c.ids_crm.length ? c.ids_crm.join(" + ") : "—"}</td>
                  <td data-rotulo="Motivo" className="motivo">{c.motivo}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}

function normalizar(texto: string): string {
  return texto.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();
}
