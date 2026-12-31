# SVG Que Esconde

Desktop local que varre SVG e ativos do projeto por tamanho anômalo, conteúdo embutido, entropia, script, referência externa e assinatura de executável, **sem executar nada**, com relatório em pt-BR.

## A dor

A campanha CryRaster, de 18/12/2026, escondeu instalador Windows criptografado de 64 MB dentro de logo SVG de 86 MB em pacote npm, com assinatura forjada em nome da Microsoft (Phoenix Security, 21/12/2026). Logo não pesa dezenas de MB: o sinal estava no tamanho e no conteúdo embutido.

## O que faz

- Escolha vários SVGs ou cole o conteúdo: veredito limpo, suspeito ou perigoso com pontos e achados explicados.
- Sinais: tamanho absurdo para vetor, bloco base64 gigante e entropia, executável MZ ou ELF embutido, script, foreignObject, evento on*, referência externa, entidade XML e peso sem desenho.
- Exemplos sintéticos rotulados, relatório exportável, tudo local no Electron ou na página.
- Arquivo grande é lido em trecho para a varredura, com o tamanho real declarado no veredito.

Demo: https://manoelvictord.github.io/svg-que-esconde/

## Como rodar

```bash
npm ci --ignore-scripts
npm test
npm run build:web
```

- **Canary token (A49) plantado em 31/12/2026:** https://mpxm6i1hzbolb75lvtbncis44.canarytokens.com/

Licença MIT. Autor: Manoel Victor Duarte.
