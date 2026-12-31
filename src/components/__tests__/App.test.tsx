import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../../App';

beforeEach(() => { window.localStorage.clear(); });
describe('App SVG Que Esconde', () => {
  it('mostra titulo, caso e estado vazio', () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('SVG');
    expect(screen.getAllByText(/CryRaster/).length).toBeGreaterThan(0);
    expect(screen.getByText(/Nenhum arquivo varrido ainda/)).toBeInTheDocument();
  });
  it('exemplo suspeito condena e limpo libera', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Exemplo suspeito' }));
    expect(screen.getAllByText(/perigoso/).length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole('button', { name: 'Exemplo limpo' }));
    expect(screen.getAllByText(/: limpo/).length).toBeGreaterThan(0);
  });
  it('conteudo colado vazio mostra erro sem quebrar', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Varrer conteúdo colado' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Cole o conteúdo');
  });
});

describe('App fluxo completo', () => {
  it('conteudo colado suspeito e exportacao', () => {
    const criarUrl = vi.fn(() => 'blob:teste');
    const revogarUrl = vi.fn();
    URL.createObjectURL = criarUrl;
    URL.revokeObjectURL = revogarUrl;
    render(<App />);
    fireEvent.change(screen.getByLabelText(/Ou cole o conteúdo/), {
      target: { value: '<svg><script>alert(1)</script></svg>' },
    });
    fireEvent.change(screen.getByLabelText(/Nome do arquivo colado/), { target: { value: '' } });
    fireEvent.click(screen.getByRole('button', { name: 'Varrer conteúdo colado' }));
    expect(screen.getByText(/Conteúdo colado varrido/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Exportar relatório' }));
    expect(criarUrl).toHaveBeenCalled();
    expect(screen.getByText(/Relatório exportado/)).toBeInTheDocument();
  });
  it('arquivos escolhidos sao varridos', async () => {
    render(<App />);
    const arquivo = { name: 'logo.svg', size: 28, text: async () => '<svg viewBox="0 0 1 1"></svg>', slice: () => ({ text: async () => '<svg viewBox="0 0 1 1"></svg>' }) };
    const entrada = document.getElementById('arquivos') as HTMLInputElement;
    fireEvent.change(entrada, { target: { files: [arquivo] } });
    expect(await screen.findByText(/1 arquivo\(s\) varridos/)).toBeInTheDocument();
  });
});

describe('App erro de leitura', () => {
  it('arquivo ilegivel mostra erro sem quebrar', async () => {
    render(<App />);
    const arquivo = { name: 'logo.svg', size: 10, text: async () => { throw new Error('sem permissao'); }, slice: () => ({ text: async () => { throw new Error('sem permissao'); } }) };
    const entrada = document.getElementById('arquivos') as HTMLInputElement;
    fireEvent.change(entrada, { target: { files: [arquivo] } });
    expect(await screen.findByRole('alert')).toHaveTextContent('Não consegui ler');
  });
});
