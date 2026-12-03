# Retomada da Fase 07 | Exploded Product Experience

## V1 e branch de trabalho

A branch `feature/v2-exploded-product-experience` foi criada localmente a partir do SHA publicado `a1a489e0a13a043051e68457f774199a9122d9b0`. O `git fetch` confirmou a branch de produção `feature/fase-03b-cinematic-experience` nesse SHA e divergência `0/0` antes da transição. `git fsck --no-dangling` e `git diff --check` passaram.

Em 03/12/2026, a V1 respondeu com HTTP 200 em acesso anônimo para a página, o favicon e os três WebP. Um Chrome headless com perfil limpo e sem cookies inicializou a vitrine WebGL e confirmou rotação pelo teclado e zoom de 135%. Safari, smartphones físicos e a aprovação final continuam pendentes. A futura tag `v1.0.0` foi conferida para o SHA publicado e permanece ausente localmente e no GitHub. O plano Hobby e os direitos comerciais dos materiais Stanley seguem registrados como pendências. [V1 no ar](https://dazum-product-experience.vercel.app/) · [Encerramento da Fase 06](RETOMADA_FASE_06.md)

As alterações prévias de documentação da V1, o ajuste local do `.gitignore`, os arquivos não rastreados e a configuração local foram preservados. A integração de produção continua intocada. A Fase 07 permanece local, sem envio ao GitHub ou deploy.

## Diagnóstico e decisões

Na V1, o segundo palco já usava uma instância Three.js, uma timeline com ScrollTrigger e um corte paramétrico. A subida da tampa, o avanço da câmera e a abertura do corte aconteciam em janelas próximas e o filme alternava fotografia e 3D. O modelo existente contém tampa, aba articulada, corpo, aro e as superfícies do corte. O fechamento da trajetória e a projeção de rótulos puderam ser adicionados nessa arquitetura.

O MCP e o ZIP da Animorio orientaram a progressão por peça, o enquadramento ao afastar os componentes e a projeção de âncoras 3D em rótulos de tela. Beebox complementou a separação entre montagem e corte. A implementação usa a geometria e a linguagem visual da Transit, com curvas próprias. A licença do ZIP foi conferida, e nenhum código, asset ou identidade visual das referências foi incorporado. As fotos reais da Fase 05 sustentam a silhueta externa e o pivô aproximado da aba. [Animorio](https://animorio.com/en/animations/espresso-machine-that-comes-apart-in-an-exploded-view-on-scroll/) · [Licença Animorio](https://animorio.com/en/license/) · [Beebox Studios](https://www.beeboxstudios.com/interactive-demo)

## Etapas implementadas

| Etapa | Resultado |
| --- | --- |
| 07.0 · Auditoria | Revisou a V1, a rig existente, a referência técnica, a licença e os materiais do produto. |
| 07.1 · Estrutura 3D | Grupos separados para tampa e corpo na cena cinematográfica, aba no pivô existente e revestimento interno dianteiro para a abertura. O aro permanece no corpo. |
| 07.2 · Timeline | Sete capítulos em rolagem nativa, com um progresso reversível para perspectiva, separação, corte e reconstrução. O aro e a boca da caneca continuam alinhados durante a remontagem. |
| 07.3 · Identificação | Tampa, aro e corpo recebem linhas ligadas ao modelo. Parede interna e isolamento recebem indicações no corte. O texto dos capítulos e a legenda continuam disponíveis no modo estático. |
| 07.4 · Funcionamento | A caneca volta à pose montada antes da abertura ilustrativa da aba Flip Top. A rolagem reversa fecha a aba e refaz a sequência. |
| 07.5 · Refinamento | A câmera recua e reposiciona o ponto de interesse para conter a tampa afastada. A luz e a sombra da cena foram ajustadas após as capturas. A perda de contexto ativa o fallback e a restauração recupera a pose, o desenho e os reflexos. |

A vitrine 360° mantém a ordem de desenho, a câmera de inspeção, o estado de entrada e os controles da 05B. A primeira experiência continua usando o Hero existente. O segundo estágio usa um canvas 3D com desenho sob demanda e reaproveita o mesmo renderizador do início ao fim. A apresentação com movimento reduzido conserva os sete capítulos, a fotografia e o SVG em fluxo normal.

## Arquivos da Fase 07

- `lib/transit-chapters.ts` define capítulos, textos e rótulos.
- `components/cinematic/cinematic-direction.ts`, `cinematic-timeline.ts` e `cinematic-experience.tsx` definem progressão, composição e estrutura da seção.
- `components/cinematic/webgl/transit-model.ts`, `transit-studio.ts` e `exploded-callouts.ts` definem poses, desenho, restauração e projeção das indicações.
- `app/cinematic.css` define enquadramento, transição do fallback, estilo dos rótulos e composição responsiva.
- `tsconfig.json` exclui as cópias históricas em `recovery/` do typecheck do projeto. Os arquivos de recuperação permanecem no disco.
- `README.md`, `RETOMADA_FASE_06.md` e `CHECKLIST_PRE_DEPLOY.md` registram a arquitetura atual e as verificações da V1. `DEPLOY_VERCEL_POWERSHELL.md` preserva a revisão local de encerramento da V1.

As skills GSAP ScrollTrigger e Timeline orientaram a linha do tempo e a reversão. Choreograph e Animation Performance orientaram a sobreposição das janelas de movimento e a frequência de desenho. Three.js Animation, Product Viewer, Performance e Testing orientaram a hierarquia, as âncoras, a renderização sob demanda e os testes em GPU.

## Validação

| Verificação | Resultado |
| --- | --- |
| Build local | Next.js 16.4.6 com Webpack, TypeScript e lint passaram em cópia isolada sem arquivos de ambiente. A versão de produção local está em [3002](http://localhost:3002/#experiencia-transit). |
| Capítulos e reversão | Os sete estados passaram no Chrome 1440×900. As três âncoras da identificação retornaram às mesmas posições ao reverter. Em 1.001 amostras das curvas, a pose foi determinística nos dois sentidos. A remontagem zerou lift, spread, corte e abertura antes da demonstração de 102° no modelo. |
| Enquadramento responsivo | 390×844 com DPR 2, 320×568 e 844×390 emulados sem overflow horizontal ou rótulos técnicos fora da tela nas posições testadas. |
| Hero da V1 | As capturas do Hero publicado e do build local coincidiram nos pontos 51% e 75,5% da primeira rolagem no Chrome a 1440×900. |
| Movimentos e acessibilidade | Com movimento reduzido, os sete capítulos ficaram disponíveis sem pin e sem inicializar o WebGL do filme. O fallback trocou para a foto em ângulo com WebGL e foto frontal indisponíveis e exibiu o SVG no corte. |
| Perda e recuperação WebGL | A perda forçada mostrou o fallback. A restauração voltou à mesma pose e às mesmas âncoras. No quadro comparado, 0% dos pixels ultrapassaram a diferença de 8 níveis por canal após a recuperação. |
| Regressão da vitrine 360° | Mouse voltou a girar o modelo após cada hotspot. O zoom por teclado atingiu 135% e Restaurar vista voltou a 100%. |
| Desempenho | Scroll controlado de ida e volta por 6,40 s no Chrome headless, Intel Iris Xe física, 1440×900 DPR 1. 59,99 FPS medidos por `requestAnimationFrame`, p95 de 16,9 ms, máximo de 17,5 ms e zero intervalos acima de 34 ms. |

Os resultados descrevem o navegador e a GPU testados. As capturas de desktop e mobile, as imagens antes e depois da perda de contexto e o JSON do ensaio ficam em `screenshots/fase-07/final/`. O roteiro local é `recovery/qa-fase07.cjs`. Capturas e roteiro ficam fora dos commits.

## Limitações e retomada

O corte de aço e vácuo é conceitual, fora de escala. A aba representa o gesto de abertura conforme as referências visuais. O ângulo e a geometria oculta carecem de validação técnica. A experiência continua sem CAD ou GLB de fabricação.

Abra a [Fase 07 local](http://localhost:3001/#experiencia-transit) e percorra em ambos os sentidos os capítulos Identificação, Estrutura interna e Funcionamento. A próxima verificação é confirmar enquadramento, legibilidade e gesto natural da aba em Safari e smartphones físicos. As fases 07A, 07B e 08 ficaram fora desta sessão.

O uso iniciou em 99% na janela de cinco horas e 100% na semanal. Os limites preventivos foram 55% e 75%, com reservas mínimas de 50% e 70%.

## Fase 07.1 | Refinamento visual

Base de comparação `adef768b9453568a65e421d6a009730114ae239a`. A sessão começou em 64% na janela de cinco horas e 94% na semanal. As folhas de contato das nove fotos próprias e dos frames dos quatro vídeos orientaram a tampa e a base. A releitura do ZIP e do MCP Animorio orientou a distribuição da luz e a mudança de perspectiva. A vedação e o aro permanecem presos aos conjuntos correspondentes. O corte continua ilustrativo, sem medidas internas verificadas.

- `cinematic-direction.ts` e `transit-model.ts` acrescentam uma rotação e um avanço da tampa na vista explodida, com relevo inferior observado nas fotos. A sequência alinha e recompõe a montagem pelo mesmo progresso da rolagem.
- `transit-model.ts` e `transit-studio.ts` ajustam pintura, plástico, aço, relevo da base e iluminação da cena cinematográfica. O filete da parede interna fica prateado e a parede externa conserva acabamento distinto. As variantes da vitrine não usam esses ajustes.
- `exploded-callouts.ts` e `app/cinematic.css` desenham e recolhem as linhas junto com a entrada e a saída dos rótulos.

Webpack, TypeScript e lint passaram. A regressão no Chrome cobriu os sete estados, reversão com desvio máximo de 1,01 px nos rótulos, os três hotspots com arraste, zoom a 135%, restauração da vitrine e recuperação do contexto. Com WebGL bloqueado, a foto em ângulo e o SVG permaneceram disponíveis. Movimento reduzido e enquadramentos emulados de 390×844, 320×568 e 844×390 passaram.

Mesmo roteiro de scroll de 6,40 s, Chrome headless, GPU física Intel Iris Xe, 1440×900 DPR 1.

| Medida | `adef768` | Fase 07.1 |
| --- | ---: | ---: |
| FPS de `requestAnimationFrame` | 59,99 | 59,68 |
| p95 de quadro | 16,9 ms | 16,8 ms |
| Maior intervalo | 17,5 ms | 33,4 ms |
| Intervalos acima de 34 ms | 0 | 0 |

O comparativo dos sete capítulos fica em `screenshots/fase-07-1/comparativo-sete-capitulos.png`, com `adef768` à esquerda. O relatório automatizado está em `screenshots/fase-07-1/qa.json`. [Prévia 3001](http://localhost:3001/#experiencia-transit) · [Produção local 3002](http://localhost:3002/#experiencia-transit)

Para retomar, validar em Safari e smartphones físicos a leitura da face inferior e do corte. A inspeção ampliada da base e uma fonte de maior definição para o logotipo permanecem pendentes, assim como a comprovação das dimensões e do curso real da articulação. A V1 publicada permanece em `a1a489e`.
