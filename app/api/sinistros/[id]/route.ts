import { NextRequest, NextResponse } from 'next/server'
import { getSinistro, updateSinistro } from '@/lib/store'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const sinistro = getSinistro(id)
  if (!sinistro) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(sinistro)
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const body = await req.json()
  const updated = updateSinistro(id, body)
  if (!updated) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(updated)
}
