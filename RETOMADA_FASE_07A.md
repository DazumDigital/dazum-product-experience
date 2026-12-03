# Retomada da Fase 07A | Advanced Hero & Motion

## Base e reservas

A branch local `feature/v2-exploded-product-experience` partiu de `56ab0d9`, aprovado visualmente. Os sete capítulos e a vitrine 360° permanecem na mesma estrutura. A V1 publicada continua em `a1a489e`. A sessão iniciou com 52% na janela de cinco horas e 93% na semanal. Foram aplicadas reservas de 35% e 70%, com cortes preventivos de 38% e 75%.

## Inventário de mídia

Foram recebidos quatro MOV. Os quatro têm HEVC Main 10, 3840×2160, cerca de 60 fps e matriz de rotação de −90°, com exibição em retrato. O FFmpeg 7.1 preservou a orientação de exibição e extraiu 19 quadros. A base HDR HLG/BT.2020 passou por mapeamento tonal para SDR/sRGB. A conversão usa a camada HLG e deixa os arquivos originais e seus metadados intactos.

| Arquivo | Duração | Avaliação e uso |
| --- | ---: | --- |
| `IMG_7772.mov` | 11,01 s | Entre 1 e 7 s, a frente mostra o logotipo e a textura da pintura com definição maior que o recorte anterior. Os reflexos e o fundo variam com a órbita. O quadro de 2,5 s forneceu o detalhe de superfície do Hero. |
| `IMG_7773.mov` | 8,73 s | A órbita traseira mostra curvatura, acabamento contínuo e reflexo no aro. A iluminação de escritório tem reflexos fortes. Reservado para calibração do corpo e do metal. |
| `IMG_7774.mov` | 15,40 s | Em 0,5 e 2 s aparecem a borda preta, o rebaixo central e marcações reais. A mão e as variações de perspectiva pedem referência por quadro. Conservar para a inspeção inferior da 07B. |
| `IMG_7775.mov` | 14,85 s | A operação começa com o acionamento manual e apresenta a tampa aberta entre 8 e 13 s. A aba preta e o contorno verde sobem solidários. A vista de 12,7 s mostra a cavidade e o contorno com clareza. Quando comparada à geometria da 07.1, a referência evidencia a ausência do contorno verde móvel. |

Os materiais antigos continuam adequados à apresentação da silhueta, com fundo isolável. Os novos vídeos trazem detalhes externos mais informativos e reflexos reais, com fundo irregular e pessoas em alguns quadros. O Hero usa somente `public/produto/acabamento-07a.webp`, WebP 560×944 de 24.976 bytes. O recorte fica dentro da superfície pintada e evita o cenário original. O navegador solicita o detalhe após o início do scroll. As fotografias principais foram preservadas e os MOV ficaram fora do pacote público.

As folhas de contato ficam em `recovery/phase07a-frames/contato.jpg`. A referência das fotos e vídeos anteriores está na [retomada da Fase 05](RETOMADA_FASE_05.md). Os materiais e a marca Stanley continuam com a comprovação de uso comercial pendente. A restrição do plano Hobby segue registrada na [Fase 06](RETOMADA_FASE_06.md).

## Implementação

- `product-hero.tsx` carrega o recorte quando solicitado pela timeline e usa a orientação de rolagem e o link **Ver desmontagem** para entrada direta por teclado. A arte inicial continua disponível com movimento reduzido.
- `use-hero-motion.ts` organiza perspectiva, superfície e tampa em janelas reversíveis. A saída recupera a vista frontal antes da abertura da cena tridimensional.
- `app/globals.css` suaviza a composição, a inclinação da foto em perspectiva e a passagem para a luz escura. O fim do Hero desloca e redimensiona a vista frontal para aproximá-la do ponto de entrada do filme em desktop e mobile.
- `transit-model.ts` acrescenta ao pivô cinematográfico o contorno verde visível que acompanha a aba no vídeo. As dimensões continuam ilustrativas. A vitrine usa o modelo anterior à alteração.

GSAP ScrollTrigger, Choreograph e Animation Performance orientaram o encadeamento, o scroll reversível e o uso de opacidade e transformação. A arquitetura de cena contínua e apresentação por detalhe mantém a referência já estudada da Animorio na [Fase 07](RETOMADA_FASE_07.md). Nenhum código, asset pago ou crédito externo foi incorporado.

## Validação

Webpack, TypeScript e lint passaram no build final. O teste do Hero validou desktop e mobile emulado, ida e volta, disponibilidade do WebP, vista frontal ao fim e o atalho por teclado seguido da entrada WebGL. Movimento reduzido preservou a fotografia frontal e o atalho. A regressão da cena 07A antes do último ajuste de borda do Hero cobriu os sete capítulos, callouts, rotação após os três hotspots, zoom de 135%, restauração da vista, perda e recuperação de contexto e fallback de foto e SVG. Os perfis emulados incluíram 390×844, 320×568 e 844×390.

Ensaio pareado do Hero em Chrome headless com Intel Iris Xe física, 1440×900 DPR 1 e rolagem de ida e volta por 6,4 s.

| Medida | Fase 07.1 | Fase 07A |
| --- | ---: | ---: |
| FPS | 60,00 | 60,00 |
| p95 | 16,9 ms | 16,9 ms |
| Maior intervalo | 17,2 ms | 17,3 ms |
| Intervalos acima de 34 ms | 0 | 0 |

A linha de base inicial do Hero foi 59,99 FPS e p95 de 16,9 ms. No ensaio separado do segundo scroll, a 07A registrou 55,85 FPS, p95 de 18,2 ms e dois intervalos acima de 34 ms, ante 59,68 FPS e p95 de 16,8 ms na 07.1. A variação precisa de nova medição em aparelho físico. Memória gráfica não foi medida nesta sessão.

O comparativo está em `screenshots/fase-07a/comparativo-hero.jpg`, 07.1 à esquerda. As capturas de referência e funcionamento estão em `screenshots/fase-07a/referencias-e-experiencia.jpg` e os relatórios em `screenshots/fase-07a/`. [Desenvolvimento 3001](http://localhost:3001/) · [Build local 3002](http://localhost:3002/)

## Próxima revisão

Validar a passagem do Hero para o filme e o gesto Flip Top em Safari e smartphones físicos. A próxima etapa, após aprovação visual, é usar os quadros iniciais de `IMG_7774` para calibrar a base antes da exploração inferior na 07B. Refinar marcações, materiais e proporções na 08 com referências autorizadas e sem inferir medidas internas. A tag, a produção, a branch remota e os arquivos de autenticação permanecem preservados.
