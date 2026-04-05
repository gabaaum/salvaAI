import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { TipoSinistro, StatusSinistro, DestinacaoSalvado } from './types'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)
}

export function formatCPF(cpf: string): string {
  return cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4')
}

export function formatDate(date: string): string {
  if (!date) return '—'
  const [y, m, d] = date.split('T')[0].split('-')
  return `${d}/${m}/${y}`
}

export const tipoSinistroLabel: Record<TipoSinistro, string> = {
  colisao: 'Colisão',
  incendio: 'Incêndio',
  alagamento: 'Alagamento',
  roubo: 'Roubo/Furto',
  outros: 'Outros',
}

export const statusLabel: Record<StatusSinistro, string> = {
  aguardando_vistoria: 'Aguardando Vistoria',
  em_analise: 'Em Análise',
  aguardando_aprovacao: 'Aguardando Aprovação',
  aprovado: 'Aprovado',
  reprovado: 'Reprovado',
}

export const statusColor: Record<StatusSinistro, string> = {
  aguardando_vistoria: 'bg-slate-100 text-slate-700',
  em_analise: 'bg-blue-100 text-blue-700',
  aguardando_aprovacao: 'bg-amber-100 text-amber-700',
  aprovado: 'bg-green-100 text-green-700',
  reprovado: 'bg-red-100 text-red-700',
}

export const destinacaoLabel: Record<DestinacaoSalvado, string> = {
  leilao: 'Leilão especializado',
  reparo: 'Reparo econômico',
  desmonte: 'Desmonte / peças',
  recuperavel: 'Recuperável',
}

export const destinacaoColor: Record<DestinacaoSalvado, string> = {
  leilao: 'text-amber-600',
  reparo: 'text-green-600',
  desmonte: 'text-red-600',
  recuperavel: 'text-blue-600',
}

export function severidadeColor(s: number): string {
  if (s >= 8) return 'bg-red-500'
  if (s >= 5) return 'bg-amber-500'
  return 'bg-green-500'
}
