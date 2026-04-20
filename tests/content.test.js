import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const htmlPath = resolve(process.cwd(), 'index.html');

describe('marketing content constraints', () => {
  it('prioritizes a fast budget request and whatsapp CTA near the top', () => {
    const html = readFileSync(htmlPath, 'utf8');

    expect(html).toContain('ORÇAMENTO • 01');
    expect(html).toContain('Informe as medidas do seu projeto.');
    expect(html).toContain('Enviar medidas no WhatsApp');
    expect(html).toContain('(11) 99480-2642');
    expect(html).toContain('@vidracaria_vigilato');
    expect(html.indexOf('ORÇAMENTO • 01')).toBeLessThan(html.indexOf('SERVIÇOS · 02'));
  });

  it('uses portfolio and trust sections after the hero budget section', () => {
    const html = readFileSync(htmlPath, 'utf8');

    expect(html).toContain('POR QUE A VIGILATO · 03');
    expect(html).toContain('REPUTAÇÃO · 04');
    expect(html).toContain('A EMPRESA · 05');
    expect(html).toContain('CONTATO · 06');
    expect(html).toContain('5,0');
    expect(html).toContain('18 avaliações');

    expect(html.indexOf('POR QUE A VIGILATO · 03')).toBeLessThan(html.indexOf('REPUTAÇÃO · 04'));
    expect(html.indexOf('REPUTAÇÃO · 04')).toBeLessThan(html.indexOf('A EMPRESA · 05'));
  });
});
