# Runbook da varredura local de SVG

## Subida da vitrine e do desktop
Vitrine pelo Pages e aplicativo Electron empacotado na release. Antes de
publicar, `npm test` verde e exemplo suspeito apontado por tamanho anomalo,
entropia e conteudo embutido, sem renderizar nem executar o SVG analisado.
Arquivo real de terceiro nunca vira exemplo publico.

## Saude
Uptime da pagina e do security.txt. Saude da varredura e continuar lendo o
ativo como texto e bytes: SVG de 86 MB com instalador de 64 MB escondido,
padrao da campanha CryRaster, precisa reprovar mesmo com assinatura forjada
em nome conhecido.

## Diagnostico de veredito errado
Falso limpo: confira teto de leitura de 2 MB por arquivo, entropia calculada
sobre o trecho certo e assinatura de executavel procurada no conteudo
decodificado. Falso perigoso: SVG legitimo grande por path detalhado nao e
instalador; reproduza com exemplo sintetico e ajuste a regra com teste.

## Rollback
Rollback da vitrine reverte o commit e republica pelo Pages; rollback do
desktop retira a release defeituosa e republica a anterior com SBOM. Regra
de deteccao que parou de pegar o padrao CryRaster nao volta como versao
estavel sem aviso no CHANGELOG.

## Escalacao e contatos
Mantenedor: Manoel Victor Duarte. Ativo suspeito em pacote publicado escala
para o mantenedor do pacote e para o registro, com o relatorio exportado;
nunca execute o arquivo para confirmar na mao.
