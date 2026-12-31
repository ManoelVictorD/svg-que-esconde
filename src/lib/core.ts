// core.ts - varredura local de SVG sem executar nada.
// Dor de origem: campanha CryRaster de 18/12/2026 escondeu instalador
// Windows criptografado de 64 MB dentro de logo SVG de 86 MB em pacote
// npm, com assinatura forjada em nome da Microsoft (Phoenix Security,
// 21/12/2026). Logo nao pesa dezenas de MB: tamanho, entropia e
// conteudo embutido denunciam antes de qualquer execucao.
export interface Achado { nivel: "critico" | "alto" | "medio" | "info"; titulo: string; detalhe: string }
export interface RelatorioSvg {
  nome: string; bytes: number; veredito: "limpo" | "suspeito" | "perigoso";
  pontos: number; achados: Achado[]; maiorBlocoBase64: number; entropiaMaxima: number;
  elementos: number; temScript: boolean; referenciasExternas: number;
}
export const FRESCOR = { coletadoEm: "2026-12-31", validoAte: "2027-03-31",
  fonte: "Phoenix Security, 21/12/2026, sobre a campanha CryRaster de 18/12/2026" };
const LIMITE_LOGO = 512 * 1024;
export function entropiaShannon(texto: string): number {
  if (!texto) return 0;
  const contagem = new Map<string, number>();
  for (const ch of texto) contagem.set(ch, (contagem.get(ch) ?? 0) + 1);
  let entropia = 0;
  for (const n of contagem.values()) { const p = n / texto.length; entropia -= p * Math.log2(p); }
  return entropia;
}
export function blocosBase64(texto: string): string[] {
  return texto.match(/[A-Za-z0-9+/=]{200,}/g) ?? [];
}
function decodificarPrefixo(bloco: string): string {
  try {
    const binario = atob(bloco.slice(0, 64).replace(/[^A-Za-z0-9+/=]/g, ""));
    return binario.slice(0, 4);
  } catch { return ""; }
}
export function analisarSvg(nome: string, conteudo: string, bytesDeclarados?: number): RelatorioSvg {
  const texto = typeof conteudo === "string" ? conteudo : "";
  const bytes = bytesDeclarados ?? new TextEncoder().encode(texto).length;
  const achados: Achado[] = [];
  let pontos = 0;
  const adicionar = (nivel: Achado["nivel"], titulo: string, detalhe: string, peso: number) => {
    achados.push({ nivel, titulo, detalhe }); pontos += peso;
  };
  if (!/<svg[\s>]/i.test(texto.slice(0, 4096))) {
    adicionar("alto", "Nao parece SVG", "O comeco do arquivo nao traz a tag svg: extensao e conteudo divergem.", 30);
  }
  if (bytes > 10 * 1024 * 1024) adicionar("critico", "Tamanho absurdo para vetor", `${formatarBytes(bytes)}: o caso CryRaster escondia 64 MB em logo de 86 MB.`, 50);
  else if (bytes > LIMITE_LOGO) adicionar("alto", "Grande demais para logo", `${formatarBytes(bytes)} acima do teto de 512 KiB usado como referencia de logo.`, 25);
  else if (bytes > 128 * 1024) adicionar("medio", "Acima do comum", `${formatarBytes(bytes)}: confira se o vetor precisa mesmo desse peso.`, 8);
  const blocos = blocosBase64(texto);
  const maior = blocos.reduce((m, b) => Math.max(m, b.length), 0);
  const entropiaMaxima = blocos.reduce((m, b) => Math.max(m, entropiaShannon(b.slice(0, 8192))), 0);
  if (maior > 100_000) adicionar("critico", "Bloco base64 gigante embutido", `Maior bloco com ${formatarNumero(maior)} caracteres, entropia ${entropiaMaxima.toFixed(2)}: carga escondida, nao desenho.`, 45);
  else if (maior > 5_000) adicionar("alto", "Conteudo embutido relevante", `Maior bloco base64 com ${formatarNumero(maior)} caracteres e entropia ${entropiaMaxima.toFixed(2)}.`, 20);
  else if (maior > 0) adicionar("info", "Base64 pequeno", `Maior bloco com ${formatarNumero(maior)} caracteres, compativel com fonte ou imagem pequena.`, 2);
  for (const bloco of blocos.slice(0, 20)) {
    const prefixo = decodificarPrefixo(bloco);
    if (prefixo.startsWith("MZ")) { adicionar("critico", "Executavel Windows embutido", "Bloco base64 decodifica com assinatura MZ de executavel PE.", 60); break; }
    if (prefixo.startsWith("\x7fELF")) { adicionar("critico", "Executavel Linux embutido", "Bloco base64 decodifica com assinatura ELF.", 60); break; }
  }
  const temScript = /<script[\s>]/i.test(texto);
  if (temScript) adicionar("critico", "Script dentro do SVG", "SVG com script executa ao abrir no navegador: logo nao precisa disso.", 40);
  if (/<foreignObject[\s>]/i.test(texto)) adicionar("alto", "foreignObject presente", "HTML embutido dentro do vetor amplia a superficie de ataque.", 20);
  if (/\bon\w+\s*=/i.test(texto)) adicionar("alto", "Manipulador de evento embutido", "Atributo on* executa codigo ao interagir com a imagem.", 25);
  const referencias = texto.match(/(?:href|xlink:href|src)\s*=\s*"(https?:|\/\/|file:|data:(?!image\/png|image\/jpeg|image\/gif))[^"]*"/gi) ?? [];
  if (referencias.length) adicionar("alto", "Referencia externa ou dado nao imagem", `${referencias.length} referencia(s) para fora do arquivo ou dado embutido que nao e imagem comum.`, 20);
  if (/<!ENTITY|<!DOCTYPE[^>]*\[/i.test(texto)) adicionar("alto", "Entidade XML declarada", "DOCTYPE com entidade abre caminho para XXE em parsers fracos.", 25);
  if (/microsoft|assinatura|signature/i.test(texto) && bytes > LIMITE_LOGO) {
    adicionar("medio", "Mencao a assinatura em arquivo grande", "O caso CryRaster forjou assinatura em nome da Microsoft: confira a procedencia.", 10);
  }
  const elementos = (texto.match(/<[a-zA-Z][^>]*>/g) ?? []).length;
  if (bytes > LIMITE_LOGO && elementos < 50) {
    adicionar("alto", "Peso sem desenho", `So ${elementos} elementos para ${formatarBytes(bytes)}: o peso esta escondido, nao desenhado.`, 20);
  }
  if (!achados.length) achados.push({ nivel: "info", titulo: "Nada suspeito nos sinais verificados", detalhe: "Tamanho, embutidos, script, referencias e entidades dentro do esperado para vetor." });
  const veredito = pontos >= 50 ? "perigoso" : pontos >= 15 ? "suspeito" : "limpo";
  return { nome: nome.slice(0, 120), bytes, veredito, pontos, achados,
    maiorBlocoBase64: maior, entropiaMaxima, elementos, temScript, referenciasExternas: referencias.length };
}
export function analisarLote(arquivos: { nome: string; conteudo: string; bytes?: number }[]): RelatorioSvg[] {
  return arquivos.slice(0, 200).map((a) => analisarSvg(a.nome, a.conteudo, a.bytes))
    .sort((a, b) => b.pontos - a.pontos);
}
export function formatarBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1).replace(".", ",")} KiB`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace(".", ",")} MiB`;
}
export function formatarNumero(valor: number): string {
  return new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 }).format(valor);
}
export function gerarRelatorioTexto(relatorios: RelatorioSvg[]): string {
  const linhas = ["SVG QUE ESCONDE - relatorio de varredura local",
    `Fonte do caso: ${FRESCOR.fonte}. Coletado em ${FRESCOR.coletadoEm}.`, ""];
  for (const r of relatorios) {
    linhas.push(`${r.nome}: ${r.veredito.toUpperCase()} (${r.pontos} pontos, ${formatarBytes(r.bytes)})`);
    for (const a of r.achados) linhas.push(`- [${a.nivel}] ${a.titulo}: ${a.detalhe}`);
    linhas.push("");
  }
  linhas.push("Varredura local sem executar o arquivo. Veredito nao substitui antivirus nem procedencia do pacote.");
  return linhas.join("\n");
}
export const EXEMPLO_LIMPO = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><circle cx="5" cy="5" r="4" fill="#f5c518"/></svg>';
export const EXEMPLO_SUSPEITO = '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script><image href="https://exemplo.invalid/x.png"/></svg>';
