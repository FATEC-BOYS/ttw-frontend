import { useEffect, useState } from "react";
import {
  baixarZip,
  buscarContas,
  conciliarArquivos,
  conciliarExemplo,
  ErroApi,
  type ArquivosEnvio,
} from "./api";
import { EnvioArquivos } from "./componentes/EnvioArquivos";
import { Faixas } from "./componentes/Faixas";
import { ListaAlertas } from "./componentes/ListaAlertas";
import { TabelaCreditos } from "./componentes/TabelaCreditos";
import { TabelaPendentes } from "./componentes/TabelaPendentes";
import { chaveCredito } from "./faixa";
import { plural, rotuloPeriodo } from "./formatacao";
import type { Classificacao, Credito, InfoContas, ResultadoConciliacao } from "./tipos";

type Aba = "creditos" | "pendentes" | "alertas";

/** De onde veio o resultado: os arquivos enviados ou o exemplo do desafio (null). */
type Origem = { arquivos: ArquivosEnvio | null };

export default function App() {
  const [info, setInfo] = useState<InfoContas | null>(null);
  const [resultado, setResultado] = useState<ResultadoConciliacao | null>(null);
  const [origem, setOrigem] = useState<Origem | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [baixando, setBaixando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [mostrarEnvio, setMostrarEnvio] = useState(true);
  const [aba, setAba] = useState<Aba>("creditos");
  const [filtro, setFiltro] = useState<Classificacao | null>(null);
  const [selecionado, setSelecionado] = useState<string | null>(null);

  useEffect(() => {
    buscarContas()
      .then(setInfo)
      .catch((e) => setErro(mensagem(e)));
  }, []);

  async function executar(acao: () => Promise<ResultadoConciliacao>, novaOrigem: Origem) {
    setOcupado(true);
    setErro(null);
    try {
      const dados = await acao();
      setResultado(dados);
      setOrigem(novaOrigem);
      setMostrarEnvio(false);
      setAba("creditos");
      setFiltro(null);
      setSelecionado(null);
    } catch (e) {
      setErro(mensagem(e));
    } finally {
      setOcupado(false);
    }
  }

  async function baixar() {
    if (!info || !origem) return;
    setBaixando(true);
    setErro(null);
    try {
      const blob = await baixarZip(origem.arquivos, info.campo_crm);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "conciliacao.zip";
      link.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      setErro(mensagem(e));
    } finally {
      setBaixando(false);
    }
  }

  function selecionarCredito(credito: Credito) {
    setAba("creditos");
    setFiltro(null);
    setSelecionado(chaveCredito(credito));
  }

  const r = resultado?.resumo;

  return (
    <div className="pagina">
      <header className="topo">
        <p className="marca">
          TTW Group <span>Pré-conciliação de recebimentos</span>
        </p>
        {resultado && (
          <div className="topo-acoes">
            <button type="button" className="botao botao-secundario" onClick={() => setMostrarEnvio((v) => !v)}>
              {mostrarEnvio ? "Fechar envio" : "Trocar arquivos"}
            </button>
            <button type="button" className="botao botao-principal" onClick={baixar} disabled={baixando}>
              {baixando ? "Preparando…" : "Baixar planilhas (.zip)"}
            </button>
          </div>
        )}
      </header>

      <main>
        {erro && (
          <div className="erro" role="alert">
            {erro}
          </div>
        )}

        {info && mostrarEnvio && (
          <EnvioArquivos
            info={info}
            ocupado={ocupado}
            onConciliar={(arquivos) =>
              executar(() => conciliarArquivos(arquivos, info.campo_crm), { arquivos })
            }
            onExemplo={() => executar(conciliarExemplo, { arquivos: null })}
          />
        )}

        {!info && !erro && <p className="carregando">Carregando configuração…</p>}

        {resultado && r && (
          <>
            <section className="resumo" aria-labelledby="titulo-periodo">
              <h1 id="titulo-periodo">{rotuloPeriodo(resultado.creditos)}</h1>
              <p className="resumo-texto">
                {plural(r.creditos, "crédito", "créditos")} em{" "}
                {plural(new Set(resultado.creditos.map((c) => c.conta)).size, "conta", "contas")}:{" "}
                <strong className="cor-sim">{r.por_classificacao.Sim} conciliados</strong>,{" "}
                <strong className="cor-parcial">{r.por_classificacao.Parcial} para conferir</strong> e{" "}
                <strong className="cor-nao">{r.por_classificacao["Não"]} sem correspondência</strong> no CRM.
              </p>
              <p className="resumo-origem">
                {origem?.arquivos
                  ? `Arquivos: ${[origem.arquivos.crm.name, ...Object.values(origem.arquivos.extratos).map((f) => f.name)].join(", ")}`
                  : "Arquivos do desafio técnico (dados fictícios)"}
              </p>
              <Faixas creditos={resultado.creditos} selecionado={selecionado} onSelecionar={selecionarCredito} />
              <p className="faixa-dica">
                Cada trecho é um crédito, com largura proporcional ao valor. Selecione um trecho para ver o motivo na tabela.
              </p>
            </section>

            <section className="detalhes">
              <div className="abas" role="tablist" aria-label="Resultado">
                <BotaoAba id="creditos" atual={aba} onEscolher={setAba} rotulo="Créditos" n={r.creditos} />
                <BotaoAba
                  id="pendentes"
                  atual={aba}
                  onEscolher={setAba}
                  rotulo="CRM sem recebimento"
                  n={resultado.crm_sem_recebimento.length}
                />
                <BotaoAba id="alertas" atual={aba} onEscolher={setAba} rotulo="Alertas" n={r.alertas} />
              </div>
              <div role="tabpanel" id={`painel-${aba}`} aria-labelledby={`aba-${aba}`}>
                {aba === "creditos" && (
                  <TabelaCreditos
                    creditos={resultado.creditos}
                    filtro={filtro}
                    onFiltrar={(f) => {
                      setFiltro(f);
                      setSelecionado(null);
                    }}
                    selecionado={selecionado}
                  />
                )}
                {aba === "pendentes" && <TabelaPendentes registros={resultado.crm_sem_recebimento} />}
                {aba === "alertas" && <ListaAlertas alertas={resultado.alertas} />}
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}

interface BotaoAbaProps {
  id: Aba;
  atual: Aba;
  rotulo: string;
  n: number;
  onEscolher: (aba: Aba) => void;
}

function BotaoAba({ id, atual, rotulo, n, onEscolher }: BotaoAbaProps) {
  return (
    <button
      type="button"
      role="tab"
      id={`aba-${id}`}
      aria-selected={atual === id}
      aria-controls={`painel-${id}`}
      className="aba"
      onClick={() => onEscolher(id)}
    >
      {rotulo} <span className="filtro-n">{n}</span>
    </button>
  );
}

function mensagem(erro: unknown): string {
  return erro instanceof ErroApi ? erro.message : "Algo deu errado ao processar a resposta da API.";
}
