# Retomada da Fase 05 · Photorealism & Premium Finishing

## Base e controle de utilização

A sessão de 01/12/2026 partiu do commit `4029ff272e71839b3e71b71d8cfadc5f519d2921` da Fase 04B, confirmado no GitHub. O arquivo local `recovery/dazum-fase-04b-pre-05.zip` preserva esse ponto. As alterações seguem na branch `feature/fase-03b-cinematic-experience`. [Branch no GitHub](https://github.com/DazumDigital/dazum-product-experience/tree/feature/fase-03b-cinematic-experience)

A consulta inicial registrou 100% restantes na janela de cinco horas e 70% na semanal. Os cortes desta fase são 35% restantes em cinco horas ou 50% restantes na semana, o que ocorrer primeiro. A reserva é dedicada às verificações essenciais, à documentação e à sincronização.

## Vitrine 360°

Na Fase 04B, foco e alteração do slider de zoom chamavam a rotina que desliga a rotação. No ensaio de reprodução, o ângulo ficou em 27° enquanto o zoom mudou. O clique em **Tampa** atualizava o texto e a indicação visual, deixando a câmera na mesma posição.

- Giro automático e zoom controlam parâmetros independentes. A velocidade nominal do giro é 15°/s, ante 12°/s. A rotação manual assume o controle do ângulo imediatamente.
- Os enquadramentos da tampa, do anel e do corpo usam aproximações iniciais de 133%, 126% e 114%, além de ângulo, altura e ponto de interesse próprios. A indicação selecionada acompanha o componente.
- O arraste captura o ângulo e interrompe a transição da câmera. O clique seleciona o detalhe. **Restaurar vista** retorna à posição inicial. A vitrine mantém gesto horizontal, navegação vertical e controles de teclado.
- A interface pública mostra Verde Militar, os dois sliders, os hotspots, a restauração e a rotação automática. As opções internas de materiais e articulação permanecem no Cinematic Studio.

## Sequência, aço interno e acabamento

A entrada da fotografia da tampa parte de uma escala menor e mais próxima do eixo da vista anterior. As representações fotográfica e tridimensional são compostas em camadas isoladas, com bordas complementares. A correção mantém o ritmo da abertura e permite voltar pela mesma trajetória.

O trecho **Inside the Transit** encurva a trajetória da câmera para mostrar a abertura e o fundo do recipiente. O revestimento tem borda arredondada, fundo côncavo na transição com a parede, acabamento escovado e sombreamento de profundidade. A passagem quente/frio move a câmera e a luz que incide no aço, além de sincronizar vapor, cristais e condensação com a rolagem. O corte interno e os efeitos térmicos seguem identificados como ilustrativos.

O trabalho externo começou pelo estreitamento sutil do corpo, pelo ajuste da base e do anel metálico e pela adaptação do logotipo à curvatura. As vistas superiores orientaram o rebaixo de bebida e o contorno curvo da aba. A foto da face inferior da tampa orientou a vedação visível na desmontagem. O Verde Militar `#47543b` recebeu microtextura, rugosidade 0,55 e metalness 0,08, conferidos no Cinematic Studio. Materiais, geometria e luzes seguem no renderizador existente.

As skills `gsap-core`, `gsap-scrolltrigger` e `gsap-timeline` da GreenSock orientaram a divisão do controle das propriedades e a reversibilidade. `gestures`, `choreograph` e `animation-performance` do Emil orientaram a captura de ponteiro, o encaixe visual e a validação do custo de renderização.

## Materiais examinados

O pacote reúne nove fotos próprias, nove versões preparadas e 37 frames. A revisão usou as fotos originais como referência principal. Os quatro MOV de 4K foram decodificados localmente e examinados em sequências amostradas a cada meio segundo.

| Material | Referência aplicada |
| --- | --- |
| `IMG_7699` e `IMG_7703` | Vista superior da tampa, extensão da aba escura e rebaixo de bebida |
| `IMG_7698` e `IMG_7701` | Face inferior da tampa e base do corpo |
| `IMG_7702` e `IMG_7704` a `IMG_7707` | Perfil, anel, proporções e posição do logotipo |
| `IMG_7708.mov`, 2,70 s | Aproximação com mudança suave de perspectiva |
| `IMG_7709.mov`, 8,21 s | Órbita parcial e deslocamento do reflexo no corpo |
| `IMG_7710.mov`, 6,73 s | Elevação da câmera até a vista da tampa |
| `IMG_7711.mov`, 4,22 s | Base e reflexo ao inclinar o produto |

As fotos novas, os MOV, o ZIP, os contatos e os scripts de QA ficam locais. O site usa os WebP existentes e o modelo paramétrico. As referências novas serviram à modelagem sem aumentar o pacote de mídia da página.

## Capturas adicionais para a próxima calibração

1. **Interior vazio, tampa removida.** Uma foto perpendicular à abertura e outra a 30–45° em direção ao fundo, com luz branca difusa lateral, em fundo neutro. Incluir o anel interno e uma régua ao lado da abertura. Essas vistas permitem ajustar o lábio e a curvatura do fundo. Espessura de parede e isolamento exigem referência técnica autorizada.
2. **Mecanismo Flip Top.** Um vídeo macro de 5–8 s com câmera fixa a 30–45°, mostrando a sequência fechada, aberta e fechada. Incluir foto lateral da tampa removida e foto perpendicular da face inferior com a vedação visível. Iluminar com luz branca difusa. O registro define pivô, curso e folgas visíveis da aba.
3. **Giro completo e acabamento.** Gravar uma volta de 360° de 10–15 s com a garrafa na vertical, tampa fechada, câmera fixa à altura do meio do corpo e segunda passagem a aproximadamente 25° de elevação. Usar luz difusa neutra, exposição e balanço de branco fixos e cartão cinza num quadro inicial. O vídeo ajuda a calibrar conicidade, posição do logotipo e largura do reflexo do Verde Militar.

## Verificação e desempenho

Build Webpack, TypeScript e lint passaram. No Chrome com Intel Iris Xe, a matriz cobriu os três focos, arraste sobre hotspots e durante a aproximação, zoom com giro automático, alternância repetida de controles, restauração durante movimento, teclado e scroll progressivo e reverso. Também passaram o quente/frio, o interior, o toque emulado em 390 × 844, o movimento reduzido em 320 × 735, a perda de contexto WebGL e a alternativa em foto e SVG. O Cinematic Studio permitiu testar o preset frio, editar a abertura Flip Top, exportar JSON e restaurar os ajustes.

A captura de abertura mantém o mesmo SHA-256 da Fase 04B. Nos quadros parados entre a vista em ângulo e a tampa, a junção pode aparecer de forma discreta. A vitrine foi verificada com zero chamadas de desenho fora da área visível em uma janela observada de 450 ms.

Os ensaios abaixo usaram o mesmo roteiro em Chrome headless, 1440 × 900 e a GPU física Intel Iris Xe. O frame time é o intervalo entre quadros do navegador.

| Roteiro | Fase 04B | Fase 05 |
| --- | ---: | ---: |
| Cinema, p50 | 16,7 ms | 16,7 ms |
| Cinema, p95 | 33,5 ms | 49,7–49,9 ms |
| Cinema, maior intervalo | 183,3 ms | 233,3–233,4 ms |
| Cinema, FPS médios na amostra | 45,3 | 45,4–45,6 |
| Cinema, primeiro quadro 3D | 1,51 s | 1,57–2,59 s |
| Cinema, chamadas de desenho | 1.665 | 1.655–1.778 |
| Cinema, heap JavaScript | 9,8 MiB | 10,2–10,5 MiB |
| Vitrine, p95 no giro curto | 16,8 ms | 16,8 ms |
| Vitrine, giro em cerca de 2 s | 24° | 30° |

Unir a borda e a plataforma da tampa reduziu 130 chamadas de desenho no ensaio curto da vitrine, de 1.663 para 1.533. A composição aditiva do filme acontece durante a sobreposição. A preparação dos shaders do aço e das partículas ocorre quando o renderer está ativo, o navegador está ocioso e há suporte à compilação paralela. Os dois ensaios com preparação tiveram picos de aproximadamente 233 ms, ante 333–350 ms na versão intermediária. O p95 cinematográfico segue acima da linha de base. A meta de 60 FPS sustentados, a memória gráfica e Safari em aparelho físico ficam para medição posterior.

As capturas e as medições locais estão em `screenshots/fase-05/`. A linha de base do filme é `fase05-antes-native.json`. Os resultados da versão entregue estão em `fase05-preparacao-a-native.json`, `fase05-preparacao-b-native.json` e `final/fase05-verificacao-native.json`.

## Arquivos e continuidade

- `app/globals.css`, `app/cinematic.css`, `components/cinematic/cinematic-experience.tsx` e `components/cinematic/cinematic-timeline.ts` tratam do enquadramento e da composição nas passagens.
- Em `components/cinematic/webgl/`, `product-explorer.tsx`, `exploration-state.ts`, `inspection-motion.ts` e `transit-studio.ts` tratam do controle 360°. `transit-model.ts`, `studio-settings.ts` e `transit-atmosphere.ts` tratam da geometria, dos materiais e do térmico.
- `app/product-explorer.css` define o destaque do hotspot. O README aponta para esta retomada.

A modelagem paramétrica é suficiente para iterar no exterior visível. Após obter as capturas complementares, compare as projeções com os originais em ângulos fixos. Um modelo Blender exportado em GLB passa a ser útil quando a geometria do encaixe e a referência do interior estiverem confirmadas. Meça também em Safari e em aparelho físico antes de avaliar a meta de 60 FPS sustentados.

A prévia local usa a porta 3001.

```powershell
Set-Location -LiteralPath 'C:\Cristiano\dazum-product -experience'
npm ci
npm run dev -- --webpack --hostname 127.0.0.1 --port 3001
```

[Abrir a prévia](http://localhost:3001/) · [Abrir a vitrine 360°](http://localhost:3001/#exploracao-360)
