import type { InfoContas, ResultadoConciliacao } from "./tipos";

/** Endereço da API, definido em VITE_API_URL (ver .env.example). */
export function urlApi(): string {
  const url = import.meta.env.VITE_API_URL;
  if (!url) {
    throw new ErroApi("VITE_API_URL não está definida. Configure o endereço da API no ambiente do front.");
  }
  return url.replace(/\/+$/, "");
}

export class ErroApi extends Error {}

/** Arquivos a enviar: o CRM e um extrato por chave de conta. */
export interface ArquivosEnvio {
  crm: File;
  extratos: Record<string, File>;
}

async function falha(resposta: Response): Promise<never> {
  let detalhe = `A API respondeu ${resposta.status}.`;
  try {
    const corpo = await resposta.json();
    if (typeof corpo?.detail === "string") detalhe = corpo.detail;
  } catch {
    // corpo não é JSON: mantém a mensagem com o status
  }
  throw new ErroApi(detalhe);
}

async function pedir(caminho: string, init?: RequestInit): Promise<Response> {
  let resposta: Response;
  try {
    resposta = await fetch(`${urlApi()}${caminho}`, init);
  } catch (erro) {
    if (erro instanceof ErroApi) throw erro;
    throw new ErroApi("Não foi possível falar com a API. Verifique a conexão e tente de novo.");
  }
  if (!resposta.ok) await falha(resposta);
  return resposta;
}

function formulario(arquivos: ArquivosEnvio, campoCrm: string): FormData {
  const dados = new FormData();
  dados.append(campoCrm, arquivos.crm);
  for (const [chave, arquivo] of Object.entries(arquivos.extratos)) {
    dados.append(chave, arquivo);
  }
  return dados;
}

export async function buscarContas(): Promise<InfoContas> {
  return (await pedir("/api/contas")).json();
}

export async function conciliarExemplo(): Promise<ResultadoConciliacao> {
  return (await pedir("/api/exemplo")).json();
}

export async function conciliarArquivos(arquivos: ArquivosEnvio, campoCrm: string): Promise<ResultadoConciliacao> {
  return (await pedir("/api/conciliar", { method: "POST", body: formulario(arquivos, campoCrm) })).json();
}

export async function baixarZip(arquivos: ArquivosEnvio | null, campoCrm: string): Promise<Blob> {
  const resposta = arquivos
    ? await pedir("/api/conciliar/zip", { method: "POST", body: formulario(arquivos, campoCrm) })
    : await pedir("/api/exemplo/zip");
  return resposta.blob();
}
