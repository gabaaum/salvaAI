import { getStats, getSinistros } from '@/lib/store'
import { formatCurrency, formatDate, statusLabel, statusColor, tipoSinistroLabel } from '@/lib/utils'
import Link from 'next/link'
import { FileSearch, Clock, CheckCircle2, AlertTriangle, TrendingUp, ArrowRight, Car, Flame, Waves, ShieldAlert } from 'lucide-react'

const tipoIcon: Record<string, React.ElementType> = {
  colisao: Car, incendio: Flame, alagamento: Waves, roubo: ShieldAlert, outros: FileSearch
}

export default function Dashboard() {
  const stats = getStats()
  const sinistros = getSinistros().slice(0, 8)

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-500 text-sm mt-1">Visão geral dos sinistros em andamento</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total de Sinistros" value={stats.total} sub={`${stats.abertosHoje} abertos hoje`}
          icon={<FileSearch className="w-5 h-5 text-blue-600" />} color="blue" />
        <StatCard label="Em Análise" value={stats.emAnalise} sub="aguardando IA"
          icon={<Clock className="w-5 h-5 text-amber-600" />} color="amber" />
        <StatCard label="Aguardando Aprovação" value={stats.aguardandoAprovacao} sub="revisão do regulador"
          icon={<AlertTriangle className="w-5 h-5 text-orange-600" />} color="orange" />
        <StatCard label="Valor Total Salvados" value={formatCurrency(stats.valorTotalSalvados)} sub="estimativa máxima"
          icon={<TrendingUp className="w-5 h-5 text-green-600" />} color="green" large />
      </div>

      {/* Recent sinistros */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h2 className="font-semibold text-slate-900">Sinistros Recentes</h2>
          <Link href="/sinistros" className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1">
            Ver todos <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="divide-y divide-slate-100">
          {sinistros.map(s => {
            const Icon = tipoIcon[s.tipoSinistro] ?? FileSearch
            return (
              <Link key={s.id} href={`/sinistros/${s.id}`}
                className="flex items-center gap-4 px-6 py-4 hover:bg-slate-50 transition-colors">
                <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 text-slate-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium text-slate-900 text-sm">{s.numero}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColor[s.status]}`}>
                      {statusLabel[s.status]}
                    </span>
                  </div>
                  <p className="text-sm text-slate-500 truncate mt-0.5">
                    {s.segurado} · {s.veiculo.marca} {s.veiculo.modelo} {s.veiculo.ano} · {tipoSinistroLabel[s.tipoSinistro]}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm text-slate-500">{formatDate(s.dataAbertura)}</p>
                  {s.avaliacaoFIPE && (
                    <p className="text-xs font-medium text-green-700 mt-0.5">
                      {formatCurrency(s.avaliacaoFIPE.valorSalvadoMax)}
                    </p>
                  )}
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
              </Link>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function StatCard({ label, value, sub, icon, color, large }: {
  label: string; value: string | number; sub: string; icon: React.ReactNode; color: string; large?: boolean
}) {
  const bg: Record<string, string> = {
    blue: 'bg-blue-50', amber: 'bg-amber-50', orange: 'bg-orange-50', green: 'bg-green-50'
  }
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5">
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm text-slate-500 font-medium">{label}</span>
        <div className={`w-9 h-9 rounded-lg ${bg[color]} flex items-center justify-center`}>{icon}</div>
      </div>
      <p className={`font-bold text-slate-900 ${large ? 'text-xl' : 'text-3xl'}`}>{value}</p>
      <p className="text-xs text-slate-400 mt-1">{sub}</p>
    </div>
  )
}
