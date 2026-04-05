'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Sinistro } from '@/lib/types'
import {
  formatCurrency, formatDate, statusLabel, statusColor, tipoSinistroLabel,
  destinacaoLabel, destinacaoColor, severidadeColor, cn
} from '@/lib/utils'
import {
  Car, Flame, Waves, ShieldAlert, FileSearch, Brain, TrendingUp,
  AlertTriangle, CheckCircle2, XCircle, Download, ArrowLeft, RefreshCw, Shield
} from 'lucide-react'
import Link from 'next/link'

const tipoIcon: Record<string, React.ElementType> = {
  colisao: Car, incendio: Flame, alagamento: Waves, roubo: ShieldAlert, outros: FileSearch
}

export default function SinistroDetail({ sinistro: initial }: { sinistro: Sinistro }) {
  const router = useRouter()
  const [sinistro, setSinistro] = useState(initial)
  const [analisando, setAnalisando] = useState(false)
  const [aprovando, setAprovando] = useState(false)
  const [gerandoPDF, setGerandoPDF] = useState(false)
  const [obs, setObs] = useState(sinistro.observacoesRegulador ?? '')

  const rodar = async () => {
    setAnalisando(true)
    const res = await fetch('/api/analise', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sinistroId: sinistro.id }),
    })
    const data = await res.json()
    setSinistro(data)
    setAnalisando(false)
  }

  const aprovar = async (status: 'aprovado' | 'reprovado') => {
    setAprovando(true)
    const res = await fetch(`/api/sinistros/${sinistro.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, observacoesRegulador: obs, regulador: 'Dr. Antônio Vieira' }),
    })
    const data = await res.json()
    setSinistro(data)
    setAprovando(false)
  }

  const baixarLaudo = async () => {
    setGerandoPDF(true)
    window.open(`/api/laudo?id=${sinistro.id}`, '_blank')
    setTimeout(() => setGerandoPDF(false), 2000)
  }

  const TipoIcon = tipoIcon[sinistro.tipoSinistro] ?? FileSearch
  const podeAnalisar = ['aguardando_vistoria', 'em_analise'].includes(sinistro.status)
  const podeAprovar = sinistro.status === 'aguardando_aprovacao'
  const finalizado = ['aprovado', 'reprovado'].includes(sinistro.status)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/sinistros" className="text-slate-500 hover:text-slate-700">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-xl font-bold text-slate-900">{sinistro.numero}</h1>
              <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${statusColor[sinistro.status]}`}>
                {statusLabel[sinistro.status]}
              </span>
            </div>
            <p className="text-sm text-slate-500 mt-0.5">
              Aberto em {formatDate(sinistro.dataAbertura)} · {sinistro.seguradora}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {sinistro.analiseIA && (
            <button onClick={baixarLaudo} disabled={gerandoPDF}
              className="flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors">
              <Download className="w-4 h-4" />
              {gerandoPDF ? 'Gerando...' : 'Baixar Laudo'}
            </button>
          )}
          {podeAnalisar && (
            <button onClick={rodar} disabled={analisando}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-60">
              {analisando ? <><RefreshCw className="w-4 h-4 animate-spin" /> Analisando...</> : <><Brain className="w-4 h-4" /> Rodar Análise IA</>}
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Veículo */}
          <Card title="Veículo" icon={<TipoIcon className="w-5 h-5 text-slate-600" />}>
            <div className="grid grid-cols-2 gap-4">
              <Info label="Modelo" value={`${sinistro.veiculo.marca} ${sinistro.veiculo.modelo} ${sinistro.veiculo.ano}`} />
              <Info label="Placa" value={sinistro.veiculo.placa} />
              <Info label="Cor" value={sinistro.veiculo.cor} />
              <Info label="Tipo de Sinistro" value={tipoSinistroLabel[sinistro.tipoSinistro]} />
              <Info label="Código FIPE" value={sinistro.veiculo.codigoFipe || '—'} />
              <Info label="Data da Ocorrência" value={formatDate(sinistro.dataOcorrencia)} />
            </div>
            {sinistro.descricao && (
              <div className="mt-4 pt-4 border-t border-slate-100">
                <p className="text-xs font-medium text-slate-500 mb-1">Descrição</p>
                <p className="text-sm text-slate-700">{sinistro.descricao}</p>
              </div>
            )}
            <div className="mt-2">
              <p className="text-xs text-slate-400">📍 {sinistro.localOcorrencia}</p>
            </div>
          </Card>

          {/* Análise IA */}
          {sinistro.analiseIA ? (
            <Card title="Análise IA" icon={<Brain className="w-5 h-5 text-blue-600" />}
              badge={<span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-medium">
                {sinistro.analiseIA.confianca}% confiança
              </span>}>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                  <div>
                    <p className="text-xs text-slate-500 mb-0.5">Tipo detectado</p>
                    <p className="font-medium text-slate-900">{sinistro.analiseIA.tipoSinistroDetectado}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-500 mb-0.5">Estimativa de dano</p>
                    <p className="text-2xl font-bold text-red-600">{sinistro.analiseIA.estimativaDanoPct}%</p>
                  </div>
                </div>

                {/* Componentes */}
                <div>
                  <p className="text-sm font-medium text-slate-700 mb-2">Componentes avaliados</p>
                  <div className="space-y-2">
                    {sinistro.analiseIA.componentes.map((c, i) => (
                      <div key={i} className="flex items-center gap-3">
                        <div className={`w-2 h-2 rounded-full shrink-0 ${severidadeColor(c.severidade)}`} />
                        <div className="flex-1 min-w-0">
                          <span className="text-sm font-medium text-slate-800">{c.item}</span>
                          <span className="text-sm text-slate-500 ml-2">— {c.dano}</span>
                        </div>
                        <div className="shrink-0 flex items-center gap-1">
                          <div className="w-16 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                            <div className={`h-full rounded-full ${severidadeColor(c.severidade)}`}
                              style={{ width: `${c.severidade * 10}%` }} />
                          </div>
                          <span className="text-xs text-slate-400 w-6">{c.severidade}/10</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Fraude */}
                {sinistro.analiseIA.indicadoresFraude.length > 0 ? (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                    <div className="flex items-center gap-2 mb-2">
                      <AlertTriangle className="w-4 h-4 text-red-600" />
                      <span className="text-sm font-medium text-red-700">Indicadores de Fraude</span>
                    </div>
                    {sinistro.analiseIA.indicadoresFraude.map((f, i) => (
                      <p key={i} className="text-sm text-red-600">• {f}</p>
                    ))}
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-green-700 text-sm">
                    <CheckCircle2 className="w-4 h-4" />
                    Nenhum indicador de fraude detectado
                  </div>
                )}

                <div className="pt-2 border-t border-slate-100">
                  <p className="text-xs text-slate-500 mb-1">Observações</p>
                  <p className="text-sm text-slate-700">{sinistro.analiseIA.observacoes}</p>
                </div>
              </div>
            </Card>
          ) : (
            <div className="bg-white rounded-xl border border-dashed border-slate-300 p-10 text-center">
              <Brain className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <p className="font-medium text-slate-500">Análise IA não realizada</p>
              <p className="text-sm text-slate-400 mt-1">Clique em "Rodar Análise IA" para iniciar</p>
            </div>
          )}

          {/* Fotos */}
          {sinistro.fotos.length > 0 && (
            <Card title="Fotos do Veículo">
              <div className="grid grid-cols-3 gap-3">
                {sinistro.fotos.map((f, i) => (
                  <div key={i} className="aspect-square rounded-lg overflow-hidden bg-slate-100">
                    <img src={f} alt={`Foto ${i + 1}`} className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>

        {/* Right column */}
        <div className="space-y-6">
          {/* Segurado */}
          <Card title="Segurado" icon={<Shield className="w-5 h-5 text-slate-500" />}>
            <div className="space-y-3">
              <Info label="Nome" value={sinistro.segurado} />
              <Info label="CPF" value={sinistro.cpf} />
              <Info label="Telefone" value={sinistro.telefone || '—'} />
              <Info label="Apólice" value={sinistro.apolice} />
              <Info label="Seguradora" value={sinistro.seguradora} />
            </div>
          </Card>

          {/* Avaliação FIPE */}
          {sinistro.avaliacaoFIPE && (
            <Card title="Avaliação de Mercado" icon={<TrendingUp className="w-5 h-5 text-green-600" />}>
              <div className="space-y-3">
                <div className="bg-slate-50 rounded-lg p-3">
                  <p className="text-xs text-slate-500">Valor FIPE ({sinistro.avaliacaoFIPE.mesReferencia})</p>
                  <p className="text-xl font-bold text-slate-900">{formatCurrency(sinistro.avaliacaoFIPE.valorFIPE)}</p>
                </div>
                <div className="flex gap-2">
                  <div className="flex-1 bg-amber-50 rounded-lg p-3">
                    <p className="text-xs text-amber-700">Salvado mín.</p>
                    <p className="font-bold text-amber-800">{formatCurrency(sinistro.avaliacaoFIPE.valorSalvadoMin)}</p>
                  </div>
                  <div className="flex-1 bg-green-50 rounded-lg p-3">
                    <p className="text-xs text-green-700">Salvado máx.</p>
                    <p className="font-bold text-green-800">{formatCurrency(sinistro.avaliacaoFIPE.valorSalvadoMax)}</p>
                  </div>
                </div>
                <Info label="Depreciação pelo dano" value={`${sinistro.avaliacaoFIPE.depreciacao}%`} />
                <div>
                  <p className="text-xs text-slate-500 mb-0.5">Destinação sugerida</p>
                  <p className={`text-sm font-semibold ${destinacaoColor[sinistro.avaliacaoFIPE.destinacao as keyof typeof destinacaoColor]}`}>
                    {destinacaoLabel[sinistro.avaliacaoFIPE.destinacao as keyof typeof destinacaoLabel] ?? sinistro.avaliacaoFIPE.destinacao}
                  </p>
                </div>
              </div>
            </Card>
          )}

          {/* Aprovação regulador */}
          {(podeAprovar || finalizado) && (
            <Card title="Parecer do Regulador">
              <div className="space-y-3">
                <textarea
                  value={obs}
                  onChange={e => setObs(e.target.value)}
                  rows={3}
                  disabled={finalizado}
                  placeholder="Observações do regulador..."
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none disabled:bg-slate-50 disabled:text-slate-500"
                />
                {sinistro.regulador && (
                  <p className="text-xs text-slate-500">Por: {sinistro.regulador}</p>
                )}
                {podeAprovar && (
                  <div className="flex gap-2">
                    <button onClick={() => aprovar('aprovado')} disabled={aprovando}
                      className="flex-1 flex items-center justify-center gap-1.5 bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg text-sm font-medium transition-colors">
                      <CheckCircle2 className="w-4 h-4" /> Aprovar
                    </button>
                    <button onClick={() => aprovar('reprovado')} disabled={aprovando}
                      className="flex-1 flex items-center justify-center gap-1.5 bg-red-600 hover:bg-red-700 text-white py-2 rounded-lg text-sm font-medium transition-colors">
                      <XCircle className="w-4 h-4" /> Reprovar
                    </button>
                  </div>
                )}
                {finalizado && (
                  <div className={cn('flex items-center gap-2 p-3 rounded-lg text-sm font-medium',
                    sinistro.status === 'aprovado' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700')}>
                    {sinistro.status === 'aprovado'
                      ? <><CheckCircle2 className="w-4 h-4" /> Laudo aprovado</>
                      : <><XCircle className="w-4 h-4" /> Laudo reprovado</>}
                  </div>
                )}
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}

function Card({ title, icon, badge, children }: {
  title: string; icon?: React.ReactNode; badge?: React.ReactNode; children: React.ReactNode
}) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100">
        <div className="flex items-center gap-2">
          {icon}
          <span className="font-semibold text-slate-900 text-sm">{title}</span>
        </div>
        {badge}
      </div>
      <div className="p-5">{children}</div>
    </div>
  )
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-slate-500">{label}</p>
      <p className="text-sm font-medium text-slate-900 mt-0.5">{value}</p>
    </div>
  )
}
