import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const htmlPath = resolve(process.cwd(), 'index.html');

describe('marketing content constraints', () => {
  it('includes the required local trust signals and CTA structure', () => {
    const html = readFileSync(htmlPath, 'utf8');

    expect(html).toContain('Vidraçaria 24h em São Bernardo do Campo');
    expect(html).toContain('5,0');
    expect(html).toContain('18 avaliações');
    expect(html).toContain('(11) 99480-2642');
    expect(html).toContain('@vidracaria_vigilato');
    expect(html).toContain('Simule seu orçamento');
    expect(html).toContain('Solicite seu orçamento');
  });
});
