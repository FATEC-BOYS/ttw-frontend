// Espelha o JSON devolvido pela API (conciliacao.relatorios.para_json).
// Valores monetários chegam como texto decimal para não perder precisão no trânsito.

export type Classificacao = "Sim" | "Parcial" | "Não";
export type TipoAssociacao = "única" | "split" | "parcelamento" | "estornado" | "nenhuma";
export type Severidade = "alta" | "média" | "info";

export interface Credito {
  origem: string;
  conta: string;
  linha_origem: number;
  data: string; // ISO yyyy-mm-dd
  descricao: string;
  valor: string;
  moeda: string;
  classificacao: Classificacao;
  tipo_associacao: TipoAssociacao;
  ids_crm: string[];
  motivo: string;
}

export interface RegistroPendente {
  id_crm: string;
  nome_financeiro: string;
  oportunidade: string;
  pagador: string;
  data: string;
  valor: string;
  moeda: string;
  banco: string;
  situacao: string;
  observacao: string;
}

export interface Alerta {
  severidade: Severidade;
  tipo: string;
  referencias: string[];
  mensagem: string;
}

export interface Resumo {
  creditos: number;
  por_classificacao: Record<Classificacao, number>;
  valores_por_moeda: Record<string, Record<Classificacao, string>>;
  crm_sem_recebimento: number;
  alertas: number;
}

export interface ResultadoConciliacao {
  resumo: Resumo;
  creditos: Credito[];
  crm_sem_recebimento: RegistroPendente[];
  alertas: Alerta[];
}

export interface Conta {
  chave: string;
  origem: string;
  moeda: string;
}

export interface InfoContas {
  campo_crm: string;
  contas: Conta[];
  tolerancia_percentual: string;
  exemplo_disponivel: boolean;
}

export const CLASSIFICACOES: Classificacao[] = ["Sim", "Parcial", "Não"];
