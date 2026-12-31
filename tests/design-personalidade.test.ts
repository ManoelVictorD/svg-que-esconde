import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Regressão de personalidade (AUD-01): sala de monitoramento em papel
// pautado, fundo #f4efe6, violeta #4b2e83, coral #c73e3a, trilha de
// dias e relógio de 24 horas; nunca Armadaine, nunca a identidade do
// modelo (quadro de escala verde).
const css = readFileSync('src/index.css', 'utf8');

describe('personalidade: raio-x grafite e amarelo', () => {
  it('tokens grafite, amarelo, vermelho e relatorio presentes', () => {
    expect(css).toContain('--fundo: #17181c');
    expect(css).toContain('--amarelo: #f5c518');
    expect(css).toContain('--vermelho: #ff6b5e');
    expect(css).toContain('.relatorio');
    expect(css).toContain('.veredito-perigoso');
    expect(css).toContain('.kpis');
  });
  it('sem paleta Armadaine nem resíduo do modelo', () => {
    const baixo = css.toLowerCase();
    expect(baixo).not.toContain('#0a1628');
    expect(baixo).not.toContain('#00d4b8');
    expect(baixo).not.toContain('#ffb020');
    expect(baixo).not.toContain('#17452f');
    expect(baixo).not.toContain('#edf1ec');
    expect(baixo).not.toContain('#2f5d8a');
  });
});
