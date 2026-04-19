const RANGE_MULTIPLIERS = {
  min: 0.97,
  max: 1.08
};

const NON_BOX_PRICING_FACTOR = 2;

export const DEFAULT_ADJUSTMENTS = {
  region: 'sbc-centro',
  urgency: 'normal',
  complexity: 'simples',
  access: 'terreo',
  propertyType: 'residencia'
};

const ADJUSTMENT_TABLES = {
  region: {
    'sbc-centro': 1,
    'abc-paulista': 1.03,
    'grande-sp': 1.07
  },
  urgency: {
    normal: 1,
    urgente: 1.08,
    'emergencia-24h': 1.15
  },
  complexity: {
    simples: 1,
    media: 1.03,
    complexa: 1.04
  },
  access: {
    terreo: 1,
    elevador: 1.01,
    'andar-alto': 1.02
  },
  propertyType: {
    residencia: 1,
    apartamento: 1.01,
    comercio: 1.02
  }
};

const GLASS_PRICES = {
  box: {
    incolor: { underOrEqual190: 135, above190: 170 },
    verde: { underOrEqual190: 180, above190: 200 },
    fume: { underOrEqual190: 180, above190: 200 }
  },
  porta: {
    incolor: { '8mm': 170, '10mm': 210 },
    verde: { '8mm': 200, '10mm': 250 },
    fume: { '8mm': 200, '10mm': 250 }
  }
};

const LABELS = {
  'box-normal': 'Box normal',
  'box-canto': 'Box de canto',
  'porta-abrir': 'Porta de abrir',
  'porta-correr-1-folha': 'Porta de correr 1 folha',
  'porta-correr-2-folhas': 'Porta de correr 2 folhas',
  espelho: 'Espelho',
  divisoria: 'Divisória',
  sacada: 'Sacada',
  telhado: 'Cobertura e telhado',
  forro: 'Forro',
  manutencao: 'Manutenção em geral'
};

function roundCurrency(value) {
  return Number(value.toFixed(2));
}

function getGlassColorKey(color) {
  if (color === 'fumê') return 'fume';
  return color || 'incolor';
}

function getBoxGlassPrice(color, height) {
  const palette = GLASS_PRICES.box[getGlassColorKey(color)] || GLASS_PRICES.box.incolor;
  return height <= 1.9 ? palette.underOrEqual190 : palette.above190;
}

function getDoorGlassPrice(color, thickness) {
  const palette = GLASS_PRICES.porta[getGlassColorKey(color)] || GLASS_PRICES.porta.incolor;
  return palette[thickness || '8mm'];
}

function getBoxNormalKit(width) {
  if (width <= 1) return 110;
  if (width <= 1.2) return 130;
  if (width <= 1.33) return 150;
  if (width <= 1.5) return 160;
  if (width <= 1.8) return 190;
  if (width <= 2) return 220;
  return width * 110;
}

function getBoxCornerKit(width, width2) {
  const largerSide = Math.max(width, width2);
  if (width === 0.9 && width2 === 0.9) return 200;
  if (width === 1 && width2 === 1) return 220;
  if (width === 1.2 && width2 === 1.2) return 250;
  return largerSide * 208.33;
}

function getTubeCost(meters) {
  if (meters <= 3) return 200;
  if (meters <= 6) return 400;
  return meters * 66.67;
}

function getAdjustmentFactor(adjustments = DEFAULT_ADJUSTMENTS) {
  return roundCurrency(
    (ADJUSTMENT_TABLES.region[adjustments.region] || 1) *
      (ADJUSTMENT_TABLES.urgency[adjustments.urgency] || 1) *
      (ADJUSTMENT_TABLES.complexity[adjustments.complexity] || 1) *
      (ADJUSTMENT_TABLES.access[adjustments.access] || 1) *
      (ADJUSTMENT_TABLES.propertyType[adjustments.propertyType] || 1)
  );
}

function createSummary({ service, dimensions, color, thickness, extraLabel }) {
  const parts = [LABELS[service] || 'Serviço'];
  if (dimensions) parts.push(dimensions);
  if (color) parts.push(`Cor ${color}`);
  if (thickness) parts.push(`Vidro ${thickness}`);
  if (extraLabel) parts.push(extraLabel);
  return parts.join(' • ');
}

function formatCurrency(value) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value);
}

export function calculateMarginMultiplier(baseCost) {
  if (baseCost < 1000) return 2.3;
  if (baseCost <= 5000) return 2.2;
  if (baseCost <= 10000) return 2.1;
  return 1.9;
}

export function calculateDisplayRange(finalEstimate) {
  return {
    min: roundCurrency(finalEstimate * RANGE_MULTIPLIERS.min),
    max: roundCurrency(finalEstimate * RANGE_MULTIPLIERS.max)
  };
}

function buildCalculatedBudget(service, area, baseCost, finalEstimate, adjustmentFactor, summary, pricingMode = 'range') {
  const displayRange = pricingMode === 'range' ? calculateDisplayRange(finalEstimate) : null;
  const priceLabel = pricingMode === 'range'
    ? `Faixa estimada: ${formatCurrency(displayRange.min)} até ${formatCurrency(displayRange.max)}`
    : `Valor estimado: ${formatCurrency(finalEstimate)}`;

  return {
    service,
    summary,
    area: roundCurrency(area),
    baseCost: roundCurrency(baseCost),
    finalEstimate: roundCurrency(finalEstimate),
    adjustmentFactor,
    displayRange,
    priceLabel,
    pricingMode,
    isCalculated: true
  };
}

export function calculateServiceBudget(service, data) {
  const width = Number(data.width || 0);
  const height = Number(data.height || 0);
  const width2 = Number(data.width2 || 0);
  const color = data.color || 'incolor';
  const thickness = data.thickness || '8mm';
  const adjustments = data.adjustments || DEFAULT_ADJUSTMENTS;
  const adjustmentFactor = getAdjustmentFactor(adjustments);

  switch (service) {
    case 'box-normal': {
      const area = (width + 0.05) * height;
      const baseCost = area * getBoxGlassPrice(color, height) + getBoxNormalKit(width) + 20 + 70 + 200;
      const finalEstimate = baseCost * calculateMarginMultiplier(baseCost) * adjustmentFactor;
      return buildCalculatedBudget(
        service,
        area,
        baseCost,
        finalEstimate,
        adjustmentFactor,
        createSummary({ service, dimensions: `${width.toFixed(2)}m x ${height.toFixed(2)}m`, color }),
        'range'
      );
    }
    case 'box-canto': {
      const area = (width + width2 + 0.1) * height;
      const baseCost = area * getBoxGlassPrice(color, height) + getBoxCornerKit(width, width2) + 20 + 70 + 300;
      const finalEstimate = baseCost * calculateMarginMultiplier(baseCost) * adjustmentFactor;
      return buildCalculatedBudget(
        service,
        area,
        baseCost,
        finalEstimate,
        adjustmentFactor,
        createSummary({ service, dimensions: `${width.toFixed(2)}m x ${width2.toFixed(2)}m x ${height.toFixed(2)}m`, color }),
        'range'
      );
    }
    case 'porta-abrir': {
      const hardware = data.hardware === 'macaneta' ? 150 : 70;
      const area = width * height;
      const baseCost = area * getDoorGlassPrice(color, thickness) + 150 + hardware + 40 + 70;
      const finalEstimate = baseCost * NON_BOX_PRICING_FACTOR * adjustmentFactor;
      return buildCalculatedBudget(
        service,
        area,
        baseCost,
        finalEstimate,
        adjustmentFactor,
        createSummary({ service, dimensions: `${width.toFixed(2)}m x ${height.toFixed(2)}m`, color, thickness }),
        'final'
      );
    }
    case 'porta-correr-1-folha': {
      const area = (width + 0.05) * height;
      const baseCost = area * getDoorGlassPrice(color, thickness) + 300 + getTubeCost(width) + 100 + 40 + 70 + 70;
      const finalEstimate = baseCost * NON_BOX_PRICING_FACTOR * adjustmentFactor;
      return buildCalculatedBudget(
        service,
        area,
        baseCost,
        finalEstimate,
        adjustmentFactor,
        createSummary({ service, dimensions: `${width.toFixed(2)}m x ${height.toFixed(2)}m`, color, thickness }),
        'final'
      );
    }
    case 'porta-correr-2-folhas': {
      const area = (width + 0.14) * height;
      const borracha = ((2 * width) + height) * 1.5;
      const baseCost = area * getDoorGlassPrice(color, thickness) + 300 + getTubeCost(width) + 100 + 50 + borracha + 40 + 140 + 70;
      const finalEstimate = baseCost * NON_BOX_PRICING_FACTOR * adjustmentFactor;
      return buildCalculatedBudget(
        service,
        area,
        baseCost,
        finalEstimate,
        adjustmentFactor,
        createSummary({ service, dimensions: `${width.toFixed(2)}m x ${height.toFixed(2)}m`, color, thickness }),
        'final'
      );
    }
    default:
      return {
        service,
        summary: createSummary({ service, dimensions: width && height ? `${width.toFixed(2)}m x ${height.toFixed(2)}m` : '' }),
        isCalculated: false,
        priceLabel: 'Orçamento sob avaliação personalizada',
        adjustmentFactor,
        displayRange: null,
        finalEstimate: null,
        baseCost: null,
        area: null
      };
  }
}

export { formatCurrency, LABELS, ADJUSTMENT_TABLES };
