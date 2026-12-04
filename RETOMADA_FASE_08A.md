# Fase 08A · Retomada de 04/12/2026

A primeira consulta do dia registrou **32% na janela de cinco horas** e **69% no limite semanal**. Ambos estavam abaixo das reservas mínimas então vigentes de 40% e 70%. Os cortes preventivos daquela sessão eram de 50% e 80%. O trabalho ficou na conferência essencial e no restabelecimento das prévias. Na consulta de encerramento, a janela de cinco horas voltou a **98%** e o limite semanal estava em **68%**, ainda abaixo da reserva daquela sessão.

## Retomada autorizada em 04/12/2026

O usuário autorizou a execução imediata da 08A. A nova consulta registrou **97% na janela de cinco horas** e **68% no limite semanal**.

| Janela | Reserva mínima | Interrupção preventiva |
| --- | ---: | ---: |
| Cinco horas | 40% | 50% |
| Semanal | 50% | 55% |

Ao atingir um corte preventivo, concluir o bloco em andamento, validar e documentar a retomada dentro das reservas mínimas. Os commits desta etapa são locais. A validação usa as prévias 3001 e 3002.

## Estado conferido

- `git fetch origin` e `git fsck --no-dangling` passaram. A branch `feature/v2-exploded-product-experience` está no commit publicado `4a615e5330ba380a157a389d63575adc2dfe4537`, com divergência 0/0 após o fetch.
- A cópia local já continha alterações em `.gitignore` e `RETOMADA_FASE_08.md`, além de três WebP de referência e `AGENTS.md` não rastreados. O registro de encerramento da Fase 08 segue disponível. [Retomada da Fase 08](RETOMADA_FASE_08.md)
- A consulta anônima à produção retornou HTTP 200. A inspeção autenticada pela CLI não concluiu nesta sessão. A última associação do domínio confirmada no encerramento foi a V2, deployment `dpl_ZvGMKsQQXj4UGuzQ444fDaeD3iSy`. O rollback registrado é `dpl_GqsqPVa4EFfkWrLEcXuqjTtvWXC7`. [Produção](https://dazum-product-experience.vercel.app/)
- As duas prévias foram religadas e retornaram HTTP 200. A porta 3002 usa o build Webpack aprovado da Fase 08. [Desenvolvimento](http://localhost:3001/) · [Build local](http://localhost:3002/)

## Diagnóstico inicial

O estúdio WebGL limita o DPR efetivo a 1,25 e o maior lado do buffer a 960 px em GPU ou 470 px em software, com antialiasing e ajuste adaptativo. Em telas densas, vale medir o tamanho CSS e o buffer real no mesmo quadro para identificar onde a perda de nitidez começa. O decalque Stanley é produzido a 192 × 112 px a partir da foto frontal, e a base tem um WebP separado. A nitidez da marca merece um ensaio isolado de material e filtragem antes de alterar o buffer ou a compressão das fotografias.

O acervo local inclui 19 quadros dos vídeos `IMG_7772` a `IMG_7775`. Usar as vistas frontal e traseira para pintura, silhueta e logotipo, a vista inferior para a base e a sequência do Flip Top para tampa, articulação e vedação. O corte segue ilustrativo até haver referência técnica.

As referências históricas são 59,96 FPS na vitrine, 59,37 FPS no segundo scroll e p95 próximo de 16,8 ms. Na nova referência local, o segundo scroll teve 59,84 FPS, p95 de 16,9 ms e máximo de 33,0 ms em DPR 1.

## Bloco 1 · Nitidez do filme

O ensaio congelou a pose de **Identificação técnica** em 50,2% do segundo scroll, com a mesma iluminação, escala CSS, câmera e antialiasing. Foram comparadas quatro combinações em DPR 2, na ordem referência, buffer maior, textura fotográfica e ambos. As bordas diagonais e as letras ficaram mais definidas com o buffer maior. A textura fotográfica recuperou o contorno de detalhes do desenho e a forma do símbolo ® com o buffer original. [Desktop](screenshots/fase-08a/diagnostico/desktop-comparacao.png) · [Mobile emulado](screenshots/fase-08a/diagnostico/mobile-comparacao.png)

| Tela em DPR 2 | Tamanho CSS do canvas | Buffer aprovado | Buffer testado |
| --- | ---: | ---: | ---: |
| Desktop 1440 × 900 | 786 × 786 px | 960 × 960 px | 1240 × 1240 px |
| Mobile emulado 390 × 844 | 446 × 446 px | 557 × 557 px | 735 × 735 px |

O logotipo fotográfico usa o detalhe frontal de 700 × 1180 px extraído na Fase 07A. Uma máscara de contraste local separou a tinta do reflexo do corpo. O recorte de 512 × 300 px preserva a transparência em 23.424 bytes. O filme carrega esse WebP e reaproveita o recorte anterior de 192 × 112 px se o arquivo falhar. A vitrine segue usando o recorte fotográfico aprovado.

O limite de DPR do filme passou de 1,25 para 1,65 em GPU, com lado máximo de 1240 px e a qualidade adaptativa existente. A atualização do buffer usa uma única operação de tamanho e DPR. A vitrine mantém o limite de 1,25 e o teto de software continua em 470 px.

O primeiro percurso em DPR 2 registrou picos na referência e no novo build. Uma captura instrumentada localizou o maior intervalo na primeira passagem pelo capítulo interno. O perfil do navegador no Bloco 2 permitiu identificar as esperas pela GPU.

| Percurso após aquecimento em DPR 2 | Referência | Bloco 1 |
| --- | ---: | ---: |
| Desktop | 59,99 FPS / p95 17,0 ms | 59,99 FPS / p95 16,9 ms |
| Mobile emulado | 60,00 FPS / p95 16,9 ms | 60,00 FPS / p95 16,9 ms |

Webpack, TypeScript e lint passaram. Também passaram os sete capítulos em ida e volta, as variações responsivas, o movimento reduzido, os fallbacks fotográfico e SVG e a recuperação de contexto. O bloqueio intencional do WebP confirmou o carregamento do recorte anterior. [Build do bloco em desktop](screenshots/fase-08a/after-nitidez/desktop-final.png) · [Medição instrumentada](screenshots/fase-08a/diagnostico-frio/qa-nitidez.json)

Commit local do bloco de nitidez · `1e539be`.

## Bloco 2 · Materiais, componentes e movimento

- A pintura Verde Militar ganhou microvariação de rugosidade no canal verde da textura procedural existente. O canal de relevo e a cor de referência foram preservados. A base do filme recebeu chanfro e material fosco.
- As faces do corte seguem o perfil da parede externa e do aço interno até a curva inferior. O vão entre as paredes continua visível. Os perfis do corte são ilustrativos.
- A tampa ganhou profundidade na cavidade, com uma forma escura para o bocal visível nos quadros do `IMG_7775`. O estudo no Cinematic Studio comparou três alturas. A versão escolhida eleva a câmera durante a abertura da aba, preservando o pivô e a amplitude de 102°. [Estudo de enquadramento](screenshots/fase-08a/estudo-tampa/comparativo.png)
- No retorno, a tampa e o corpo se alinham lateralmente mais cedo, antes de concluir o encaixe. Os mostradores acompanham a projeção das peças em incrementos de um quarto de pixel CSS. Os pontos ganharam contorno para manter o contraste junto ao aço.
- O perfil da thread principal no primeiro corte mostrou esperas síncronas do Chrome pela GPU em consultas de programas gráficos. O filme prepara as variantes opaca e translúcida durante o tempo ocioso, quando o navegador oferece a extensão de compilação paralela. O estado dos materiais é restaurado ao fim da chamada de preparação. [Perfil anterior ao ajuste](screenshots/fase-08a/frio-timeline/qa-nitidez.json)

Na repetição do mesmo ensaio sem capturas durante a medição, com DPR 2, o pior intervalo da primeira passagem caiu de 950,2 para 50,0 ms e a média passou de 47,81 para 59,21 FPS. O p95 ficou em 16,9 ms no build revisado. O Chrome na Intel Iris Xe confirmou suporte a `KHR_parallel_shader_compile`. [Perfil após o ajuste](screenshots/fase-08a/frio-timeline-final/qa-nitidez.json)

## Validação final

Webpack, TypeScript e lint passaram. O Chrome conferiu o Hero, seu atalho para a desmontagem, os sete capítulos em ida e volta, a responsividade, os fallbacks fotográfico e SVG, movimento reduzido e a recuperação do WebGL. Na vitrine, passou a cobertura de mouse, teclado, zoom, quatro hotspots, rotação automática, pinça e retomada do arraste com um dedo em mobile emulado. Nas capturas frontal, inferior e do hotspot Base, nenhum pixel mudou acima da tolerância de 8 níveis RGB em relação à Fase 08. As imagens do Hero foram conferidas após a decodificação da foto de acabamento, incluindo saltos diretos e rolagem progressiva.

| Percurso de 6,4 s no Chrome e Intel Iris Xe | Fase 08 | Build final 08A |
| --- | ---: | ---: |
| Segundo scroll, DPR 1 | 59,84 FPS / p95 16,9 ms / máx. 33,0 ms | 59,99 FPS / p95 16,9 ms / máx. 17,0 ms |
| DPR 2 após aquecimento, desktop | 59,99 FPS / p95 17,0 ms | 59,99 FPS / p95 16,9 ms |
| DPR 2 após aquecimento, mobile emulado | 60,00 FPS / p95 16,9 ms | 59,99 FPS / p95 16,9 ms |

Capturas do build final. [Comparação dos componentes](screenshots/fase-08a/componentes-antes-depois.png) · [Corte interno](screenshots/fase-08a/final-film/desktop-interior.png) · [Flip Top](screenshots/fase-08a/final-film/desktop-funcionamento.png) · [Identificação no mobile emulado](screenshots/fase-08a/final-film/mobile-identificacao.png)

As duas prévias da 08A responderam com HTTP 200. O build Webpack validado está na porta 3002 e serviu o novo WebP com 23.424 bytes. [Desenvolvimento na porta 3001](http://localhost:3001/) · [Build de revisão na porta 3002](http://localhost:3002/)

Arquivos do Bloco 2.

- `app/cinematic.css` e `components/cinematic/webgl/exploded-callouts.ts` · pontos e linhas de indicação.
- `components/cinematic/cinematic-direction.ts` · alinhamento na reconstrução e câmera da abertura.
- `components/cinematic/webgl/transit-model.ts` · materiais e geometria do filme.
- `components/cinematic/webgl/transit-studio.ts` · preparação dos shaders do corte.

O último checkpoint antes de registrar a entrega indicou **60% na janela de cinco horas** e **62% no limite semanal**. A 08A aguarda aprovação visual para dar início à 08B.

## Ordem proposta para a 08A

| Ordem | Bloco | Impacto visual e de uso | Complexidade, risco e dependências |
| --- | --- | --- | --- |
| 1 | Nitidez e referência | Alto na leitura da marca e dos detalhes em tela densa | Baixa para medir e média para ajustar. Comparar DPR, buffer, textura e captura na mesma pose, com custo de GPU mensurado antes de ajustar o modo cinematográfico. |
| 2 | Materiais e corte | Alto na leitura do Verde Militar, do aço e das camadas | Médio. Usar o acervo real, começar pelo corte e pelo acabamento por componente e comparar no mesmo enquadramento. |
| 3 | Tampa, aro e callouts | Alto na identificação dos componentes, sobretudo no celular | Médio. Validar âncoras, contraste e sobreposição com os quadros reais e o percurso completo em ida e volta. |
| 4 | Câmera e continuidade | Médio a alto na transição entre fotografias, desmontagem e reconstrução | Médio a alto. Depende das capturas dos blocos anteriores e da regressão dos sete capítulos. |

Antes do primeiro ajuste, repetir as medições comparáveis de GPU e as capturas fixas. Em cada bloco, conferir o Hero, a rolagem nativa reversível, os fallbacks e a vitrine 360° aprovada com quatro hotspots, zoom, arraste, rotação automática e toque. Registrar build Webpack, TypeScript, lint e comparativos após as alterações pertinentes.

## Fases seguintes

- **08B · UX & Quality Assurance** após aprovação da 08A. Priorizar navegação, legibilidade, teclado, toque e movimento reduzido. Ampliar a regressão para Safari e smartphones físicos.
- **09 · Final Release** após as aprovações. Auditar assets e código, preparar tags e build limpo e revisar a branch configurada para produção automática, `feature/fase-03b-cinematic-experience`. Conferir o deployment de rollback e os critérios de validação antes de uma publicação autorizada.

O licenciamento dos materiais Stanley e a adequação comercial do plano Hobby seguem pendentes. [Registro comercial da Fase 06](RETOMADA_FASE_06.md)
