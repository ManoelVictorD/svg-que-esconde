import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
const css = readFileSync('src/index.css', 'utf8');
describe('alvos de toque e quebra responsiva', () => {
  it('botoes mantem alvo minimo de 44px', () => {
    expect(css).toContain('min-height: 3rem');
  });
  it('kpis quebram em telas estreitas sem rolagem escondida', () => {
    const bloco = css.slice(css.indexOf('@media (max-width: 44rem)'));
    expect(bloco).toContain('grid-template-columns: repeat(2, 1fr)');
  });
});
