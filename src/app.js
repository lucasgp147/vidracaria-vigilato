import { calculateServiceBudget, DEFAULT_ADJUSTMENTS, LABELS } from './calculator.js';
import { createWhatsAppUrl } from './whatsapp.js';

const SERVICE_FIELDS = {
  'box-normal': { calculated: true, needsColor: true },
  'box-canto': { calculated: true, needsColor: true, needsWidth2: true },
  'porta-abrir': { calculated: true, needsColor: true, needsThickness: true, needsHardware: true },
  'porta-correr-1-folha': { calculated: true, needsColor: true, needsThickness: true },
  'porta-correr-2-folhas': { calculated: true, needsColor: true, needsThickness: true },
  espelho: { calculated: false },
  divisoria: { calculated: false },
  sacada: { calculated: false },
  telhado: { calculated: false },
  forro: { calculated: false },
  manutencao: { calculated: false }
};

const OPTION_LABELS = {
  region: {
    'sbc-centro': 'São Bernardo do Campo',
    'abc-paulista': 'ABC Paulista',
    'grande-sp': 'Grande São Paulo'
  },
  urgency: {
    normal: 'Normal',
    urgente: 'Urgente',
    'emergencia-24h': 'Emergência 24h'
  },
  complexity: {
    simples: 'Simples',
    media: 'Média',
    complexa: 'Complexa'
  },
  access: {
    terreo: 'Térreo',
    elevador: 'Com elevador',
    'andar-alto': 'Andar alto'
  },
  propertyType: {
    residencia: 'Residência',
    apartamento: 'Apartamento',
    comercio: 'Comércio'
  }
};

function getValue(form, name, fallback = '') {
  const field = form.querySelector(`[name="${name}"]`);
  return field ? field.value : fallback;
}

function buildAdjustmentLabels(adjustments) {
  return {
    regionLabel: OPTION_LABELS.region[adjustments.region],
    urgencyLabel: OPTION_LABELS.urgency[adjustments.urgency],
    complexityLabel: OPTION_LABELS.complexity[adjustments.complexity],
    accessLabel: OPTION_LABELS.access[adjustments.access],
    propertyTypeLabel: OPTION_LABELS.propertyType[adjustments.propertyType]
  };
}

function renderResult(resultNode, disclaimerNode, result) {
  resultNode.hidden = false;

  if (result.isCalculated) {
    resultNode.innerHTML = `
      <strong>${result.priceLabel}</strong>
      <p>${result.summary}</p>
      <p>Estimativa inicial sujeita à confirmação final conforme medidas, local e condições da instalação.</p>
    `;
    disclaimerNode.textContent = 'Os reajustes operacionais consideram local, urgência, complexidade e acesso.';
    return;
  }

  resultNode.innerHTML = `
    <strong>Serviço com avaliação personalizada</strong>
    <p>${result.summary || 'Informe suas medidas e detalhes para receber uma avaliação.'}</p>
    <p>Esse tipo de serviço precisa de avaliação personalizada antes da confirmação do valor.</p>
  `;
  disclaimerNode.textContent = 'Envie as medidas e detalhes para avaliação personalizada pelo WhatsApp.';
}

function toggleGroup(group, visible) {
  if (!group) return;
  group.hidden = !visible;
}

function syncFieldVisibility(form) {
  const service = getValue(form, 'service', 'box-normal');
  const config = SERVICE_FIELDS[service] || {};

  toggleGroup(form.querySelector('[data-group="width2"]'), Boolean(config.needsWidth2));
  toggleGroup(form.querySelector('[data-group="thickness"]'), Boolean(config.needsThickness));
  toggleGroup(form.querySelector('[data-group="hardware"]'), Boolean(config.needsHardware));
  toggleGroup(form.querySelector('[data-group="color"]'), Boolean(config.needsColor));

  const submitButton = form.querySelector('button[type="submit"]');
  if (submitButton) {
    submitButton.textContent = config.calculated ? 'Calcular estimativa' : 'Enviar para avaliação';
  }
}

export function initializeApp(root = document) {
  const form = root.querySelector('#budget-form');
  const resultNode = root.querySelector('#budget-result');
  const whatsappLink = root.querySelector('#budget-whatsapp');
  const disclaimerNode = root.querySelector('#price-disclaimer');

  if (!form || !resultNode || !whatsappLink || !disclaimerNode) {
    return;
  }

  syncFieldVisibility(form);
  form.querySelector('[name="service"]')?.addEventListener('change', () => syncFieldVisibility(form));

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const service = getValue(form, 'service', 'box-normal');
    const adjustments = {
      region: getValue(form, 'region', DEFAULT_ADJUSTMENTS.region),
      urgency: getValue(form, 'urgency', DEFAULT_ADJUSTMENTS.urgency),
      complexity: getValue(form, 'complexity', DEFAULT_ADJUSTMENTS.complexity),
      access: getValue(form, 'access', DEFAULT_ADJUSTMENTS.access),
      propertyType: getValue(form, 'propertyType', DEFAULT_ADJUSTMENTS.propertyType)
    };

    const payload = {
      width: getValue(form, 'width'),
      height: getValue(form, 'height'),
      width2: getValue(form, 'width2'),
      color: getValue(form, 'color', 'incolor'),
      thickness: getValue(form, 'thickness', '8mm'),
      hardware: getValue(form, 'hardware', 'puxador'),
      adjustments
    };

    const result = SERVICE_FIELDS[service]?.calculated
      ? calculateServiceBudget(service, payload)
      : calculateServiceBudget(service, payload);

    renderResult(resultNode, disclaimerNode, result);

    const labels = buildAdjustmentLabels(adjustments);
    whatsappLink.href = createWhatsAppUrl({
      serviceLabel: LABELS[service] || 'Serviço',
      width: payload.width,
      height: payload.height,
      width2: payload.width2,
      color: payload.color,
      thickness: payload.thickness,
      adjustments: labels,
      result,
      customMessage: result.isCalculated ? 'Quero confirmar essa estimativa e agendar o atendimento.' : 'Quero receber uma avaliação personalizada com essas medidas.'
    });
  });
}
