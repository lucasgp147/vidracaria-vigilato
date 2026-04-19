const PHONE = '5511994802642';

function formatNumber(value) {
  if (value === undefined || value === null || value === '') return null;
  return `${Number(value).toFixed(2).replace('.', ',')}m`;
}

function line(label, value) {
  return value ? `${label}: ${value}` : null;
}

export function createWhatsAppUrl({
  serviceLabel,
  width,
  height,
  width2,
  color,
  thickness,
  adjustments,
  result,
  customMessage
}) {
  const lines = [
    'Olá, fiz uma simulação no site da Vidraçaria Vigilato.',
    line('Serviço', serviceLabel),
    line('Largura', formatNumber(width)),
    line('Altura', formatNumber(height)),
    line('Largura 2', formatNumber(width2)),
    line('Cor', color),
    line('Espessura', thickness),
    line('Região', adjustments?.regionLabel),
    line('Urgência', adjustments?.urgencyLabel),
    line('Complexidade', adjustments?.complexityLabel),
    line('Acesso', adjustments?.accessLabel),
    line('Imóvel', adjustments?.propertyTypeLabel),
    result?.isCalculated ? `${result.priceLabel}. Valor sujeito à confirmação final conforme medidas e instalação.` : null,
    customMessage || null,
    'Quero continuar meu atendimento pelo WhatsApp.'
  ].filter(Boolean);

  return `https://wa.me/${PHONE}?text=${encodeURIComponent(lines.join('\n'))}`;
}
