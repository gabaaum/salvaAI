'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Upload, X, Car, ChevronRight, ChevronLeft, Check } from 'lucide-react'
import { cn } from '@/lib/utils'

const STEPS = ['Identificação', 'Veículo', 'Ocorrência', 'Fotos', 'Revisão']

type FormData = {
  segurado: string; cpf: string; telefone: string
  apolice: string; seguradora: string
  marca: string; modelo: string; ano: string; placa: string; cor: string; codigoFipe: string
  tipoSinistro: string; descricao: string; localOcorrencia: string; dataOcorrencia: string
  fotos: string[]
}

const initial: FormData = {
  segurado: '', cpf: '', telefone: '', apolice: '', seguradora: '',
  marca: '', modelo: '', ano: '', placa: '', cor: '', codigoFipe: '',
  tipoSinistro: 'colisao', descricao: '', localOcorrencia: '', dataOcorrencia: '',
  fotos: [],
}

const MARCAS = ['Chevrolet', 'Fiat', 'Ford', 'Honda', 'Hyundai', 'Jeep', 'Nissan', 'Renault', 'Toyota', 'Volkswagen']
const SEGURADORAS = ['Allianz', 'Bradesco Seguros', 'HDI', 'Liberty', 'Mapfre', 'Porto Seguro', 'SulAmérica', 'Tokio Marine']
const TIPOS = [
  { value: 'colisao', label: 'Colisão' },
  { value: 'incendio', label: 'Incêndio' },
  { value: 'alagamento', label: 'Alagamento' },
  { value: 'roubo', label: 'Roubo/Furto' },
  { value: 'outros', label: 'Outros' },
]

export default function NovoSinistro() {
  const router = useRouter()
  const [step, setStep] = useState(0)
  const [form, setForm] = useState<FormData>(initial)
  const [submitting, setSubmitting] = useState(false)

  const set = (field: keyof FormData, value: string | string[]) =>
    setForm(f => ({ ...f, [field]: value }))

  const addFotos = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? [])
    files.forEach(file => {
      const reader = new FileReader()
      reader.onload = ev => {
        set('fotos', [...form.fotos, ev.target?.result as string])
      }
      reader.readAsDataURL(file)
    })
  }

  const removeFoto = (i: number) =>
    set('fotos', form.fotos.filter((_, idx) => idx !== i))

  const submit = async () => {
    setSubmitting(true)
    const res = await fetch('/api/sinistros', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    const data = await res.json()
    router.push(`/sinistros/${data.id}`)
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Novo Sinistro</h1>
        <p className="text-slate-500 text-sm mt-1">Registre um novo sinistro para análise</p>
      </div>

      {/* Progress */}
      <div className="flex items-center gap-2">
        {STEPS.map((s, i) => (
          <div key={s} className="flex items-center gap-2 flex-1">
            <div className={cn(
              'w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium shrink-0',
              i < step ? 'bg-blue-600 text-white' :
              i === step ? 'bg-blue-600 text-white ring-4 ring-blue-100' :
              'bg-slate-200 text-slate-500'
            )}>
              {i < step ? <Check className="w-4 h-4" /> : i + 1}
            </div>
            <span className={cn('text-sm hidden sm:block', i === step ? 'font-medium text-slate-900' : 'text-slate-400')}>
              {s}
            </span>
            {i < STEPS.length - 1 && <div className={cn('flex-1 h-0.5', i < step ? 'bg-blue-600' : 'bg-slate-200')} />}
          </div>
        ))}
      </div>

      {/* Form */}
      <div className="bg-white rounded-xl border border-slate-200 p-6">
        {step === 0 && (
          <div className="space-y-4">
            <h2 className="font-semibold text-slate-900 mb-4">Dados do Segurado</h2>
            <Field label="Nome completo" value={form.segurado} onChange={v => set('segurado', v)} placeholder="Ex: João da Silva" required />
            <div className="grid grid-cols-2 gap-4">
              <Field label="CPF" value={form.cpf} onChange={v => set('cpf', v)} placeholder="000.000.000-00" required />
              <Field label="Telefone" value={form.telefone} onChange={v => set('telefone', v)} placeholder="(11) 90000-0000" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Nº da Apólice" value={form.apolice} onChange={v => set('apolice', v)} placeholder="APO-2025-XXXXX" required />
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Seguradora <span className="text-red-500">*</span></label>
                <select value={form.seguradora} onChange={e => set('seguradora', e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="">Selecione...</option>
                  {SEGURADORAS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <h2 className="font-semibold text-slate-900 mb-4">Dados do Veículo</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Marca <span className="text-red-500">*</span></label>
                <select value={form.marca} onChange={e => set('marca', e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="">Selecione...</option>
                  {MARCAS.map(m => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
              <Field label="Modelo" value={form.modelo} onChange={v => set('modelo', v)} placeholder="Ex: Civic" required />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <Field label="Ano" value={form.ano} onChange={v => set('ano', v)} placeholder="2022" required />
              <Field label="Placa" value={form.placa} onChange={v => set('placa', v.toUpperCase())} placeholder="BRA-2E19" required />
              <Field label="Cor" value={form.cor} onChange={v => set('cor', v)} placeholder="Prata" />
            </div>
            <Field label="Código FIPE" value={form.codigoFipe} onChange={v => set('codigoFipe', v)} placeholder="Ex: 026013-2"
              hint="Encontre em fipe.org.br — necessário para avaliação automática" />
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h2 className="font-semibold text-slate-900 mb-4">Dados da Ocorrência</h2>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Tipo de Sinistro <span className="text-red-500">*</span></label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {TIPOS.map(t => (
                  <button key={t.value} type="button" onClick={() => set('tipoSinistro', t.value)}
                    className={cn('px-3 py-2 rounded-lg border text-sm font-medium transition-colors',
                      form.tipoSinistro === t.value
                        ? 'border-blue-600 bg-blue-50 text-blue-700'
                        : 'border-slate-200 text-slate-700 hover:border-slate-300')}>
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Data da Ocorrência" value={form.dataOcorrencia} onChange={v => set('dataOcorrencia', v)} type="date" required />
              <Field label="Local" value={form.localOcorrencia} onChange={v => set('localOcorrencia', v)} placeholder="Rua/Cidade/Estado" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Descrição</label>
              <textarea value={form.descricao} onChange={e => set('descricao', e.target.value)} rows={4}
                placeholder="Descreva como ocorreu o sinistro..."
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <h2 className="font-semibold text-slate-900 mb-4">Fotos do Veículo</h2>
            <p className="text-sm text-slate-500">Adicione fotos do veículo danificado. Quanto mais ângulos, melhor a análise da IA.</p>
            <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-slate-300 rounded-lg cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-colors">
              <Upload className="w-6 h-6 text-slate-400 mb-2" />
              <span className="text-sm text-slate-500">Clique para selecionar fotos</span>
              <span className="text-xs text-slate-400 mt-1">JPG, PNG, WEBP</span>
              <input type="file" accept="image/*" multiple onChange={addFotos} className="hidden" />
            </label>
            {form.fotos.length > 0 && (
              <div className="grid grid-cols-3 gap-3">
                {form.fotos.map((f, i) => (
                  <div key={i} className="relative group aspect-square rounded-lg overflow-hidden bg-slate-100">
                    <img src={f} alt="" className="w-full h-full object-cover" />
                    <button onClick={() => removeFoto(i)}
                      className="absolute top-1 right-1 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <X className="w-3.5 h-3.5 text-white" />
                    </button>
                  </div>
                ))}
              </div>
            )}
            {form.fotos.length === 0 && (
              <p className="text-center text-sm text-slate-400 py-4">
                Sem fotos — a análise IA será feita com base nos dados informados
              </p>
            )}
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <h2 className="font-semibold text-slate-900 mb-4">Revisão</h2>
            <Section title="Segurado">
              <Row label="Nome" value={form.segurado} />
              <Row label="CPF" value={form.cpf} />
              <Row label="Apólice" value={form.apolice} />
              <Row label="Seguradora" value={form.seguradora} />
            </Section>
            <Section title="Veículo">
              <Row label="Veículo" value={`${form.marca} ${form.modelo} ${form.ano}`} />
              <Row label="Placa" value={form.placa} />
              <Row label="Código FIPE" value={form.codigoFipe || '—'} />
            </Section>
            <Section title="Ocorrência">
              <Row label="Tipo" value={TIPOS.find(t => t.value === form.tipoSinistro)?.label ?? ''} />
              <Row label="Data" value={form.dataOcorrencia} />
              <Row label="Local" value={form.localOcorrencia} />
            </Section>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-800">
              Após salvar, a IA irá analisar automaticamente o sinistro e gerar a avaliação de mercado via FIPE.
            </div>
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="flex justify-between">
        <button onClick={() => setStep(s => s - 1)} disabled={step === 0}
          className="flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition-colors">
          <ChevronLeft className="w-4 h-4" /> Anterior
        </button>
        {step < STEPS.length - 1 ? (
          <button onClick={() => setStep(s => s + 1)}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg text-sm font-medium transition-colors">
            Próximo <ChevronRight className="w-4 h-4" />
          </button>
        ) : (
          <button onClick={submit} disabled={submitting}
            className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-5 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-60">
            {submitting ? 'Salvando...' : <>Salvar e Analisar <Check className="w-4 h-4" /></>}
          </button>
        )}
      </div>
    </div>
  )
}

function Field({ label, value, onChange, placeholder, type = 'text', required, hint }: {
  label: string; value: string; onChange: (v: string) => void;
  placeholder?: string; type?: string; required?: boolean; hint?: string
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-1.5">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
        className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
      {hint && <p className="text-xs text-slate-400 mt-1">{hint}</p>}
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-slate-100 overflow-hidden">
      <div className="bg-slate-50 px-4 py-2 border-b border-slate-100">
        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">{title}</span>
      </div>
      <div className="divide-y divide-slate-100">{children}</div>
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between px-4 py-2.5 text-sm">
      <span className="text-slate-500">{label}</span>
      <span className="font-medium text-slate-900">{value || '—'}</span>
    </div>
  )
}
