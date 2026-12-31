import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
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
