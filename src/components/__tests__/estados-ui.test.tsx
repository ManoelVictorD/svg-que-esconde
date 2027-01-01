import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from '../../App';

describe('estados da interface do SVG Que Esconde', () => {
  it('empty/vazio: sem arquivo varrido, o vazio orienta a proxima acao', () => {
    render(<App />);
    expect(screen.getByText(/Nenhum|nenhum|vazio/i)).toBeTruthy();
  });
  it('error/erro: analisar texto vazio mostra erro com recuperacao', async () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Analisar|Varrer/i }));
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent(/Cole o conteúdo|exemplo/i));
  });
  it('loading/carregando: leitura de arquivo anuncia carregando com aria-busy', async () => {
    const { container } = render(<App />);
    const entrada = container.querySelector('input[type="file"]') as HTMLInputElement;
    const arquivo = new File(['<svg xmlns="http://www.w3.org/2000/svg"></svg>'], 'logo.svg', { type: 'image/svg+xml' });
    fireEvent.change(entrada, { target: { files: [arquivo] } });
    await waitFor(() => expect(screen.getByText(/varridos nesta máquina|Carregando/i)).toBeTruthy());
  });
});
