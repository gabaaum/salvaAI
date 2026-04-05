import { NextRequest, NextResponse } from 'next/server'
import { createSinistro, getSinistros } from '@/lib/store'
import { Sinistro, TipoSinistro } from '@/lib/types'

export async function GET() {
  return NextResponse.json(getSinistros())
}

export async function POST(req: NextRequest) {
  const body = await req.json()

  const sinistro = createSinistro({
    segurado: body.segurado,
    cpf: body.cpf,
    telefone: body.telefone,
    apolice: body.apolice,
    seguradora: body.seguradora,
    veiculo: {
      marca: body.marca,
      modelo: body.modelo,
      ano: parseInt(body.ano) || new Date().getFullYear(),
      placa: body.placa,
      cor: body.cor,
      codigoFipe: body.codigoFipe,
    },
    tipoSinistro: (body.tipoSinistro as TipoSinistro) || 'colisao',
    descricao: body.descricao,
    localOcorrencia: body.localOcorrencia,
    dataOcorrencia: body.dataOcorrencia,
    fotos: body.fotos ?? [],
    status: 'aguardando_vistoria',
  })

  return NextResponse.json(sinistro)
}
