export type TipoSinistro = 'colisao' | 'incendio' | 'alagamento' | 'roubo' | 'outros'
export type StatusSinistro = 'aguardando_vistoria' | 'em_analise' | 'aguardando_aprovacao' | 'aprovado' | 'reprovado'
export type DestinacaoSalvado = 'leilao' | 'reparo' | 'desmonte' | 'recuperavel'

export interface Veiculo {
  marca: string
  modelo: string
  ano: number
  placa: string
  cor: string
  codigoFipe: string
  renavam?: string
}

export interface ComponenteDano {
  item: string
  dano: string
  severidade: number // 0-10
}

export interface AnaliseIA {
  tipoSinistroDetectado: string
  componentes: ComponenteDano[]
  estimativaDanoPct: number
  indicadoresFraude: string[]
  observacoes: string
  destinacaoSugerida: DestinacaoSalvado
  confianca: number // 0-100
  processadoEm: string
}

export interface AvaliacaoFIPE {
  valorFIPE: number
  mesReferencia: string
  depreciacao: number
  valorSalvadoMin: number
  valorSalvadoMax: number
  destinacao: string
}

export interface Sinistro {
  id: string
  numero: string
  dataAbertura: string
  segurado: string
  cpf: string
  telefone: string
  apolice: string
  seguradora: string
  veiculo: Veiculo
  tipoSinistro: TipoSinistro
  descricao: string
  localOcorrencia: string
  dataOcorrencia: string
  fotos: string[] // base64 data URLs
  status: StatusSinistro
  analiseIA?: AnaliseIA
  avaliacaoFIPE?: AvaliacaoFIPE
  laudo?: string
  regulador?: string
  observacoesRegulador?: string
  updatedAt: string
}
