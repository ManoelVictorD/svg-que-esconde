# SLO

Demo web disponível e íntegra (workflow de uptime confere HTTP 200 e
título), console silencioso, zero requisição externa, build e testes
verdes no HEAD e parâmetros dentro da validade. Sem servidor próprio,
não há SLO de API.

## Alerta por taxa de queima

Objetivo de disponibilidade da demonstração: 99% das verificações
horárias no mês, orçamento de erro de 1%. Queima de 6 ou mais em
janela longa de 24 h com janela curta de 1 h é incidente; 3 ou mais
em 72 h com 6 h é correção priorizada; 1 ou mais em 30 dias com 72 h
revisa o orçamento. Cálculo executável em `scripts/taxa-de-queima.mjs` e regra completa
em `docs/RUNBOOK.md`.

## Consequência do estouro do orçamento (ESP-10, 2026-12-26)

O orçamento de 1% das verificações horárias da demonstração em 30
dias já estava declarado; a consequência passa a ser esta. Estourado
o orçamento, ou com parâmetro de triagem vencido em uso, param
cenário novo, relatório novo e mudança de limiar: só entra correção
urgente nomeada pelo mantenedor (ativo em desvio classificada
como normal, estado que não salva) e correção de segurança, até
sete dias seguidos de verificação verde e parâmetros dentro da
validade. Quem decide é o mantenedor, registrando aqui. Classificar
desvio grave como normal não consome orçamento: é incidente, porque
a auditoria deixa de enxergar justamente o abuso que procura.

## Quando chamar uma pessoa (ESP-20, 2026-12-28)

Só chama uma pessoa com urgência, ação possível e impacto visível
juntos. Neste produto, urgência é a trilha de arquivos sendo lida
como limpa quando há desvio de finalidade escondido no log; ação
possível é corrigir a regra de detecção, republicar ou avisar quem
audita para não confiar naquela leitura; impacto visível é o desvio
sumindo do relatório ou o aplicativo sem abrir. Falha de conferência
visual, de empacotamento ou de link vira issue da rotina, sem
chamado, porque não engana nenhuma auditoria em curso.

## Ensaio de recuperacao de desastre (DiRT, 2027-01-01)

Servico em producao: o aplicativo desktop publicado em Releases e
a pagina de apresentacao. Ensaio periodico planejado, a cada
rotacao de especialistas: simular Release defeituosa e canal de
atualizacao indisponivel, medindo a volta manual pela versao
anterior e a preservacao do estado local gravado com permissao
0600. Regras de engajamento escritas antes: emergencia real
prevalece sobre o ensaio, janela de menor demanda, parada imediata
se o ensaio ameacar o estado de quem usa. Comando e comunicacao
exercitados junto, registro com hora e HEAD. Esperado contra
observado: app abre, estado intacto, nenhuma requisicao com dado
do estado. Achado vira correcao com dono e prazo e novo ensaio
prova a correcao.
