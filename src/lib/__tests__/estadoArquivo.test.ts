import { mkdtempSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { carregarEstadoArquivo, salvarEstadoArquivo } from '../estadoArquivo';
import { migrarEstado } from '../validate';

function caminhoTemp(): string {
  return join(mkdtempSync(join(tmpdir(), 'svg-estado-')), 'estado.json');
}

describe('estado em arquivo', () => {
  it('ausente devolve null e salvar/carregar faz round-trip', () => {
    const caminho = caminhoTemp();
    expect(carregarEstadoArquivo(caminho)).toBeNull();
    expect(salvarEstadoArquivo(caminho, { versao: 1, ultimoRelatorio: 'ok' })).toBe(true);
    expect(carregarEstadoArquivo(caminho)).toEqual({ versao: 1, ultimoRelatorio: 'ok' });
  });
  it('estado fora do schema nao toca no arquivo', () => {
    const caminho = caminhoTemp();
    expect(salvarEstadoArquivo(caminho, { versao: 2 })).toBe(false);
    expect(existsSync(caminho)).toBe(false);
    expect(salvarEstadoArquivo(caminho, null)).toBe(false);
  });
  it('ilegivel ganha quarentena e original fica intacto', () => {
    const caminho = caminhoTemp();
    writeFileSync(caminho, '{quebrado', 'utf-8');
    const resultado = carregarEstadoArquivo(caminho);
    expect(resultado).toMatchObject({ svgQueEscondeEstadoIlegivel: true });
    const backup = (resultado as { backup: string }).backup;
    expect(existsSync(backup)).toBe(true);
    expect(readFileSync(caminho, 'utf-8')).toBe('{quebrado');
    expect(salvarEstadoArquivo(caminho, { versao: 1 })).toBe(true);
    expect(carregarEstadoArquivo(caminho)).toEqual({ versao: 1 });
  });
  it('versao futura e ilegivel, migracao so aceita versao 1', () => {
    const caminho = caminhoTemp();
    writeFileSync(caminho, JSON.stringify({ versao: 99 }), 'utf-8');
    expect(carregarEstadoArquivo(caminho)).toMatchObject({ svgQueEscondeEstadoIlegivel: true });
    expect(migrarEstado({ versao: 1 })).toEqual({ versao: 1 });
    expect(migrarEstado('texto')).toBeNull();
    expect(migrarEstado({ versao: 1, extra: true })).toBeNull();
  });
});
