import { getSinistros } from '@/lib/store'
import { formatCurrency, formatDate, statusLabel, statusColor, tipoSinistroLabel } from '@/lib/utils'
import Link from 'next/link'
import { Plus, ArrowRight, Car, Flame, Waves, ShieldAlert, FileSearch } from 'lucide-react'

const tipoIcon: Record<string, React.ElementType> = {
  colisao: Car, incendio: Flame, alagamento: Waves, roubo: ShieldAlert, outros: FileSearch
}

export default function Sinistros() {
  const sinistros = getSinistros()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Sinistros</h1>
          <p className="text-slate-500 text-sm mt-1">{sinistros.length} sinistros no sistema</p>
        </div>
        <Link href="/sinistros/novo"
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
          <Plus className="w-4 h-4" />
          Novo Sinistro
        </Link>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50">
              <th className="text-left px-6 py-3 font-medium text-slate-500">Sinistro</th>
              <th className="text-left px-6 py-3 font-medium text-slate-500">Segurado / Veículo</th>
              <th className="text-left px-6 py-3 font-medium text-slate-500">Tipo</th>
              <th className="text-left px-6 py-3 font-medium text-slate-500">Status</th>
              <th className="text-left px-6 py-3 font-medium text-slate-500">Salvado</th>
              <th className="text-left px-6 py-3 font-medium text-slate-500">Data</th>
              <th className="px-6 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {sinistros.map(s => {
              const Icon = tipoIcon[s.tipoSinistro] ?? FileSearch
              return (
                <tr key={s.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <span className="font-medium text-slate-900">{s.numero}</span>
                    <br />
                    <span className="text-xs text-slate-400">{s.seguradora}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-slate-900">{s.segurado}</span>
                    <br />
                    <span className="text-xs text-slate-400">{s.veiculo.marca} {s.veiculo.modelo} {s.veiculo.ano} · {s.veiculo.placa}</span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <Icon className="w-4 h-4 text-slate-500" />
                      <span className="text-slate-700">{tipoSinistroLabel[s.tipoSinistro]}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${statusColor[s.status]}`}>
                      {statusLabel[s.status]}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    {s.avaliacaoFIPE ? (
                      <span className="font-medium text-green-700">
                        {formatCurrency(s.avaliacaoFIPE.valorSalvadoMax)}
                      </span>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-slate-500">{formatDate(s.dataAbertura)}</td>
                  <td className="px-6 py-4">
                    <Link href={`/sinistros/${s.id}`}
                      className="flex items-center gap-1 text-blue-600 hover:text-blue-700 font-medium">
                      Abrir <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
