import { describe, expect, it } from 'vitest';
import { EXEMPLO_LIMPO, EXEMPLO_SUSPEITO, analisarLote, analisarSvg, blocosBase64, entropiaShannon, formatarBytes, gerarRelatorioTexto } from '../core';

describe('scanner SVG', () => {
  it('logo limpo passa', () => {
    const r = analisarSvg('logo.svg', EXEMPLO_LIMPO);
    expect(r.veredito).toBe('limpo'); expect(r.temScript).toBe(false);
  });
  it('script e referencia externa condenam', () => {
    const r = analisarSvg('logo.svg', EXEMPLO_SUSPEITO);
    expect(r.veredito).toBe('perigoso'); expect(r.temScript).toBe(true);
    expect(r.referenciasExternas).toBeGreaterThan(0);
  });
  it('tamanho CryRaster e bloco gigante sao criticos', () => {
    const carga = 'A'.repeat(200_000);
    const r = analisarSvg('logo.svg', `<svg>${carga}</svg>`, 86 * 1024 * 1024);
    expect(r.veredito).toBe('perigoso');
    expect(r.achados.some((a) => a.titulo.includes('Tamanho absurdo'))).toBe(true);
    expect(r.maiorBlocoBase64).toBeGreaterThan(100_000);
  });
  it('executavel MZ embutido e detectado sem executar', () => {
    const mz = btoa('MZ' + 'x'.repeat(300));
    const r = analisarSvg('logo.svg', `<svg><image href="data:image/png;base64,${mz}"/></svg>`);
    expect(r.achados.some((a) => a.titulo.includes('Executavel Windows'))).toBe(true);
  });
  it('entidade, foreignObject e evento', () => {
    const r = analisarSvg('x.svg', '<!DOCTYPE svg [<!ENTITY x "y">]><svg><foreignObject/><circle onclick="x()"/></svg>');
    expect(r.pontos).toBeGreaterThanOrEqual(50);
  });
  it('nao SVG, lote ordenado, entropia e relatorio', () => {
    expect(analisarSvg('x.svg', 'lixo').veredito).not.toBe('limpo');
    const lote = analisarLote([{ nome: 'a.svg', conteudo: EXEMPLO_LIMPO }, { nome: 'b.svg', conteudo: EXEMPLO_SUSPEITO }]);
    expect(lote[0].nome).toBe('b.svg');
    expect(entropiaShannon('aaaa')).toBe(0);
    expect(entropiaShannon('abcd')).toBe(2);
    expect(blocosBase64('sem bloco')).toEqual([]);
    expect(formatarBytes(86 * 1024 * 1024)).toContain('MiB');
    expect(gerarRelatorioTexto(lote)).toContain('SVG QUE ESCONDE');
  });
});

describe('scanner SVG bordas', () => {
  it('assinatura em arquivo grande e peso sem desenho', () => {
    const r = analisarSvg('logo.svg', '<svg><!-- Microsoft signature --></svg>', 600 * 1024);
    expect(r.achados.some((a) => a.titulo.includes('assinatura'))).toBe(true);
    expect(r.achados.some((a) => a.titulo.includes('Peso sem desenho'))).toBe(true);
  });
  it('base64 invalido nao quebra e ELF e detectado', () => {
    const elf = btoa('\x7fELF' + 'x'.repeat(300));
    const r = analisarSvg('logo.svg', `<svg>${'!'.repeat(250)}<image href="data:image/png;base64,${elf}"/></svg>`);
    expect(r.achados.some((a) => a.titulo.includes('Executavel Linux'))).toBe(true);
    expect(analisarSvg('x.svg', null as unknown as string).veredito).not.toBe('limpo');
  });
});
