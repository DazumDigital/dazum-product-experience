# Retomada da Fase 03B

## Encerramento de 30/11/2026

A Fase 03B foi aprovada visualmente em 30/11/2026. A sincronização com o GitHub foi confirmada no commit `b8083c463fbeb7f03c0ddcea944c3c9e84eeed56`, que registra a versão aprovada na branch `feature/fase-03b-cinematic-experience`. O encerramento desta sessão ficou restrito à documentação.

## Prioridades para 01/12/2026

1. **Refinar a fluidez da rolagem.** Suavizar as transições entre fotografias, movimentos de câmera e cenas tridimensionais, com atenção à continuidade do movimento e do enquadramento. Usar as capturas e medições da Fase 03B como base de comparação.
2. **Criar uma seção independente de exploração 360°.** Posicioná-la imediatamente após as animações cinematográficas em 3D e antes da ficha técnica. A seção deve oferecer giro livre por mouse e touchscreen, aproximação e afastamento da câmera, interação com a tampa Flip Top, hotspots e seleção de acabamentos. Reaproveitar o modelo, o renderizador e as interações 3D existentes. Dar à seção controle de câmera independente da timeline de rolagem e manter a continuidade visual da página.
3. **Manter as referências de qualidade.** Ferrari Hero Scrub, Tabasco, The Watch, Apple, The Magic Bottle e Animorio orientam a avaliação de fluidez, continuidade e apresentação do produto.

Retome na branch atual e consulte o limite da janela de cinco horas antes de implementar. Ao atingir **15% restantes**, encerre novas implementações e use a reserva para salvar o progresso, executar verificações essenciais, atualizar a retomada e sincronizar a branch.

## Recuperação e Git

O repositório oficial é `https://github.com/DazumDigital/dazum-product-experience.git`. A inspeção inicial não encontrou referências remotas nem um repositório Git local. O commit de segurança da Fase 03 é `fd3ac04413d974fe297fa73d2f651aa69be6af5b`. O trabalho segue em `feature/fase-03b-cinematic-experience`, criada a partir desse commit. O backup ZIP local está em `recovery/dazum-fase-03-pre-03b.zip` e fica fora do Git. As capturas e os relatórios brutos da rodada ficam em `screenshots/fase-03b/`, também localmente.

## Diagnóstico e decisão de rolagem

- A Fase 03 inicializava o ambiente WebGL durante a própria passagem de cena. A amostra desktop registrou seis segundos de tarefas longas concentradas perto da primeira renderização. A comparação com SVG também teve frame times altos, de modo que os dados não isolam a GPU como única causa de travamentos.
- A timeline atualizava as propriedades CSS e desenhava o WebGL no mesmo caminho de atualização. Também recalculava sombras e repetia desenho em ajustes visuais menores. A Fase 03B antecipa a importação, prepara o estúdio em uma janela ociosa, envia o último estado pendente ao ticker do GSAP e suspende o desenho com o palco fora da área ativa.
- As fotos podem permanecer no palco enquanto o próximo detalhe decodifica ou o primeiro quadro 3D fica pronto. A passagem usa câmera e silhueta próximas, matte fotográfico progressivo e parallax de fundo. As cenas mantêm a direção reversível. Os dois pins do projeto continuam independentes. A vista 3D é imperativa e a timeline altera propriedades sem renderizar a árvore React a cada quadro.
- O A/B introduziu Lenis 1.3 na mesma página por um piloto local. O `raf` do Lenis rodou no ticker GSAP, com sincronização via `ScrollTrigger.update` e scrub numérico desativado durante o piloto. Com SwiftShader, a janela curta registrou p95 de 810 ms no nativo e 1.040 ms no Lenis. O piloto teve menos chamadas de desenho na janela, 271 contra 393, mas não demonstrou benefício consistente na resposta. A versão entregue mantém rolagem nativa e um scrub de 0,25 s no desktop e 0,23 s no mobile. O Lenis não é dependência do projeto.

## Métricas disponíveis

Chrome 1440 × 900, ANGLE com SwiftShader. As amostras têm variabilidade do host e não indicam performance em GPU física. A recolha de frame time é do navegador e a contagem de draws inclui o trabalho interno do renderer.

| Medição | Fase 03 inicial | Fase 03B P0 |
| --- | ---: | ---: |
| Tempo observado até o primeiro quadro 3D | 8.851 ms | 3.487 ms |
| Draws ao chegar ao primeiro quadro | 201 | 64 |
| Draws durante a sequência de rolagem do ensaio | 1.520 | 908 |
| p95 observado de frame time | 1.180 ms | 1.150 ms |

Na amostra P0, o heap JS após o ensaio foi de 7,6 MiB. Essa leitura não mede memória de vídeo. A Fase 03B limita o DPR a 1,25 e o framebuffer a 960 px no lado maior, ou 470 px no perfil SwiftShader. A resolução reduz em etapas após desenhos custosos consecutivos e recupera com histerese. O mapa de sombras é atualizado sob demanda e a variante por software usa sombra de contato. A meta de 60 FPS em equipamento compatível ainda requer medições.

Na amostra final por software, o primeiro quadro 3D apareceu em 4.712 ms, com 66 draws iniciais e 8,8 MiB de heap JS.

Chrome 1440 × 900 com **Intel Iris Xe / Direct3D11**, no mesmo roteiro de rolagem. A Fase 03 foi reconstruída a partir do backup e ambas as versões usaram build local do Next.js.

| Medição | Fase 03 | Fase 03B final |
| --- | ---: | ---: |
| Tempo até o primeiro quadro 3D | 3.268 ms | 1.759 ms |
| Draws até o primeiro quadro | 163 | 94 |
| Draws na janela de rolagem | 3.242 | 1.895 |
| Frame time p50 | 16,7 ms | 16,7 ms |
| Frame time p95 | 49,9 ms | 33,4 ms |
| Intervalos acima de 34 ms | 15 | 6 |
| Heap JS ao fim do roteiro | 8,7 MiB | 8,5 MiB |

São duas amostras locais de scroll em desktop. Os resultados não sustentam uma afirmação de 60 FPS estáveis. A repetição em outros dispositivos físicos e a medição de memória gráfica continuam pendentes.

## Mudanças de código

- `cinematic-direction.ts`, `cinematic-timeline.ts`, `product-assembly.tsx` e `app/cinematic.css` controlam o preload, o matte de passagem, o scrub e as pernas reversíveis da narrativa.
- `webgl/transit-model.ts`, `webgl/transit-studio.ts` e `webgl/studio-environment.ts` reúnem o modelo paramétrico, materiais, câmera, iluminação e descarte de recursos. A cor verde, o tamanho do decalque original, a borda metálica e a inclinação da tampa foram refinados com as fotos. O palco interno continua conceitual.
- `webgl/studio-settings.ts`, `webgl/studio-panel.tsx` e `app/page.tsx` integram o Cinematic Studio. Em desenvolvimento, o painel contempla controles por eixo, campo de visão, alvo, órbita, iluminação, materiais, separação, articulação Flip Top e corte. Os seis presets, a restauração e a exportação JSON permitem reproduzir os enquadramentos.
- `webgl/transit-atmosphere.ts` adiciona vapor, pontos de gelo, condensação ilustrativa e sombra de contato com geometria leve. A gradação quente/fria segue a timeline. O SVG e as fotos continuam disponíveis como fallback. A renderização evita passes completos de pós-processamento para proteger o orçamento de GPU.
- `webgl/product-explorer.tsx` e `webgl/exploration-state.ts` oferecem giro 360°, abertura ilustrativa do Flip Top, hotspots projetados a partir do modelo e acabamentos. O visor fica disponível na reconstrução com 3D pronto. Ele devolve a câmera à timeline ao fechar ou sair do capítulo. Grafite e areia estão sinalizados como conceituais.

## Validação executada

- `npm run build`, `npm run typecheck` e `npm run lint` passaram. O painel ficou ausente no build de produção. Em desenvolvimento, foram exercitados o preset frio, o zoom por teclado, a restauração e o download do JSON.
- No Chrome com SwiftShader, passaram 1440 × 900, 820 × 1180 e 390 × 844. A matriz cobriu foto e WebGL sobrepostos na transição, desmontagem, corte, frio, reconstrução, reversão completa, ausência de overflow, entrada na ficha com teclado e toque emulado. Com WebGL desabilitado e a foto de detalhe bloqueada, o fallback e o movimento reduzido passaram.
- O visor passou pelos testes de arraste e teclado, abertura da tampa, acabamento areia, hotspot, fechamento e retorno ao scroll ao sair do capítulo.
- A sequência 3D desktop também foi exercitada na Intel Iris Xe. Na comparação da abertura estabilizada em 1440 × 900, nenhum pixel diferiu da captura da Fase 02 em mais de três níveis RGB por canal. O código do Hero, o player Canvas e as três fotos estão idênticos no Git ao commit de segurança.

## Referências consultadas

- O [Hero Scrub](https://21st.dev/@jean.duthil13/components/hero-scrub) forneceu a referência de pin e mídia sincronizada ao scroll. O [pacote da AURA One](https://github.com/Kerd3/aura-showcase/blob/main/src/main.js) mostra enquadramentos por etapa, DPR limitado e suspensão da cena fora do palco. Observei a página da [AURA One](https://aura-showcase-omega.vercel.app/) avançar com um Canvas ativo.
- Usei o [estudo do Tabasco](https://hilostudiolab.com/en/projects/tabasco) para entender o fluxo GSAP/Lenis e a separação de três momentos 3D. A página abriu no navegador, mas permaneceu no carregamento de mídia durante a observação. [The Watch](https://thewatch.60fps.fr/) também permaneceu no carregamento.
- Consultei a [demonstração Exploded Watch](https://animorio.com/en/animations/exploded-view-watch-on-scroll/) e seu código publicado para estudar a progressão entre peças, o palco fixo e a suspensão de animações. [The Magic Bottle](https://magic.estudionk.com/) e [AirPods Pro](https://www.apple.com/br/airpods-pro/) forneceram referências para palco contínuo, leitura editorial e revelação interna. O navegador inicializou o Canvas de Magic Bottle e o acesso direto a AirPods Pro e Exploded Watch excedeu o tempo de espera da rodada.

## Rodar e continuar

```powershell
Set-Location -LiteralPath 'C:\Cristiano\dazum-product -experience'
npm ci
npm run dev -- --port 3001
```

Abra `http://localhost:3001`. Para ajustar o 3D, use **Cinematic Studio**, role até a segunda sequência e escolha um preset ou ative os controles. Os valores exportados registram a configuração da câmera, das luzes, do produto e dos materiais.

Como pendências técnicas de apoio, use uma GPU física para registrar FPS, memória gráfica e responsividade. Reúna CAD ou GLB autorizado, vistas do mecanismo e uma referência técnica do corte para substituir a geometria interna ilustrativa. Use as medições para avaliar profundidade de campo, bloom de pós-processamento e ambient occlusion em tempo real.
