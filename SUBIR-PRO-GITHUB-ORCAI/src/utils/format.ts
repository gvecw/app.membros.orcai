import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type {
  DailyRateConfig,
  HeaderTheme,
  Quote,
  QuoteItem,
  ServiceDefinition,
  UserSettings,
} from '../types';

// Número do WhatsApp de suporte (troque aqui quando precisar)
export const SUPPORT_WHATSAPP = '5562000000000';

export function getSupportWhatsappUrl(): string {
  return `https://wa.me/${SUPPORT_WHATSAPP}?text=${encodeURIComponent(
    'Olá! Preciso de ajuda com o aplicativo Orçaí.'
  )}`;
}

export function formatCurrency(value: number): string {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function padQuoteNumber(num: number): string {
  return String(num).padStart(4, '0');
}

export function formatPhoneBR(raw: string): string {
  const digits = (raw || '').replace(/\D/g, '');
  const local = digits.startsWith('55') && digits.length >= 12 ? digits.slice(2) : digits;
  if (local.length === 11) {
    return `(${local.slice(0, 2)}) ${local.slice(2, 7)}-${local.slice(7)}`;
  }
  if (local.length === 10) {
    return `(${local.slice(0, 2)}) ${local.slice(2, 6)}-${local.slice(6)}`;
  }
  return raw;
}

export function formatWholeDays(days: number): string {
  const rounded = Math.max(1, Math.ceil(days || 1));
  return `${rounded} ${rounded === 1 ? 'dia' : 'dias'}`;
}

export function formatServiceItemLabel(
  item: QuoteItem,
  services?: ServiceDefinition[]
): string {
  const raw = item.name || item.clientLabel;
  const svc = services?.find((s) => s.id === item.serviceId);
  if (!svc) return item.clientLabel || raw;
  const svcLower = svc.name.toLowerCase();
  const rawLower = raw.toLowerCase();
  if (rawLower === svcLower || rawLower.startsWith(svcLower)) {
    return raw;
  }
  const detail = raw
    .replace(/\s*\(([^)]+)\)/g, ', $1')
    .replace(/^./, (c) => c.toLowerCase());
  return `${svc.name} (${detail})`;
}

export function formatShortDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
}

export function formatFullDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('pt-BR');
}

export function addDaysFormatted(iso: string, days: number): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  d.setDate(d.getDate() + days);
  return d.toLocaleDateString('pt-BR');
}

export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'BOM DIA';
  if (hour < 18) return 'BOA TARDE';
  return 'BOA NOITE';
}

export function calculateMinimumDailyRate(cfg: DailyRateConfig): {
  dailyRate: number;
  hourlyRate: number;
  monthlyTotalNeeded: number;
} {
  const mei = cfg.includeMei ? 86.05 : 0;
  const fixedCosts =
    cfg.transportMonthly + cfg.toolsMonthly + cfg.phoneMonthly + mei + cfg.otherMonthly;
  const baseNeeded = cfg.targetMonthlyNet + fixedCosts;
  const withReserve = baseNeeded * (1 + cfg.reservePct / 100);
  const days = Math.max(1, cfg.workingDaysPerMonth);
  const dailyRate = withReserve / days;
  return {
    dailyRate,
    hourlyRate: dailyRate / 8,
    monthlyTotalNeeded: withReserve,
  };
}

export function getQuoteTotals(quote: Quote, settings: UserSettings) {
  const visibleItems = quote.items.filter((i) => !i.hiddenFromPdf);
  const servicesSubtotal = quote.items.reduce((sum, i) => sum + i.totalPrice, 0);
  const travelCost =
    quote.travelMode === 'fixed'
      ? quote.travelFixed
      : quote.travelMode === 'km'
        ? quote.travelKm * settings.kmRate
        : 0;
  const helperDays = quote.helperDays ?? Math.max(1, Math.ceil(quote.executionDays || 1));
  const helperRate = quote.helperDailyRate ?? 120;
  const helperCost = quote.helperEnabled ? helperRate * helperDays : 0;
  const materialAdmin =
    quote.materialMode === 'contractor'
      ? quote.materialCostEstimate * (1 + quote.materialAdminFeePct / 100)
      : 0;
  const baseTotal =
    servicesSubtotal + travelCost + quote.debrisRemoval + helperCost + materialAdmin;
  const factor = 1 + (quote.globalAdjustPct || 0) / 100;
  const finalTotal = Math.max(0, baseTotal * factor);

  return {
    visibleItems,
    servicesSubtotal,
    travelCost,
    helperCost,
    helperDays,
    helperRate,
    materialAdmin,
    baseTotal,
    finalTotal,
    factor,
  };
}

export const HEADER_THEMES: Record<
  HeaderTheme,
  { bg: string; accent: string; rgb: [number, number, number]; label: string }
> = {
  Grafite: { bg: '#0B2A3C', accent: '#F47B20', rgb: [11, 42, 60], label: 'Azul Orçaí' },
  'Azul obra': { bg: '#1B365D', accent: '#F47B20', rgb: [27, 54, 93], label: 'Azul obra' },
  Tijolo: { bg: '#8C3B2B', accent: '#F47B20', rgb: [140, 59, 43], label: 'Tijolo' },
  Verde: { bg: '#24593C', accent: '#F47B20', rgb: [36, 89, 60], label: 'Verde' },
};

export function buildQuoteTextSummary(
  quote: Quote,
  settings: UserSettings,
  services?: ServiceDefinition[]
): string {
  const { visibleItems, travelCost, helperCost, helperDays, helperRate, finalTotal, factor } =
    getQuoteTotals(quote, settings);
  const lines = [
    `*ORÇAMENTO Nº ${padQuoteNumber(quote.number)} · Orçaí*`,
    `Profissional: ${settings.name} (${settings.tradeTitle}) - ${settings.city}/${settings.state}`,
    `Cliente: ${quote.clientName || 'Não informado'}`,
    quote.clientAddress ? `Local: ${quote.clientAddress}` : '',
    '',
    '*Serviços:*',
    ...visibleItems.map(
      (item) =>
        `• ${formatServiceItemLabel(item, services)} (${item.quantity} ${item.unit})${
          quote.pdfShowItemPrice ? ` — ${formatCurrency(item.totalPrice * factor)}` : ''
        }`
    ),
    travelCost > 0 ? `• Deslocamento — ${formatCurrency(travelCost * factor)}` : '',
    quote.debrisRemoval > 0
      ? `• Retirada de entulho — ${formatCurrency(quote.debrisRemoval * factor)}`
      : '',
    helperCost > 0
      ? `• Ajudante (${formatWholeDays(helperDays)} × ${formatCurrency(helperRate * factor)}) — ${formatCurrency(helperCost * factor)}`
      : '',
    '',
    `*TOTAL: ${formatCurrency(finalTotal)}*`,
    quote.pdfShowDeadline ? `Prazo estimado: ${formatWholeDays(quote.executionDays)}` : '',
    `Pagamento: ${quote.paymentTerms} (${quote.paymentMethods.join(', ')})`,
    `Validade: ${quote.validityDays} dias`,
    quote.warranty ? `Garantia: ${quote.warranty}` : '',
    ...(quote.materialNotes.length > 0
      ? [
          '',
          '*Material (o cliente compra):*',
          ...quote.materialNotes.map((mn) => `• ${mn.title}: ${mn.summary}`),
        ]
      : []),
    quote.notes ? `\nObs.: ${quote.notes}` : '',
    settings.showMadeWithBadge ? '\nFeito com Orçaí' : '',
  ];
  return lines.filter((l) => l !== '').join('\n');
}

async function loadOrcaiIconDataUrl(): Promise<string | null> {
  try {
    const res = await fetch('/icons/icon-192.png');
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(typeof reader.result === 'string' ? reader.result : null);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

async function buildQuotePdfDoc(
  quote: Quote,
  settings: UserSettings,
  services?: ServiceDefinition[]
) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const theme = HEADER_THEMES[quote.headerTheme] || HEADER_THEMES.Grafite;
  const {
    visibleItems,
    servicesSubtotal,
    travelCost,
    helperCost,
    helperDays,
    helperRate,
    materialAdmin,
    finalTotal,
    factor,
  } = getQuoteTotals(quote, settings);

  // Header banner
  doc.setFillColor(...theme.rgb);
  doc.rect(0, 0, 210, 34, 'F');
  doc.setFillColor(244, 123, 32);
  doc.rect(0, 34, 210, 2.5, 'F');

  // Orçaí icon in top-left corner
  const iconDataUrl = await loadOrcaiIconDataUrl();
  const textStartX = iconDataUrl ? 32 : 14;
  if (iconDataUrl) {
    doc.addImage(iconDataUrl, 'PNG', 14, 9.5, 14, 14);
  }

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(17);
  doc.setFont('helvetica', 'bold');
  doc.text(settings.name.toUpperCase(), textStartX, 14);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`${settings.tradeTitle} · ${settings.city}/${settings.state}`, textStartX, 21);
  doc.text(`WhatsApp: ${formatPhoneBR(settings.whatsapp)}`, textStartX, 27);

  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text(`ORÇAMENTO Nº ${padQuoteNumber(quote.number)}`, 196, 15, { align: 'right' });
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`Emissão: ${formatFullDate(quote.createdAt)}`, 196, 22, { align: 'right' });
  doc.text(`Validade: ${addDaysFormatted(quote.createdAt, quote.validityDays)}`, 196, 27, {
    align: 'right',
  });

  // Client info
  doc.setTextColor(11, 42, 60);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('DADOS DO CLIENTE', 14, 46);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`Cliente: ${quote.clientName || 'Não informado'}`, 14, 52);
  if (quote.clientWhatsapp) doc.text(`WhatsApp: ${formatPhoneBR(quote.clientWhatsapp)}`, 14, 57);
  if (quote.clientAddress) doc.text(`Endereço: ${quote.clientAddress}`, 14, 62);

  // Table
  const rows: string[][] = visibleItems.map((item) => {
    const row = [
      formatServiceItemLabel(item, services),
      `${item.quantity} ${item.unit}`,
    ];
    if (quote.pdfShowUnitPrice) {
      row.push(formatCurrency(item.unitPrice * factor));
    }
    if (quote.pdfShowItemPrice) {
      row.push(formatCurrency(item.totalPrice * factor));
    }
    return row;
  });

  if (travelCost > 0) {
    const r = ['Deslocamento', '1 un'];
    if (quote.pdfShowUnitPrice) r.push(formatCurrency(travelCost * factor));
    if (quote.pdfShowItemPrice) r.push(formatCurrency(travelCost * factor));
    rows.push(r);
  }

  if (quote.debrisRemoval > 0) {
    const r = ['Retirada de entulho / caçamba', '1 un'];
    if (quote.pdfShowUnitPrice) r.push(formatCurrency(quote.debrisRemoval * factor));
    if (quote.pdfShowItemPrice) r.push(formatCurrency(quote.debrisRemoval * factor));
    rows.push(r);
  }

  if (helperCost > 0) {
    const r = ['Ajudante', formatWholeDays(helperDays)];
    if (quote.pdfShowUnitPrice) r.push(formatCurrency(helperRate * factor));
    if (quote.pdfShowItemPrice) r.push(formatCurrency(helperCost * factor));
    rows.push(r);
  }

  if (materialAdmin > 0) {
    const r = ['Material + administração de compra', '1 lote'];
    if (quote.pdfShowUnitPrice) r.push(formatCurrency(materialAdmin * factor));
    if (quote.pdfShowItemPrice) r.push(formatCurrency(materialAdmin * factor));
    rows.push(r);
  }

  const head = ['Serviço / Descrição', 'Qtd'];
  if (quote.pdfShowUnitPrice) head.push('Unitário');
  if (quote.pdfShowItemPrice) head.push('Total');

  autoTable(doc, {
    startY: quote.clientAddress ? 68 : 63,
    head: [head],
    body: rows,
    theme: 'grid',
    headStyles: { fillColor: theme.rgb, textColor: [255, 255, 255], fontStyle: 'bold' },
    styles: { fontSize: 9.5, cellPadding: 3 },
  });

  const finalY = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 120;

  // Subtotal
  doc.setTextColor(90, 96, 104);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text(`Subtotal dos serviços: ${formatCurrency(servicesSubtotal * factor)}`, 196, finalY + 6, {
    align: 'right',
  });

  // Total Box in Orçaí Orange
  doc.setFillColor(244, 123, 32);
  doc.roundedRect(130, finalY + 9, 66, 14, 2, 2, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('VALOR TOTAL', 135, finalY + 15);
  doc.setFontSize(13);
  doc.text(formatCurrency(finalTotal), 192, finalY + 18.5, { align: 'right' });

  // Conditions
  let y = finalY + 31;
  doc.setTextColor(11, 42, 60);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('CONDIÇÕES COMBINADAS', 14, y);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  y += 6;
  doc.text(
    `• Material: ${quote.materialMode === 'client' ? 'Por conta do cliente' : 'Fornecido pelo profissional'}`,
    14,
    y
  );
  y += 5;
  if (quote.pdfShowDeadline) {
    doc.text(`• Prazo estimado: ${formatWholeDays(quote.executionDays)}`, 14, y);
    y += 5;
  }
  doc.text(
    `• Forma de pagamento: ${quote.paymentTerms} (${quote.paymentMethods.join(', ') || 'A combinar'})`,
    14,
    y
  );
  y += 5;
  doc.text(`• Validade: ${quote.validityDays} dias`, 14, y);
  y += 5;
  if (quote.warranty) {
    doc.text(`• Garantia: ${quote.warranty}`, 14, y);
    y += 5;
  }
  if (quote.materialNotes.length > 0) {
    y += 2;
    doc.setFont('helvetica', 'bold');
    doc.text('Material (o cliente compra):', 14, y);
    doc.setFont('helvetica', 'normal');
    y += 5;
    for (const mn of quote.materialNotes) {
      const matLines = doc.splitTextToSize(`• ${mn.title}: ${mn.summary}`, 180);
      doc.text(matLines, 14, y);
      y += matLines.length * 4.5;
    }
  }
  if (quote.notes) {
    y += 2;
    doc.setFont('helvetica', 'bold');
    doc.text('Observações:', 14, y);
    doc.setFont('helvetica', 'normal');
    y += 5;
    const splitNotes = doc.splitTextToSize(quote.notes, 180);
    doc.text(splitNotes, 14, y);
    y += splitNotes.length * 4.5;
  }

  if (quote.pdfShowSignature) {
    const sigY = Math.max(y + 18, 255);
    doc.line(14, sigY, 95, sigY);
    doc.line(115, sigY, 196, sigY);
    doc.setFontSize(8.5);
    doc.text(`Aprovado por: ${quote.clientName || 'Cliente'}`, 14, sigY + 4.5);
    doc.text('Data: ____/____/______', 115, sigY + 4.5);
  }

  // Footer
  doc.setFontSize(8.5);
  doc.setTextColor(120, 130, 140);
  doc.text('Feito com Orçaí', 105, 290, { align: 'center' });

  const fileName = `Orcai-Orcamento-${padQuoteNumber(quote.number)}-${(quote.clientName || 'Cliente').replace(/\s+/g, '_')}.pdf`;
  return { doc, fileName };
}

export async function generateQuotePdfPreview(
  quote: Quote,
  settings: UserSettings,
  services?: ServiceDefinition[]
): Promise<{ blobUrl: string; fileName: string; download: () => void }> {
  const { doc, fileName } = await buildQuotePdfDoc(quote, settings, services);
  const blob = doc.output('blob');
  const blobUrl = URL.createObjectURL(blob);
  return {
    blobUrl,
    fileName,
    download: () => doc.save(fileName),
  };
}

export async function generateQuotePdf(
  quote: Quote,
  settings: UserSettings,
  services?: ServiceDefinition[]
) {
  const { doc, fileName } = await buildQuotePdfDoc(quote, settings, services);
  doc.save(fileName);
}
