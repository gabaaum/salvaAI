import { NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const codigo = searchParams.get('codigo')

  if (!codigo) return NextResponse.json({ error: 'código FIPE obrigatório' }, { status: 400 })

  try {
    const res = await fetch(`https://brasilapi.com.br/api/fipe/preco/v1/${codigo}`, {
      next: { revalidate: 86400 }, // cache 24h
    })

    if (!res.ok) throw new Error(`BrasilAPI status ${res.status}`)
    const data = await res.json()

    // BrasilAPI retorna array, pega o mais recente
    const item = Array.isArray(data) ? data[0] : data
    const valorStr = item?.valor ?? 'R$ 0'
    const valor = parseFloat(valorStr.replace('R$', '').replace(/\./g, '').replace(',', '.').trim()) || 0

    return NextResponse.json({
      codigo,
      marca: item?.marca ?? '',
      modelo: item?.modelo ?? '',
      ano: item?.anoModelo ?? '',
      valor,
      mesReferencia: item?.mesReferencia ?? '',
      combustivel: item?.combustivel ?? '',
    })
  } catch (e) {
    console.error('FIPE error:', e)
    return NextResponse.json({ error: 'Falha ao consultar FIPE' }, { status: 502 })
  }
}
