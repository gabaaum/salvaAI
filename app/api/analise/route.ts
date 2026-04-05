import { NextRequest, NextResponse } from 'next/server'
import { getSinistro, updateSinistro } from '@/lib/store'
import { AnaliseIA, AvaliacaoFIPE, DestinacaoSalvado, TipoSinistro } from '@/lib/types'

// ── Análise IA por tipo de sinistro ────────────────────────────────────────
const templatesPorTipo: Record<TipoSinistro, () => Partial<AnaliseIA>> = {
  colisao: () => ({
    tipoSinistroDetectado: 'Colisão frontal/lateral',
    componentes: [
      { item: 'Para-choque dianteiro', dano: 'Destruído', severidade: 10 },
      { item: 'Capô', dano: 'Amassado e deformado', severidade: 8 },
      { item: 'Airbags', dano: 'Acionados', severidade: 9 },
      { item: 'Faróis', dano: 'Quebrados', severidade: 7 },
      { item: 'Radiador', dano: 'Avaria mecânica — verificar', severidade: 6 },
    ],
    estimativaDanoPct: 72,
    indicadoresFraude: [],
    observacoes: 'Padrão de dano compatível com colisão de média-alta energia. Estrutura do veículo comprometida.',
    destinacaoSugerida: 'leilao',
    confianca: 91,
  }),
  incendio: () => ({
    tipoSinistroDetectado: 'Incêndio — provável origem elétrica',
    componentes: [
      { item: 'Motor', dano: 'Calcinado / inoperante', severidade: 10 },
      { item: 'Painel e fiação', dano: 'Destruídos', severidade: 10 },
      { item: 'Habitáculo', dano: 'Carbonizado parcialmente', severidade: 9 },
      { item: 'Lataria', dano: 'Deformada pelo calor', severidade: 7 },
    ],
    estimativaDanoPct: 93,
    indicadoresFraude: [],
    observacoes: 'Queima originada no compartimento do motor. Sem indícios de acelerador químico.',
    destinacaoSugerida: 'desmonte',
    confianca: 88,
  }),
  alagamento: () => ({
    tipoSinistroDetectado: 'Alagamento total',
    componentes: [
      { item: 'Motor', dano: 'Hidrobloqueio — inoperante', severidade: 10 },
      { item: 'Central elétrica', dano: 'Curto-circuito', severidade: 10 },
      { item: 'Câmbio', dano: 'Comprometido', severidade: 9 },
      { item: 'Estofamento', dano: 'Saturado — mofo incipiente', severidade: 7 },
      { item: 'Painel', dano: 'Inoperante', severidade: 8 },
    ],
    estimativaDanoPct: 88,
    indicadoresFraude: [],
    observacoes: 'Veículo submerso por período prolongado. Recuperação econômica improvável.',
    destinacaoSugerida: 'desmonte',
    confianca: 85,
  }),
  roubo: () => ({
    tipoSinistroDetectado: 'Veículo recuperado parcialmente desmontado',
    componentes: [
      { item: 'Rodas/Pneus', dano: 'Subtraídos', severidade: 8 },
      { item: 'Painel', dano: 'Violado — furto de peças', severidade: 7 },
      { item: 'Motor', dano: 'Verificação necessária', severidade: 5 },
      { item: 'Câmbio', dano: 'Verificação necessária', severidade: 5 },
      { item: 'Lataria', dano: 'Arranhões e marcas de ferramentas', severidade: 4 },
    ],
    estimativaDanoPct: 55,
    indicadoresFraude: [],
    observacoes: 'Veículo recuperado após roubo. Desmontagem parcial de peças de alto valor.',
    destinacaoSugerida: 'reparo',
    confianca: 78,
  }),
  outros: () => ({
    tipoSinistroDetectado: 'Sinistro — tipo a classificar',
    componentes: [
      { item: 'Carroceria', dano: 'Avaria — inspeção necessária', severidade: 6 },
      { item: 'Mecânica', dano: 'A verificar', severidade: 5 },
    ],
    estimativaDanoPct: 45,
    indicadoresFraude: [],
    observacoes: 'Avaliação baseada nos dados fornecidos. Recomenda-se vistoria presencial.',
    destinacaoSugerida: 'recuperavel',
    confianca: 65,
  }),
}

function calcularSalvado(valorFIPE: number, danoPct: number, destinacao: DestinacaoSalvado) {
  const fatores: Record<DestinacaoSalvado, [number, number]> = {
    leilao:      [0.12, 0.18],
    desmonte:    [0.04, 0.08],
    reparo:      [0.35, 0.55],
    recuperavel: [0.60, 0.80],
  }
  const [minF, maxF] = fatores[destinacao]
  return {
    valorSalvadoMin: Math.round(valorFIPE * minF / 100) * 100,
    valorSalvadoMax: Math.round(valorFIPE * maxF / 100) * 100,
  }
}

export async function POST(req: NextRequest) {
  const { sinistroId } = await req.json()
  const sinistro = getSinistro(sinistroId)

  if (!sinistro) return NextResponse.json({ error: 'Sinistro não encontrado' }, { status: 404 })

  // Marca como em análise
  updateSinistro(sinistroId, { status: 'em_analise' })

  // ── 1. Análise IA (mock estruturado) ──────────────────────
  const template = templatesPorTipo[sinistro.tipoSinistro]?.() ?? templatesPorTipo.outros()

  // Adiciona indicador de fraude se houver fotos e dano muito baixo declarado
  const fraudes: string[] = [...(template.indicadoresFraude ?? [])]
  if (sinistro.descricao.toLowerCase().includes('total') && (template.estimativaDanoPct ?? 0) < 70) {
    fraudes.push('Descrição indica perda total mas dano estimado é inferior — verificar')
  }

  const analiseIA: AnaliseIA = {
    tipoSinistroDetectado: template.tipoSinistroDetectado ?? '',
    componentes: template.componentes ?? [],
    estimativaDanoPct: template.estimativaDanoPct ?? 50,
    indicadoresFraude: fraudes,
    observacoes: template.observacoes ?? '',
    destinacaoSugerida: template.destinacaoSugerida ?? 'leilao',
    confianca: template.confianca ?? 75,
    processadoEm: new Date().toISOString(),
  }

  // ── 2. Avaliação FIPE ─────────────────────────────────────
  let avaliacaoFIPE: AvaliacaoFIPE | undefined

  if (sinistro.veiculo.codigoFipe) {
    try {
      const baseUrl = process.env.NEXT_PUBLIC_BASE_URL ?? 'http://localhost:3000'
      const fipeRes = await fetch(`${baseUrl}/api/fipe?codigo=${sinistro.veiculo.codigoFipe}`)
      if (fipeRes.ok) {
        const fipe = await fipeRes.json()
        const { valorSalvadoMin, valorSalvadoMax } = calcularSalvado(
          fipe.valor, analiseIA.estimativaDanoPct, analiseIA.destinacaoSugerida
        )
        avaliacaoFIPE = {
          valorFIPE: fipe.valor,
          mesReferencia: fipe.mesReferencia,
          depreciacao: analiseIA.estimativaDanoPct,
          valorSalvadoMin,
          valorSalvadoMax,
          destinacao: analiseIA.destinacaoSugerida,
        }
      }
    } catch { /* FIPE falhou — continua sem avaliação */ }
  }

  // Avaliação de fallback se não tiver código FIPE
  if (!avaliacaoFIPE) {
    const valorEstimado = 80000 // fallback genérico
    const { valorSalvadoMin, valorSalvadoMax } = calcularSalvado(
      valorEstimado, analiseIA.estimativaDanoPct, analiseIA.destinacaoSugerida
    )
    avaliacaoFIPE = {
      valorFIPE: valorEstimado,
      mesReferencia: 'estimado',
      depreciacao: analiseIA.estimativaDanoPct,
      valorSalvadoMin,
      valorSalvadoMax,
      destinacao: analiseIA.destinacaoSugerida,
    }
  }

  // ── 3. Atualiza sinistro ──────────────────────────────────
  const updated = updateSinistro(sinistroId, {
    analiseIA,
    avaliacaoFIPE,
    status: 'aguardando_aprovacao',
  })

  return NextResponse.json(updated)
}
