import { beforeEach, describe, expect, it } from 'vitest';
import { JSDOM } from 'jsdom';
import { initializeApp } from '../src/app.js';

async function loadDom() {
  const html = `<!doctype html>
  <html lang="pt-BR">
    <body>
      <section>
        <form id="budget-form">
          <select name="service" id="service">
            <option value="box-normal">Box normal</option>
            <option value="porta-abrir">Porta de abrir</option>
            <option value="espelho">Espelho</option>
          </select>
          <input name="width" id="width" type="number" step="0.01" />
          <input name="height" id="height" type="number" step="0.01" />
          <select name="color" id="color">
            <option value="incolor">Incolor</option>
            <option value="verde">Verde</option>
          </select>
          <select name="thickness" id="thickness">
            <option value="8mm">8 mm</option>
            <option value="10mm">10 mm</option>
          </select>
          <select name="hardware" id="hardware">
            <option value="puxador">Puxador</option>
            <option value="macaneta">Maçaneta</option>
          </select>
          <select name="region" id="region">
            <option value="sbc-centro">São Bernardo</option>
            <option value="abc-paulista">ABC Paulista</option>
          </select>
          <select name="urgency" id="urgency">
            <option value="normal">Normal</option>
            <option value="urgente">Urgente</option>
          </select>
          <select name="complexity" id="complexity">
            <option value="simples">Simples</option>
            <option value="media">Média</option>
          </select>
          <select name="access" id="access">
            <option value="terreo">Térreo</option>
            <option value="andar-alto">Andar alto</option>
          </select>
          <select name="propertyType" id="propertyType">
            <option value="residencia">Residência</option>
            <option value="apartamento">Apartamento</option>
          </select>
          <button type="submit">Calcular</button>
        </form>
        <div id="budget-result" hidden></div>
        <a id="budget-whatsapp" href="#">WhatsApp</a>
        <div id="price-disclaimer"></div>
      </section>
    </body>
  </html>`;
  const dom = new JSDOM(html, { url: 'https://example.com' });
  global.window = dom.window;
  global.document = dom.window.document;
  return dom;
}

describe('budget form integration', () => {
  beforeEach(async () => {
    await loadDom();
    initializeApp();
  });

  it('calculates a priced service and prepares a whatsapp message with measurements', () => {
    document.querySelector('#service').value = 'box-normal';
    document.querySelector('#width').value = '1.2';
    document.querySelector('#height').value = '1.9';
    document.querySelector('#color').value = 'incolor';

    document.querySelector('#budget-form').dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));

    expect(document.querySelector('#budget-result').hidden).toBe(false);
    expect(document.querySelector('#budget-result').textContent).toContain('Faixa estimada');
    const href = document.querySelector('#budget-whatsapp').href;
    expect(href).toContain('wa.me');
    expect(decodeURIComponent(href)).toContain('Box normal');
    expect(decodeURIComponent(href)).toContain('1,20m');
    expect(decodeURIComponent(href)).toContain('1,90m');
  });

  it('shows only the final customer price for non-box calculated services', () => {
    document.querySelector('#service').value = 'porta-abrir';
    document.querySelector('#width').value = '0.8';
    document.querySelector('#height').value = '2.1';
    document.querySelector('#color').value = 'verde';
    document.querySelector('#thickness').value = '10mm';
    document.querySelector('#hardware').value = 'macaneta';

    document.querySelector('#budget-form').dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));

    const resultText = document.querySelector('#budget-result').textContent;
    expect(resultText).toContain('Valor estimado');
    expect(resultText).not.toContain('Faixa estimada');
    const message = decodeURIComponent(document.querySelector('#budget-whatsapp').href);
    expect(message).toContain('Porta de abrir');
    expect(message).toContain('Valor estimado');
    expect(message).not.toContain('Faixa estimada');
  });

  it('switches to manual evaluation mode for services without pricing rules', () => {
    document.querySelector('#service').value = 'espelho';
    document.querySelector('#width').value = '1.5';
    document.querySelector('#height').value = '1.0';

    document.querySelector('#budget-form').dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));

    expect(document.querySelector('#budget-result').textContent).toContain('avaliação personalizada');
    expect(decodeURIComponent(document.querySelector('#budget-whatsapp').href)).toContain('Espelho');
    expect(decodeURIComponent(document.querySelector('#budget-whatsapp').href)).not.toContain('Faixa estimada');
  });
});
