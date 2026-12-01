import { chaveCredito, montarFaixas } from "../faixa";
import { formatarData, formatarValor } from "../formatacao";
import type { Credito } from "../tipos";

interface Props {
  creditos: Credito[];
  selecionado: string | null;
  onSelecionar: (credito: Credito) => void;
}

/** Uma faixa por conta: cada crédito ocupa a largura proporcional ao seu valor. */
export function Faixas({ creditos, selecionado, onSelecionar }: Props) {
  const faixas = montarFaixas(creditos);
  return (
    <div className="faixas">
      {faixas.map((faixa) => (
        <figure key={faixa.conta} className="faixa">
          <figcaption className="faixa-legenda">
            <span className="faixa-conta">{faixa.origem}</span>
            <span className="faixa-total">
              {formatarValor(String(faixa.total), faixa.moeda)} em {faixa.trechos.length}{" "}
              {faixa.trechos.length === 1 ? "crédito" : "créditos"}
            </span>
          </figcaption>
          <div className="faixa-trilho" role="list">
            {faixa.trechos.map(({ credito, proporcao }) => {
              const chave = chaveCredito(credito);
              const descricao = `${formatarData(credito.data)}, ${credito.descricao}, ${formatarValor(
                credito.valor,
                credito.moeda,
              )}: ${credito.classificacao}`;
              return (
                <button
                  key={chave}
                  type="button"
                  role="listitem"
                  className={`trecho trecho-${classeCss(credito.classificacao)}${
                    selecionado === chave ? " trecho-selecionado" : ""
                  }`}
                  style={{ flexGrow: proporcao }}
                  title={descricao}
                  aria-label={descricao}
                  aria-pressed={selecionado === chave}
                  onClick={() => onSelecionar(credito)}
                />
              );
            })}
          </div>
        </figure>
      ))}
    </div>
  );
}

export function classeCss(classificacao: string): string {
  return classificacao === "Não" ? "nao" : classificacao.toLowerCase();
}
