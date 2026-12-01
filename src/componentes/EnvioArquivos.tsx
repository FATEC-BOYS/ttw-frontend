import { useState } from "react";
import type { ArquivosEnvio } from "../api";
import type { InfoContas } from "../tipos";

interface Props {
  info: InfoContas;
  ocupado: boolean;
  onConciliar: (arquivos: ArquivosEnvio) => void;
  onExemplo: () => void;
}

export function EnvioArquivos({ info, ocupado, onConciliar, onExemplo }: Props) {
  const [crm, setCrm] = useState<File | null>(null);
  const [extratos, setExtratos] = useState<Record<string, File>>({});

  const pronto = crm !== null && Object.keys(extratos).length > 0;

  function escolherExtrato(chave: string, arquivo: File | undefined) {
    setExtratos((atual) => {
      const novo = { ...atual };
      if (arquivo) novo[chave] = arquivo;
      else delete novo[chave];
      return novo;
    });
  }

  return (
    <section className="envio" aria-labelledby="titulo-envio">
      <h2 id="titulo-envio">Arquivos do mês</h2>
      <p className="envio-ajuda">
        Envie o relatório de recebimentos do CRM e os extratos das contas, em CSV.
        Cada crédito do extrato é comparado com o CRM, com tolerância de {info.tolerancia_percentual.replace(".", ",")}%.
      </p>

      <form
        className="envio-campos"
        onSubmit={(evento) => {
          evento.preventDefault();
          if (crm && pronto) onConciliar({ crm, extratos });
        }}
      >
        <CampoArquivo
          id={info.campo_crm}
          rotulo="Recebimentos do CRM"
          detalhe="obrigatório"
          arquivo={crm}
          onEscolher={(arquivo) => setCrm(arquivo ?? null)}
        />
        {info.contas.map((conta) => (
          <CampoArquivo
            key={conta.chave}
            id={conta.chave}
            rotulo={`Extrato ${conta.origem}`}
            detalhe={conta.moeda}
            arquivo={extratos[conta.chave] ?? null}
            onEscolher={(arquivo) => escolherExtrato(conta.chave, arquivo)}
          />
        ))}

        <div className="envio-acoes">
          <button type="submit" className="botao botao-principal" disabled={!pronto || ocupado}>
            {ocupado ? "Conciliando…" : "Conciliar arquivos"}
          </button>
          {info.exemplo_disponivel && (
            <button type="button" className="botao botao-secundario" disabled={ocupado} onClick={onExemplo}>
              Usar os arquivos do desafio
            </button>
          )}
        </div>
        {!pronto && (
          <p className="envio-requisito">Para conciliar, escolha o CRM e pelo menos um extrato.</p>
        )}
      </form>
    </section>
  );
}

interface CampoProps {
  id: string;
  rotulo: string;
  detalhe: string;
  arquivo: File | null;
  onEscolher: (arquivo: File | undefined) => void;
}

function CampoArquivo({ id, rotulo, detalhe, arquivo, onEscolher }: CampoProps) {
  const idCampo = `arquivo-${id}`;
  return (
    <div className={`campo-arquivo${arquivo ? " campo-arquivo-escolhido" : ""}`}>
      <p className="campo-titulo">
        <span className="campo-rotulo">{rotulo}</span>
        <span className="campo-detalhe">{detalhe}</span>
      </p>
      {/* O input nativo fica oculto (o texto dele segue o idioma do navegador); o rótulo faz o papel de botão. */}
      <input
        id={idCampo}
        className="sr-only campo-input"
        type="file"
        accept=".csv,text/csv"
        aria-label={rotulo}
        onChange={(evento) => onEscolher(evento.target.files?.[0])}
      />
      <label htmlFor={idCampo} className="campo-botao">
        {arquivo ? "Trocar arquivo" : "Escolher arquivo"}
      </label>
      <span className="campo-nome" aria-live="polite">
        {arquivo ? arquivo.name : "Nenhum arquivo escolhido"}
      </span>
    </div>
  );
}
