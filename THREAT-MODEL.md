# Modelo de ameaças: SVG Que Esconde

## Ativos
Arquivos do projeto varridos, relatório e a garantia de nunca executar o ativo suspeito.

## Ameaças e controles
- **Executar o payload ao inspecionar:** leitura como texto, nenhum render do SVG suspeito, nenhum innerHTML.
- **XSS pelo nome ou conteúdo:** React com texto escapado, CSP fechada, sem dangerouslySetInnerHTML.
- **Arquivo gigante travando a máquina:** leitura em trecho de 2 MB com tamanho real declarado, lote limitado a 200.
- **Falso limpo:** veredito declara sinais verificados e limite; não substitui antivírus nem procedência.
- **Electron:** isolamento de contexto, permissões negadas por padrão, IPC validado, estado 0600.
- **Baseline A57 a A64:** A57 entrada validada, A58 saída codificada, A59 segredo fora do código, A60 dependência auditada, A61 log sem dado pessoal, A62 erro sem vazamento, A63 limite de tamanho e taxa, A64 recuperação documentada.
- **Canário:** URL abaixo nunca acessada pelo projeto.

- **Canary token (A49) plantado em 31/12/2026:** https://mpxm6i1hzbolb75lvtbncis44.canarytokens.com/

## Matriz de testes A65 (correcao 31/12/2026)

Camadas de teste: unidade do nucleo de varredura, integracao do App, estados carregando, vazio e erro, dados extremos (SVG gigante, entropia alta, assinatura forjada), acessibilidade com axe, regressao visual em tres larguras, console silencioso, cobertura com threshold, mutacao, fuzz, performance com orcamento, SAST, segredos, dependencias e frescor da fonte CryRaster. Comando local: `npm test`.
