import { useMemo, useState } from 'react';
import {
  EXEMPLO_LIMPO, EXEMPLO_SUSPEITO, FRESCOR, analisarLote, formatarBytes,
  formatarNumero, gerarRelatorioTexto, type RelatorioSvg,
} from './lib/core';

declare global {
  interface Window {
    svgQueEsconde?: {
      carregarEstado: () => Promise<unknown>;
      salvarEstado: (estado: unknown) => Promise<boolean>;
      infoApp: () => Promise<{ version: string; platform: string }>;
    };
  }
}

export default function App() {
  const [relatorios, setRelatorios] = useState<RelatorioSvg[]>([]);
  const [mensagem, setMensagem] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [texto, setTexto] = useState('');
  const [nomeTexto, setNomeTexto] = useState('colado.svg');
  const resumo = useMemo(() => ({
    total: relatorios.length,
    perigosos: relatorios.filter((r) => r.veredito === 'perigoso').length,
    suspeitos: relatorios.filter((r) => r.veredito === 'suspeito').length,
    limpos: relatorios.filter((r) => r.veredito === 'limpo').length,
  }), [relatorios]);

  async function aoEscolherArquivos(lista: FileList | null) {
    if (!lista || lista.length === 0) return;
    setErro('');
    setCarregando(true);
    try {
      const arquivos = await Promise.all(Array.from(lista).slice(0, 200).map(async (arquivo) => ({
        nome: arquivo.name,
        conteudo: arquivo.size > 2_000_000 ? (await arquivo.slice(0, 2_000_000).text()) : await arquivo.text(),
        bytes: arquivo.size,
      })));
      setRelatorios(analisarLote(arquivos));
      setMensagem(`${arquivos.length} arquivo(s) varridos nesta máquina, sem executar nada.`);
    } catch {
      setErro('Não consegui ler um dos arquivos. Confira a permissão e tente de novo.');
    } finally {
      setCarregando(false);
    }
  }
  function analisarTexto() {
    if (!texto.trim()) { setErro('Cole o conteúdo do SVG ou carregue um exemplo.'); return; }
    setErro('');
    setRelatorios(analisarLote([{ nome: nomeTexto || 'colado.svg', conteudo: texto }]));
    setMensagem('Conteúdo colado varrido localmente.');
  }
  function carregarExemplo(tipo: 'limpo' | 'suspeito') {
    setErro('');
    setRelatorios(analisarLote([{
      nome: tipo === 'limpo' ? 'logo-exemplo-limpo.svg' : 'logo-exemplo-suspeito.svg',
      conteudo: tipo === 'limpo' ? EXEMPLO_LIMPO : EXEMPLO_SUSPEITO,
    }]));
    setMensagem('Exemplo sintético rotulado carregado.');
  }
  function exportar() {
    const blob = new Blob([gerarRelatorioTexto(relatorios)], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url; link.download = 'svg-que-esconde-relatorio.txt'; link.click();
    URL.revokeObjectURL(url);
    setMensagem('Relatório exportado em texto.');
  }
  return (
    <div className="app" aria-busy={carregando}>
      <a className="skip-link" href="#conteudo">Pular para o conteúdo</a>
      <header className="topo">
        <p className="kicker">Varredura local de ativos vetoriais</p>
        <h1>SVG <span className="destaque">Que Esconde</span></h1>
        <p className="subtitulo">
          Logo não pesa dezenas de MB. A campanha CryRaster escondeu instalador
          criptografado de 64 MB dentro de logo SVG de 86 MB em pacote npm.
          Aqui tamanho, entropia, conteúdo embutido, script e referência
          externa denunciam o arquivo antes de qualquer execução.
        </p>
        <p className="caso">Fonte do caso: {FRESCOR.fonte}. Coletado em 31/12/2026, válido até 31/03/2027.</p>
      </header>
      <main id="conteudo" tabIndex={-1}>
        <section className="painel" aria-labelledby="titulo-varrer">
          <h2 id="titulo-varrer">Varrer arquivos</h2>
          <div className="controles">
            <label className="botao-arquivo" htmlFor="arquivos">Escolher SVGs do projeto</label>
            <input id="arquivos" type="file" accept=".svg,image/svg+xml" multiple
              onChange={(e) => void aoEscolherArquivos(e.target.files)} />
            <button type="button" onClick={() => carregarExemplo('limpo')}>Exemplo limpo</button>
            <button type="button" onClick={() => carregarExemplo('suspeito')}>Exemplo suspeito</button>
          </div>
          <div className="campo">
            <label htmlFor="nome-texto">Nome do arquivo colado</label>
            <input id="nome-texto" value={nomeTexto} onChange={(e) => setNomeTexto(e.target.value)} />
          </div>
          <div className="campo">
            <label htmlFor="conteudo-svg">Ou cole o conteúdo do SVG</label>
            <textarea id="conteudo-svg" rows={6} value={texto}
              onChange={(e) => setTexto(e.target.value)}
              placeholder="<svg ...>...</svg>" />
          </div>
          <button type="button" className="primario" onClick={analisarTexto}>Varrer conteúdo colado</button>
          {carregando ? <p className="carregando" role="status">Carregando e varrendo os arquivos nesta máquina…</p> : null}
      {mensagem ? <p role="status" className="mensagem">{mensagem}</p> : null}
          {erro ? <p role="alert" className="erro">{erro}</p> : null}
        </section>
        <section className="painel" aria-labelledby="titulo-resultado">
          <h2 id="titulo-resultado">Resultado</h2>
          {relatorios.length === 0 ? (
            <p className="vazio">Nenhum arquivo varrido ainda. Escolha os SVGs do projeto ou carregue um exemplo sintético rotulado. Nada é executado nem enviado.</p>
          ) : (
            <>
              <div className="kpis">
                <div className="kpi"><span className="rotulo">Arquivos</span><div className="valor">{resumo.total}</div></div>
                <div className="kpi"><span className="rotulo">Perigosos</span><div className="valor perigo">{resumo.perigosos}</div></div>
                <div className="kpi"><span className="rotulo">Suspeitos</span><div className="valor alerta">{resumo.suspeitos}</div></div>
                <div className="kpi"><span className="rotulo">Limpos</span><div className="valor ok">{resumo.limpos}</div></div>
              </div>
              {relatorios.map((r) => (
                <article key={r.nome} className={`relatorio veredito-${r.veredito}`}>
                  <h3>{r.nome}: {r.veredito} ({r.pontos} pontos)</h3>
                  <p>{formatarBytes(r.bytes)} · {formatarNumero(r.elementos)} elementos · maior bloco base64 de {formatarNumero(r.maiorBlocoBase64)} caracteres · entropia máxima {r.entropiaMaxima.toFixed(2)}</p>
                  <ul>
                    {r.achados.map((a) => <li key={a.titulo}><strong>[{a.nivel}] {a.titulo}:</strong> {a.detalhe}</li>)}
                  </ul>
                </article>
              ))}
              <button type="button" onClick={exportar}>Exportar relatório</button>
            </>
          )}
        </section>
      </main>
      <footer className="rodape"><p>Varredura local, sem executar o arquivo. Veredito não substitui antivírus nem procedência do pacote.</p></footer>
    </div>
  );
}
