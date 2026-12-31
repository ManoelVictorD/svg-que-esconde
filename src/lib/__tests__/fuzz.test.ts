import { describe, expect, it } from 'vitest';
import { analisarSvg, entropiaShannon } from '../core';

describe('fuzz do scanner', () => {
  it('entrada qualquer nunca lanca e veredito e fechado', () => {
    let seed = 20261231;
    const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
    const pedacos = ['<svg>', '<script>', 'A'.repeat(500), 'href="https://x.invalid"', 'lixo', '<circle/>', ''];
    for (let i = 0; i < 2000; i += 1) {
      const conteudo = Array.from({ length: 5 }, () => pedacos[Math.floor(rnd() * pedacos.length)]).join('');
      const r = analisarSvg('fuzz.svg', conteudo, Math.floor(rnd() * 20_000_000));
      expect(['limpo', 'suspeito', 'perigoso']).toContain(r.veredito);
      expect(r.pontos).toBeGreaterThanOrEqual(0);
      expect(entropiaShannon(conteudo)).toBeGreaterThanOrEqual(0);
    }
  });
});
