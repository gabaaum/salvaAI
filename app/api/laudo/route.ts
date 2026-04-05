import { NextRequest, NextResponse } from 'next/server'
import { getSinistro } from '@/lib/store'
import { formatCurrency, formatDate, statusLabel, tipoSinistroLabel, destinacaoLabel } from '@/lib/utils'

function formatCPF(cpf: string) {
  return cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4')
}

export async function GET(req: NextRequest) {
  const id = new URL(req.url).searchParams.get('id')
  if (!id) return new NextResponse('ID obrigatório', { status: 400 })

  const s = getSinistro(id)
  if (!s) return new NextResponse('Sinistro não encontrado', { status: 404 })

  const dataHoje = new Date().toLocaleDateString('pt-BR')
  const hora = new Date().toLocaleTimeString('pt-BR')

  const componentes = s.analiseIA?.componentes.map(c => `
    <tr>
      <td style="padding:8px 12px;border-bottom:1px solid #f1f5f9;">${c.item}</td>
      <td style="padding:8px 12px;border-bottom:1px solid #f1f5f9;">${c.dano}</td>
      <td style="padding:8px 12px;border-bottom:1px solid #f1f5f9;text-align:center;">
        <span style="display:inline-block;padding:2px 8px;border-radius:999px;font-size:12px;font-weight:600;background:${c.severidade >= 8 ? '#fee2e2' : c.severidade >= 5 ? '#fef3c7' : '#dcfce7'};color:${c.severidade >= 8 ? '#dc2626' : c.severidade >= 5 ? '#d97706' : '#16a34a'}">
          ${c.severidade}/10
        </span>
      </td>
    </tr>
  `).join('') ?? ''

  const fraudes = s.analiseIA?.indicadoresFraude.length
    ? s.analiseIA.indicadoresFraude.map(f => `<li style="color:#dc2626">${f}</li>`).join('')
    : '<li style="color:#16a34a">Nenhum indicador de fraude detectado</li>'

  const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<title>Laudo de Salvado — ${s.numero}</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: Arial, Helvetica, sans-serif; font-size: 13px; color: #1e293b; background: white; }
  .page { max-width: 820px; margin: 0 auto; padding: 40px; }
  .header { display: flex; justify-content: space-between; align-items: flex-start; padding-bottom: 24px; border-bottom: 2px solid #1e40af; margin-bottom: 24px; }
  .logo { display: flex; align-items: center; gap: 10px; }
  .logo-box { width: 36px; height: 36px; background: #1e40af; border-radius: 8px; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 14px; }
  .logo-name { font-size: 20px; font-weight: bold; color: #1e293b; }
  .logo-sub { font-size: 11px; color: #64748b; }
  .doc-info { text-align: right; font-size: 11px; color: #64748b; line-height: 1.6; }
  .section { margin-bottom: 24px; }
  .section-title { font-size: 12px; font-weight: bold; text-transform: uppercase; letter-spacing: 0.05em; color: #64748b; margin-bottom: 12px; padding-bottom: 6px; border-bottom: 1px solid #e2e8f0; }
  .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .field { background: #f8fafc; border-radius: 6px; padding: 10px 12px; }
  .field-label { font-size: 11px; color: #94a3b8; margin-bottom: 2px; }
  .field-value { font-size: 13px; font-weight: 600; color: #1e293b; }
  table { width: 100%; border-collapse: collapse; font-size: 12px; }
  thead th { background: #f1f5f9; padding: 8px 12px; text-align: left; font-weight: 600; font-size: 11px; color: #64748b; text-transform: uppercase; letter-spacing: 0.04em; }
  .stat-box { display: flex; gap: 12px; }
  .stat { flex: 1; border-radius: 8px; padding: 14px; }
  .stat-label { font-size: 11px; margin-bottom: 4px; }
  .stat-value { font-size: 18px; font-weight: bold; }
  .alert { border-radius: 8px; padding: 12px 14px; margin-top: 12px; }
  .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #e2e8f0; display: flex; justify-content: space-between; font-size: 11px; color: #94a3b8; }
  .assinatura { margin-top: 48px; text-align: center; }
  .linha { width: 220px; height: 1px; background: #1e293b; margin: 0 auto 6px; }
  @media print { .page { padding: 20px; } }
</style>
</head>
<body>
<div class="page">
  <!-- Header -->
  <div class="header">
    <div class="logo">
      <div class="logo-box">SA</div>
      <div>
        <div class="logo-name">SalvaAI</div>
        <div class="logo-sub">Plataforma de Assessment de Salvados</div>
      </div>
    </div>
    <div class="doc-info">
      <strong>LAUDO DE ASSESSMENT DE SALVADO</strong><br>
      Nº ${s.numero}<br>
      Emitido em: ${dataHoje} às ${hora}<br>
      Status: <strong>${statusLabel[s.status].toUpperCase()}</strong>
    </div>
  </div>

  <!-- Segurado -->
  <div class="section">
    <div class="section-title">Dados do Segurado</div>
    <div class="grid-2">
      <div class="field"><div class="field-label">Nome</div><div class="field-value">${s.segurado}</div></div>
      <div class="field"><div class="field-label">CPF</div><div class="field-value">${s.cpf}</div></div>
      <div class="field"><div class="field-label">Apólice</div><div class="field-value">${s.apolice}</div></div>
      <div class="field"><div class="field-label">Seguradora</div><div class="field-value">${s.seguradora}</div></div>
    </div>
  </div>

  <!-- Veículo -->
  <div class="section">
    <div class="section-title">Veículo Sinistrado</div>
    <div class="grid-2">
      <div class="field"><div class="field-label">Veículo</div><div class="field-value">${s.veiculo.marca} ${s.veiculo.modelo} ${s.veiculo.ano}</div></div>
      <div class="field"><div class="field-label">Placa</div><div class="field-value">${s.veiculo.placa}</div></div>
      <div class="field"><div class="field-label">Tipo de Sinistro</div><div class="field-value">${tipoSinistroLabel[s.tipoSinistro]}</div></div>
      <div class="field"><div class="field-label">Data da Ocorrência</div><div class="field-value">${formatDate(s.dataOcorrencia)}</div></div>
      <div class="field" style="grid-column: span 2"><div class="field-label">Local</div><div class="field-value">${s.localOcorrencia}</div></div>
    </div>
    ${s.descricao ? `<div class="field" style="margin-top:12px"><div class="field-label">Descrição</div><div class="field-value" style="font-weight:400">${s.descricao}</div></div>` : ''}
  </div>

  ${s.analiseIA ? `
  <!-- Análise IA -->
  <div class="section">
    <div class="section-title">Análise por Inteligência Artificial</div>
    <div class="stat-box" style="margin-bottom:16px">
      <div class="stat" style="background:#eff6ff">
        <div class="stat-label" style="color:#3b82f6">Tipo detectado</div>
        <div class="stat-value" style="color:#1e40af;font-size:14px">${s.analiseIA.tipoSinistroDetectado}</div>
      </div>
      <div class="stat" style="background:#fef2f2">
        <div class="stat-label" style="color:#ef4444">Estimativa de dano</div>
        <div class="stat-value" style="color:#dc2626">${s.analiseIA.estimativaDanoPct}%</div>
      </div>
      <div class="stat" style="background:#f0fdf4">
        <div class="stat-label" style="color:#22c55e">Confiança IA</div>
        <div class="stat-value" style="color:#16a34a">${s.analiseIA.confianca}%</div>
      </div>
    </div>
    <table>
      <thead>
        <tr>
          <th>Componente</th>
          <th>Dano identificado</th>
          <th style="text-align:center;width:80px">Severidade</th>
        </tr>
      </thead>
      <tbody>${componentes}</tbody>
    </table>
    <div class="alert" style="background:${s.analiseIA.indicadoresFraude.length ? '#fef2f2;border:1px solid #fecaca' : '#f0fdf4;border:1px solid #bbf7d0'}">
      <strong style="color:${s.analiseIA.indicadoresFraude.length ? '#dc2626' : '#16a34a'};font-size:12px">
        ${s.analiseIA.indicadoresFraude.length ? '⚠ Indicadores de Fraude' : '✓ Verificação de Fraude'}
      </strong>
      <ul style="margin-top:6px;padding-left:16px;font-size:12px">${fraudes}</ul>
    </div>
    <div style="margin-top:12px;font-size:12px;color:#475569;background:#f8fafc;padding:12px;border-radius:6px">
      <strong>Observações:</strong> ${s.analiseIA.observacoes}
    </div>
  </div>
  ` : ''}

  ${s.avaliacaoFIPE ? `
  <!-- Avaliação -->
  <div class="section">
    <div class="section-title">Avaliação de Mercado (FIPE)</div>
    <div class="stat-box">
      <div class="stat" style="background:#f8fafc;border:1px solid #e2e8f0">
        <div class="stat-label" style="color:#64748b">Valor FIPE (${s.avaliacaoFIPE.mesReferencia})</div>
        <div class="stat-value" style="color:#1e293b">${formatCurrency(s.avaliacaoFIPE.valorFIPE)}</div>
      </div>
      <div class="stat" style="background:#fffbeb;border:1px solid #fde68a">
        <div class="stat-label" style="color:#d97706">Salvado mínimo</div>
        <div class="stat-value" style="color:#b45309">${formatCurrency(s.avaliacaoFIPE.valorSalvadoMin)}</div>
      </div>
      <div class="stat" style="background:#f0fdf4;border:1px solid #bbf7d0">
        <div class="stat-label" style="color:#16a34a">Salvado máximo</div>
        <div class="stat-value" style="color:#15803d">${formatCurrency(s.avaliacaoFIPE.valorSalvadoMax)}</div>
      </div>
    </div>
    <div style="margin-top:12px;font-size:12px;color:#475569">
      <strong>Destinação sugerida:</strong> ${destinacaoLabel[s.avaliacaoFIPE.destinacao as keyof typeof destinacaoLabel] ?? s.avaliacaoFIPE.destinacao}
    </div>
  </div>
  ` : ''}

  ${s.observacoesRegulador ? `
  <!-- Regulador -->
  <div class="section">
    <div class="section-title">Parecer do Regulador</div>
    <div class="field">
      <div class="field-label">Regulador responsável</div>
      <div class="field-value">${s.regulador ?? '—'}</div>
    </div>
    <div class="field" style="margin-top:8px">
      <div class="field-label">Observações</div>
      <div class="field-value" style="font-weight:400">${s.observacoesRegulador}</div>
    </div>
  </div>
  ` : ''}

  <!-- Assinatura -->
  <div class="assinatura">
    <div class="linha"></div>
    <p style="font-size:12px;color:#1e293b;font-weight:600">${s.regulador ?? 'Regulador Responsável'}</p>
    <p style="font-size:11px;color:#64748b">Regulador de Sinistros · SalvaAI</p>
    <p style="font-size:11px;color:#64748b;margin-top:2px">${dataHoje}</p>
  </div>

  <!-- Footer -->
  <div class="footer">
    <span>SalvaAI — Plataforma de Assessment de Salvados em Sinistro</span>
    <span>Documento gerado automaticamente · ${dataHoje}</span>
  </div>
</div>
<script>window.onload = () => window.print()</script>
</body>
</html>`

  return new NextResponse(html, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
    }
  })
}
