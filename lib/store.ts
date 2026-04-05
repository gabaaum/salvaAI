import { Sinistro, TipoSinistro, StatusSinistro } from './types'

// In-memory store — resets on server restart (prototype)
const sinistros: Sinistro[] = [
  {
    id: 'sin-001',
    numero: 'SIN-2026-00124',
    dataAbertura: '2026-04-01',
    segurado: 'Carlos Eduardo Mendes',
    cpf: '342.156.789-00',
    telefone: '(11) 98765-4321',
    apolice: 'APO-2025-44812',
    seguradora: 'Porto Seguro',
    veiculo: {
      marca: 'Honda',
      modelo: 'Civic',
      ano: 2021,
      placa: 'BRA-2E19',
      cor: 'Prata',
      codigoFipe: '026013-2',
    },
    tipoSinistro: 'colisao',
    descricao: 'Colisão frontal em cruzamento. Veículo atingiu poste após perder freios.',
    localOcorrencia: 'Av. Paulista, 1578 - São Paulo/SP',
    dataOcorrencia: '2026-03-31',
    fotos: [],
    status: 'aguardando_aprovacao',
    analiseIA: {
      tipoSinistroDetectado: 'Colisão frontal severa',
      componentes: [
        { item: 'Para-choque dianteiro', dano: 'Destruído', severidade: 10 },
        { item: 'Capô', dano: 'Amassado e trincado', severidade: 8 },
        { item: 'Airbag motorista', dano: 'Acionado', severidade: 9 },
        { item: 'Radiador', dano: 'Perfurado', severidade: 9 },
        { item: 'Faróis', dano: 'Quebrados', severidade: 7 },
        { item: 'Motor', dano: 'Deslocado — avaliação necessária', severidade: 6 },
      ],
      estimativaDanoPct: 78,
      indicadoresFraude: [],
      observacoes: 'Padrão de dano consistente com colisão frontal de alta velocidade. Airbags acionados confirmam impacto significativo.',
      destinacaoSugerida: 'leilao',
      confianca: 94,
      processadoEm: '2026-04-01T14:32:00Z',
    },
    avaliacaoFIPE: {
      valorFIPE: 98000,
      mesReferencia: 'Março/2026',
      depreciacao: 78,
      valorSalvadoMin: 11200,
      valorSalvadoMax: 14700,
      destinacao: 'Leilão especializado',
    },
    updatedAt: '2026-04-01T15:00:00Z',
  },
  {
    id: 'sin-002',
    numero: 'SIN-2026-00125',
    dataAbertura: '2026-04-02',
    segurado: 'Marina Souza Alves',
    cpf: '567.234.890-11',
    telefone: '(21) 97654-3210',
    apolice: 'APO-2024-31290',
    seguradora: 'Bradesco Seguros',
    veiculo: {
      marca: 'Volkswagen',
      modelo: 'T-Cross',
      ano: 2023,
      placa: 'RIO-3F72',
      cor: 'Branco',
      codigoFipe: '005340-6',
    },
    tipoSinistro: 'alagamento',
    descricao: 'Veículo submerso durante enchente no bairro. Nível d\'água atingiu teto.',
    localOcorrencia: 'Rua das Flores, 45 - Rio de Janeiro/RJ',
    dataOcorrencia: '2026-04-01',
    fotos: [],
    status: 'em_analise',
    analiseIA: {
      tipoSinistroDetectado: 'Alagamento total',
      componentes: [
        { item: 'Motor', dano: 'Hidrobloqueio — inoperante', severidade: 10 },
        { item: 'Câmbio automático', dano: 'Comprometido', severidade: 9 },
        { item: 'Central elétrica', dano: 'Curto-circuito generalizado', severidade: 10 },
        { item: 'Estofamento', dano: 'Saturado — mofo incipiente', severidade: 7 },
        { item: 'Painel', dano: 'Inoperante', severidade: 8 },
      ],
      estimativaDanoPct: 91,
      indicadoresFraude: ['Data do sinistro anterior à data do boletim de ocorrência — verificar'],
      observacoes: 'Dano por alagamento total. Veículo provavelmente irrecuperável economicamente.',
      destinacaoSugerida: 'desmonte',
      confianca: 87,
      processadoEm: '2026-04-02T09:15:00Z',
    },
    updatedAt: '2026-04-02T10:00:00Z',
  },
  {
    id: 'sin-003',
    numero: 'SIN-2026-00126',
    dataAbertura: '2026-04-03',
    segurado: 'Roberto Farias Lima',
    cpf: '123.456.789-00',
    telefone: '(51) 96543-2109',
    apolice: 'APO-2023-19847',
    seguradora: 'Allianz',
    veiculo: {
      marca: 'Toyota',
      modelo: 'Corolla',
      ano: 2022,
      placa: 'POA-1A23',
      cor: 'Preto',
      codigoFipe: '059060-0',
    },
    tipoSinistro: 'roubo',
    descricao: 'Veículo roubado e recuperado pela polícia. Parcialmente desmontado.',
    localOcorrencia: 'Porto Alegre/RS',
    dataOcorrencia: '2026-03-28',
    fotos: [],
    status: 'aguardando_vistoria',
    updatedAt: '2026-04-03T08:00:00Z',
  },
  {
    id: 'sin-004',
    numero: 'SIN-2026-00121',
    dataAbertura: '2026-03-28',
    segurado: 'Fernanda Costa Ramos',
    cpf: '789.012.345-67',
    telefone: '(31) 95432-1098',
    apolice: 'APO-2025-55234',
    seguradora: 'SulAmérica',
    veiculo: {
      marca: 'Fiat',
      modelo: 'Pulse',
      ano: 2024,
      placa: 'BHZ-4D55',
      cor: 'Vermelho',
      codigoFipe: '003336-0',
    },
    tipoSinistro: 'incendio',
    descricao: 'Incêndio no compartimento do motor. Propagou para habitáculo.',
    localOcorrencia: 'BR-381 km 450 - Belo Horizonte/MG',
    dataOcorrencia: '2026-03-27',
    fotos: [],
    status: 'aprovado',
    analiseIA: {
      tipoSinistroDetectado: 'Incêndio por falha elétrica',
      componentes: [
        { item: 'Motor', dano: 'Calcinado', severidade: 10 },
        { item: 'Habitáculo', dano: 'Carbonizado parcialmente', severidade: 9 },
        { item: 'Lataria dianteira', dano: 'Deformada pelo calor', severidade: 8 },
        { item: 'Fiação elétrica', dano: 'Destruída', severidade: 10 },
      ],
      estimativaDanoPct: 95,
      indicadoresFraude: [],
      observacoes: 'Incêndio originado no motor — padrão típico de curto-circuito. Sem indícios de acelerador químico.',
      destinacaoSugerida: 'desmonte',
      confianca: 96,
      processadoEm: '2026-03-29T11:00:00Z',
    },
    avaliacaoFIPE: {
      valorFIPE: 115000,
      mesReferencia: 'Março/2026',
      depreciacao: 95,
      valorSalvadoMin: 4200,
      valorSalvadoMax: 6800,
      destinacao: 'Desmonte / peças',
    },
    regulador: 'Dr. Antônio Vieira',
    observacoesRegulador: 'Laudo aprovado. Perda total confirmada. Valor indenizável: R$ 115.000.',
    updatedAt: '2026-03-30T16:00:00Z',
  },
]

let counter = 127

export function getSinistros(): Sinistro[] {
  return [...sinistros].sort((a, b) => b.dataAbertura.localeCompare(a.dataAbertura))
}

export function getSinistro(id: string): Sinistro | undefined {
  return sinistros.find(s => s.id === id)
}

export function createSinistro(data: Omit<Sinistro, 'id' | 'numero' | 'dataAbertura' | 'updatedAt'>): Sinistro {
  const novo: Sinistro = {
    ...data,
    id: `sin-${Date.now()}`,
    numero: `SIN-2026-00${counter++}`,
    dataAbertura: new Date().toISOString().split('T')[0],
    updatedAt: new Date().toISOString(),
  }
  sinistros.unshift(novo)
  return novo
}

export function updateSinistro(id: string, data: Partial<Sinistro>): Sinistro | null {
  const idx = sinistros.findIndex(s => s.id === id)
  if (idx === -1) return null
  sinistros[idx] = { ...sinistros[idx], ...data, updatedAt: new Date().toISOString() }
  return sinistros[idx]
}

export function getStats() {
  const total = sinistros.length
  const hoje = new Date().toISOString().split('T')[0]
  const abertosHoje = sinistros.filter(s => s.dataAbertura === hoje).length
  const emAnalise = sinistros.filter(s => s.status === 'em_analise').length
  const aguardandoAprovacao = sinistros.filter(s => s.status === 'aguardando_aprovacao').length
  const aprovados = sinistros.filter(s => s.status === 'aprovado').length
  const valorTotalSalvados = sinistros
    .filter(s => s.avaliacaoFIPE)
    .reduce((acc, s) => acc + (s.avaliacaoFIPE?.valorSalvadoMax ?? 0), 0)

  return { total, abertosHoje, emAnalise, aguardandoAprovacao, aprovados, valorTotalSalvados }
}
