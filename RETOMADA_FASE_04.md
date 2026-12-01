# Retomada da Fase 04 · Interactive Product Experience

## Fase 04B · 01/12/2026

A revisão partiu da Fase 04 aprovada no commit `76c2bd3`. O CLI oficial registrou 51% restantes na primeira leitura desta revisão. O corte da janela de cinco horas continua em 40% restantes.

- O Hero aproxima as inclinações das vistas frontal e em ângulo. A entrada da fotografia da tampa usa uma máscara progressiva de borda suave, com faixa de passagem de 12% da altura do palco. A comparação foi orientada pela captura 05 do ZIP da Fase 04B.
- Na passagem para o WebGL, máscaras complementares limitam a área onde duas representações aparecem juntas. A tampa se recompõe antes da troca final para a fotografia. A iluminação quente e fria usa o mesmo progresso, e o scrub mais curto preserva a rolagem reversível.
- O palco captura o ponteiro após detectar arrasto horizontal, inclusive sobre hotspots. O clique continua selecionando o detalhe. A interação pausa a rotação automática e o novo gesto assume o ângulo corrente, inclusive durante a restauração.
- Os controles da vitrine são rotação, zoom, **Restaurar vista** e **Rotação automática**. A vitrine exibe o verde militar. A articulação e a personalização de materiais continuam disponíveis no modelo e no Cinematic Studio.
- `gsap-scrolltrigger`, `gsap-timeline`, `choreograph`, `gestures` e `animation-performance` orientaram o scrub, a composição das transições e a captura de ponteiro. As animações usam as timelines e o agendamento que já existiam.

Build Webpack, TypeScript e lint passaram. No Chrome com Intel Iris Xe, passaram as transições de ida e volta, o giro após os três marcadores e os três botões de detalhe, os sliders, a restauração e a retomada da rotação automática. Com toque emulado, o arrasto sobre o hotspot girou o modelo em 82° e o gesto vertical rolou 148 px. Movimento reduzido e fallback fotográfico também passaram.

A captura do Hero em repouso tem o mesmo SHA-256 da versão aprovada. As capturas intermediárias mostram a sobreposição restrita à faixa de transição, que ainda pode ser percebida ao pausar na troca para a tampa. A prévia da porta 3001 respondeu com a vitrine revisada. No Cinematic Studio, foram verificados o preset frio, o ajuste de zoom pelo teclado, a exportação JSON e a restauração.

Os ajustes de movimento estão em `app/globals.css`, `app/cinematic.css`, `components/product-hero/product-hero.tsx`, `components/product-hero/use-hero-motion.ts`, `components/cinematic/cinematic-direction.ts`, `components/cinematic/cinematic-timeline.ts` e `components/cinematic/webgl/transit-studio.ts`. A vitrine foi ajustada em `app/product-explorer.css` e nos arquivos `product-explorer.tsx`, `inspection-motion.ts` e `exploration-state.ts` de `components/cinematic/webgl/`. O README descreve a interface pública atual.

Para retomar, teste os gestos e as máscaras no Safari e em telefone físico. As capturas e os resultados locais desta revisão estão em `screenshots/fase-04b/`. A prévia usa a porta 3001 e os comandos abaixo.

## Ponto de partida

A Fase 03B foi aprovada visualmente em 30/11/2026. Em 01/12/2026, o commit local `68f2879ea2d55a1afd7dbc1c02da6ed86f0dca81` estava limpo e coincidia com o GitHub. O backup local dessa versão está em `recovery/dazum-fase-03b-pre-04.zip`.

O trabalho continua em `feature/fase-03b-cinematic-experience`, com o repositório `DazumDigital/dazum-product-experience` como destino do versionamento. A sessão começou com 92% restantes na janela de cinco horas. Ao atingir o corte de 40% restantes, a margem é dedicada a verificações, documentação e sincronização. [Branch de desenvolvimento](https://github.com/DazumDigital/dazum-product-experience/tree/feature/fase-03b-cinematic-experience)

## Fluidez da sequência

- A aproximação da foto macro agora segue uma curva contínua. O enquadramento mantém a escala durante a saída da macro e o WebGL ganha opacidade progressivamente quando o modelo pode ser desenhado.
- A cinematografia usa uma timeline com marcadores para os capítulos e sobreposição de entradas e saídas. As variáveis de imagem são aplicadas no palco. A grade e o indicador térmico usam deslocamento por transformações.
- O ScrollTrigger usa 0,21 s de scrub em desktop e 0,18 s em retrato móvel. O ticker agenda o desenho quando a cena precisa de atualização. Câmera, enquadramento e ambientação térmica podem ser revertidos pela mesma timeline.
- A rolagem continua nativa. O ensaio anterior com Lenis está na [retomada da Fase 03B](RETOMADA_FASE_03B.md). Esta sessão comparou duas versões com rolagem nativa.

## Vitrine 360°

A seção `#exploracao-360` vem após a reconstrução e antes da ficha técnica. O link **Explorar em 3D** na reconstrução leva à seção. A vitrine reutiliza o modelo paramétrico, materiais, luzes e agendamento do estúdio. O seu estado de câmera é independente da timeline.

- O arrasto horizontal percorre um giro completo. O gesto vertical continua rolando a página. Os controles nativos de rotação e zoom também aceitam teclado.
- A vista elevada aproxima o olhar da tampa. A articulação Flip Top abre e fecha. **Restaurar vista** retorna ao ângulo, altura e zoom iniciais.
- Os hotspots acompanham a projeção 3D e também aparecem como botões de detalhes. Verde militar é o acabamento de referência. Grafite e areia são conceituais.
- A rotação automática começa quando a vitrine está visível e pronta. A interação pausa a rotação, que pode ser reativada pelo botão. O modo de movimento reduzido mantém o controle manual.
- O Three.js é iniciado quando o palco entra na área visível. O visor interrompe os desenhos quando sai da viewport ou quando a aba é ocultada. A versão fotográfica ocupa o palco durante a inicialização, na indisponibilidade de WebGL e na perda do contexto.

## Modelo e ambiente

O perfil rebaixado da tampa, o ressalto verde e a geometria da articulação foram refinados a partir das fotografias externas. A cor da tampa acompanha a seleção de acabamento. A vitrine usa um ângulo inicial ligeiramente elevado, luz de preenchimento e uma sombra com borda mais suave.

O mapa de reflexos usa 128 × 64 amostras de iluminação de estúdio e os mapas de sombra são atualizados em intervalos durante o movimento. O shader térmico reutiliza o lote de partículas para diferenciar vapor, cristais e gotas de condensação. O corte interno segue identificado como conceitual.

## Skills globais e referências

A instalação global em `C:/Users/Usuario/.agents/skills` contém as oito skills GreenSock `gsap-core`, `gsap-frameworks`, `gsap-performance`, `gsap-plugins`, `gsap-react`, `gsap-scrolltrigger`, `gsap-timeline` e `gsap-utils`. Entre as skills do Emil encontradas na mesma pasta estão `animate`, `animation-performance`, `animation-vocabulary`, `apple-design`, `choreograph`, `emil-design-eng`, `find-animation-opportunities`, `gestures`, `improve-animations`, `mobile-native`, `remove-animations` e `review-animations`.

| Seleção usada | Aplicação na Fase 04 |
| --- | --- |
| `gsap-scrolltrigger` e `gsap-timeline` | Scrub moderado, marcadores de capítulos, composição reversível e sobreposição |
| `gsap-react` e `gsap-performance` | Limpeza de timers, ticker e tweens. Atualizações fora do estado React a cada quadro |
| `choreograph` e `animation-performance` | Continuidade de escala, crossfade com passagem progressiva e animação por transformações |
| `gestures` e `mobile-native` | Captura de ponteiro, gesto horizontal com resposta direta, navegação vertical e alvos de toque |
| `vercel:react-best-practices` e `vercel:verification` | Revisão dos componentes, importação tardia do estúdio e teste local da jornada completa |

O Hero Scrub orientou a continuidade de escala. O caso Tabasco do Hilo Studio serviu de referência para a passagem entre capítulos. The Watch e Animorio orientaram a exposição dos componentes. The Magic Bottle e a página dos AirPods orientaram a composição da vitrine e a apresentação dos detalhes. O site do The Watch retornou apenas a tela de carregamento na consulta textual. [Hero Scrub](https://21st.dev/@jean.duthil13/components/hero-scrub) · [Tabasco](https://hilostudiolab.com/en/projects/tabasco) · [The Watch](https://thewatch.60fps.fr/) · [Animorio](https://animorio.com/en/animations/exploded-view-watch-on-scroll/) · [The Magic Bottle](https://magic.estudionk.com/) · [Apple](https://www.apple.com/br/airpods-pro/)

## Medições e verificações

Chrome 1440 × 900 no Windows, com o mesmo roteiro de rolagem e primeiro quadro contado a partir da entrada no capítulo. O p95 mede o intervalo entre quadros observado no navegador. As chamadas de desenho incluem o trabalho interno do renderer.

| Ensaio | p50 | p95 | Primeiro quadro 3D | Chamadas de desenho no scroll |
| --- | ---: | ---: | ---: | ---: |
| Fase 03B aprovada, linha de base desta sessão, Intel Iris Xe | 16,7 ms | 49,9 ms | 2,37 s | 1.974 |
| Fase 04 após mudanças de rolagem e vitrine, Intel Iris Xe | 16,7 ms | 50,0 ms | 2,14 s | 1.639 |
| Fase 04 após refinamento da tampa, luz e sombras, Intel Iris Xe | 16,7 ms | 33,4 ms | 1,94 s | 1.923 |
| Fase 04 final, Intel Iris Xe, três passagens | 16,7 ms | 33,5–50,0 ms | 1,54–2,82 s | 1.720–1.961 |
| Fase 04 final, SwiftShader, uma passagem | 990,1 ms | 1.450,1 ms | 10,60 s | 921 |

A mediana das três leituras finais na Intel Iris Xe foi de 49,8 ms no p95 e 1,56 s para o primeiro quadro. O histórico otimizado da Fase 03B registrou 33,4 ms e 1,76 s. A versão final mostrou menor volume de desenhos e menor tempo de início em duas passagens em relação à linha de base desta sessão. O p95 variou entre as passagens. A meta de 60 FPS sustentados segue pendente. O heap JS final na Intel variou de 9,7 a 10,3 MiB, com 8,4 MiB na linha de base. A medição de memória gráfica segue pendente.

- Build de produção com `npm run build -- --webpack`, TypeScript com `npm run typecheck` e lint com `npm run lint` passaram. Neste Windows, o build padrão com Turbopack falhou ao iniciar o processo auxiliar de CSS.
- No Chrome com Intel Iris Xe, foram verificados scroll lento, rápido e reverso, sobreposição de foto e 3D, desmontagem, interior, reconstrução, âncora da vitrine e extremos térmicos. A captura desktop do Hero da versão final e a da linha de base têm o mesmo SHA-256.
- A vitrine passou nos testes de mouse, teclado, giro, zoom, vista elevada, tampa, hotspots, acabamentos, restauração de vista e pausa e retomada da rotação automática. Fora da viewport, foram registradas zero chamadas de desenho durante a janela observada.
- Em 390 × 844 com toque emulado no Chrome e a GPU física do desktop, o arrasto horizontal girou 173° e o arrasto vertical rolou 147 px sem mudar o ângulo. Em 320 × 735, movimento reduzido manteve a vitrine manual sem rolagem horizontal.
- A perda de contexto WebGL recuperou a foto frontal. Com WebGL indisponível e a foto frontal bloqueada, a versão em perfil e os botões de detalhes continuaram operantes.
- O ensaio por software usou o SwiftShader em desktop. A renderização chegou aos capítulos esperados com baixa fluidez. A GPU móvel real continua pendente.
- Na prévia de desenvolvimento, o Cinematic Studio passou no preset frio, ajuste de zoom pelo teclado, exportação JSON e restauração da direção pela timeline. O build de produção foi verificado sem o painel.

As capturas e os JSON locais estão em `screenshots/fase-04/`. Compare `baseline-fase04-native.json` com `fase04-final-native.json`, `fase04-repeticao-a-native.json` e `fase04-repeticao-b-native.json`. `fase04-verificacao-native.json` contém os resultados de interação e de fallback.

## Arquivos versionados

- `app/cinematic.css`, `app/globals.css`, `app/page.tsx` e `app/product-explorer.css` integram o acabamento visual, a vitrine e a passagem entre as seções.
- `components/cinematic/cinematic-direction.ts`, `cinematic-experience.tsx` e `cinematic-timeline.ts` dirigem as fotografias, capítulos, link e WebGL cinematográfico.
- Em `components/cinematic/webgl/`, `exploration-state.ts`, `inspection-motion.ts`, `product-explorer.tsx` e `studio-timing.ts` sustentam a interação independente. `studio-environment.ts`, `transit-atmosphere.ts`, `transit-model.ts` e `transit-studio.ts` tratam de luz, partículas, geometria e desenho.
- `components/motion/page-motion.tsx` estabiliza as âncoras diretas durante a criação dos capítulos fixados. O README e este documento registram a operação do projeto.

As três fotos em `public/produto/` somam 43.134 bytes. A revisão do `.gitignore` confirmou as exclusões de dependências, builds, arquivos de ambiente e credenciais, ZIPs, fotos avulsas na raiz, logs e evidências em `screenshots/`. Os scripts de QA e o backup ficam em `recovery/` local. O `AGENTS.md` gerado pelo Next durante a prévia foi removido ao final do ensaio. A instalação reproduzível usa `package-lock.json`.

## Retomar

1. Acompanhe novamente a janela de cinco horas e as instruções de corte vigentes.
2. Valide a vitrine e as transições no Safari e em um telefone físico, com medição sustentada de frame time. Registre a GPU e a resolução junto das capturas.
3. Use a Intel Iris Xe como referência para investigar os quadros mais longos, inclusive a primeira compilação de shaders na passagem para o WebGL.
4. Para um salto na fidelidade interna, use CAD, GLB ou fotos técnicas validadas. Profundidade de campo, bloom e ambient occlusion dedicados ficam para uma avaliação com medição da GPU móvel.

No PowerShell, a prévia na porta 3001 usa os comandos abaixo. O build validado nesta máquina usa o mesmo compilador.

```powershell
Set-Location -LiteralPath 'C:\Cristiano\dazum-product -experience'
npm ci
npm run dev -- --webpack --hostname 127.0.0.1 --port 3001
```

Abra [a prévia local](http://localhost:3001/) ou [a vitrine 360°](http://localhost:3001/#exploracao-360).
