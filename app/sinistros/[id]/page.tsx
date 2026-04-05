import { notFound } from 'next/navigation'
import { getSinistro } from '@/lib/store'
import SinistroDetail from '@/components/SinistroDetail'

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const sinistro = getSinistro(id)
  if (!sinistro) notFound()
  return <SinistroDetail sinistro={sinistro} />
}
