import { describe, expect, it } from 'vitest';
import {
  calculateMarginMultiplier,
  calculateServiceBudget,
  calculateDisplayRange,
  DEFAULT_ADJUSTMENTS,
  ADJUSTMENT_TABLES
} from '../src/calculator.js';

function closeTo(value, expected) {
  expect(value).toBeCloseTo(expected, 2);
}

describe('calculator domain rules', () => {
  it('applies the correct margin multiplier by cost range', () => {
    expect(calculateMarginMultiplier(999.99)).toBe(2.3);
    expect(calculateMarginMultiplier(1000)).toBe(2.2);
    expect(calculateMarginMultiplier(5000)).toBe(2.2);
    expect(calculateMarginMultiplier(5000.01)).toBe(2.1);
    expect(calculateMarginMultiplier(10000)).toBe(2.1);
    expect(calculateMarginMultiplier(10000.01)).toBe(1.9);
  });

  it('calculates box normal using the provided formulas', () => {
    const result = calculateServiceBudget('box-normal', {
      width: 1.2,
      height: 1.9,
      color: 'incolor',
      adjustments: DEFAULT_ADJUSTMENTS
    });

    closeTo(result.area, 2.375);
    closeTo(result.baseCost, 740.625);
    closeTo(result.finalEstimate, 1703.4375);
    expect(result.priceLabel).toContain('R$');
  });

  it('uses a standardized 2x pricing factor for non-box calculated services', () => {
    const result = calculateServiceBudget('porta-abrir', {
      width: 0.8,
      height: 2.1,
      color: 'verde',
      thickness: '10mm',
      hardware: 'macaneta',
      adjustments: DEFAULT_ADJUSTMENTS
    });

    closeTo(result.baseCost, 830);
    closeTo(result.finalEstimate, 1660);
    expect(result.priceLabel).toContain('Valor estimado');
    expect(result.priceLabel).not.toContain('Faixa estimada');
  });

  it('uses higher multipliers for urgent and emergency jobs', () => {
    expect(ADJUSTMENT_TABLES.urgency.normal).toBe(1);
    expect(ADJUSTMENT_TABLES.urgency.urgente).toBe(1.08);
    expect(ADJUSTMENT_TABLES.urgency['emergencia-24h']).toBe(1.15);
  });

  it('calculates porta de correr 2 folhas with 2x non-box pricing and stronger emergency adjustments', () => {
    const result = calculateServiceBudget('porta-correr-2-folhas', {
      width: 1.8,
      height: 2.1,
      color: 'verde',
      thickness: '10mm',
      adjustments: {
        region: 'abc-paulista',
        urgency: 'emergencia-24h',
        complexity: 'complexa',
        access: 'andar-alto',
        propertyType: 'apartamento'
      }
    });

    closeTo(result.area, 4.074);
    closeTo(result.baseCost, 1927.05);
    closeTo(result.finalEstimate, 4894.71);
    expect(result.adjustmentFactor).toBeGreaterThan(1.25);
    expect(result.priceLabel).toContain('Valor estimado');
  });

  it('creates a configurable display range from the final estimate', () => {
    const range = calculateDisplayRange(2000);
    closeTo(range.min, 1940);
    closeTo(range.max, 2160);
  });
});
