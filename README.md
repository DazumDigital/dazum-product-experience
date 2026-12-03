# Dazum Digital · Stanley Transit Flip Top

Estudo conceitual independente com a Stanley Transit Flip Top Mug de 473 ml. O Hero introduz o produto. Os capítulos reúnem aproximação, separação da tampa, corte conceitual 3D, ambientação quente e fria e reconstrução. Depois da sequência, a vitrine 360° permite explorar o produto antes da ficha técnica.

## Rodar localmente

Use Node.js 20.9 ou superior e npm.

```bash
npm ci
npm run dev -- --port 3001
```

A prévia abre em `http://localhost:3001`. Para validar o projeto, use `npm run build`, `npm run typecheck` e `npm run lint`. O App Router gera a página principal de forma estática. Tailwind CSS 4 e o alias `@/*` permitem inicializar shadcn/ui quando a interface precisar de seus componentes.

No Windows, se o processo auxiliar de CSS do Turbopack falhar, use `npm run dev -- --webpack --port 3001` para a prévia e `npm run build -- --webpack` para a validação.

## Estrutura

- `app/` contém a página, a composição responsiva, a ficha técnica e os metadados.
- `lib/product.ts` reúne os textos, as especificações do briefing e os metadados das fotografias.
- `public/produto/` contém os três WebP fornecidos. A máscara CSS oculta o fundo branco sem modificar os arquivos.
- `components/product-hero/` contém a composição, o hook de movimento e o player Canvas opcional.
- `components/cinematic/` contém o segundo palco, o fallback fotográfico e SVG e a timeline das sete etapas da desmontagem. `webgl/` reúne o modelo, a projeção das linhas indicadoras, o estúdio Three.js, o Cinematic Studio e a vitrine independente.
- `components/motion/` contém as máscaras tipográficas, o observador das entradas convencionais e as microinterações de cursor.
- `lib/transit-chapters.ts` contém a narrativa e os rótulos do corte.

O histórico oficial começa no commit de segurança `fd3ac04413d974fe297fa73d2f651aa69be6af5b`. Backups ZIP e capturas de revisão ficam nas pastas locais `recovery/` e `screenshots/`. Os WebP em `public/produto/` permitem reproduzir o projeto após `npm ci`. A [retomada da Fase 03B](RETOMADA_FASE_03B.md) registra a versão aprovada. A [retomada da Fase 04](RETOMADA_FASE_04.md) registra as mudanças, as medições e as verificações recentes.

## Referência de movimento

O pacote público do Hero Scrub usa uma área fixada por CSS, uma timeline GSAP com expansão e retração do painel e uma sequência Canvas. O carregador inicia em lotes, mantém os frames em memória e procura o frame carregado mais próximo. No bundle analisado, a disponibilidade do frame inicial condiciona a timeline e a altura reservada permanece fixa mesmo com movimento reduzido. [Hero Scrub no 21st.dev](https://21st.dev/@jean.duthil13/components/hero-scrub)

A composição da Dazum funciona com as fotografias desde a primeira renderização. ScrollTrigger fixa o palco somente enquanto a animação está ativa. O player opcional prioriza os frames vizinhos, limita downloads simultâneos e memória, e dá lugar às fotos quando faltam frames próximos. A preferência por movimento reduzido mantém a fotografia inicial e a navegação direta para a ficha técnica.

## Conectar uma sequência WebP

Coloque os frames locais numerados a partir de `0001.webp` em uma pasta dentro de `public/`. Passe o caminho público e a quantidade ao Hero em `app/page.tsx`.

```tsx
<ProductHero
  product={transit}
  sequence={{ directory: "/produto/sequencia", frameCount: 120, digits: 4 }}
/>
```

Quando a sequência estiver disponível, confira o recorte central em desktop e retrato. A renderização Canvas usa preenchimento proporcional, com resolução limitada a 1,5× a densidade de pixels e 1.600 pixels no lado maior. A abertura continua usando a fotografia e o Canvas entra na fase de imersão.

## Corte conceitual e futuros assets

O segundo scroll usa uma cena WebGL contínua, controlada nos dois sentidos pela rolagem nativa. Tampa, corpo, câmera e aba Flip Top usam o mesmo progresso. O 3D reutiliza a geometria paramétrica com logotipo extraído da fotografia frontal. As linhas acompanham pontos das peças. O corte interno e o movimento da aba são ilustrativos. Se o WebGL ficar indisponível, entram as fotos e o SVG. A luz quente, o vapor e as partículas frias acentuam o capítulo interno.

- Para a sequência interna, passe `insideSequence` ao `CinematicExperience`, usando a mesma configuração WebP acima. O player começa a solicitar os frames próximo ao capítulo interno. O SVG cobre os intervalos sem um frame disponível.
- Para GLB ou GLTF, passe um renderizador pelo slot `insideAsset`. Seu componente pode escutar `transit:inside-progress` no ancestral `[data-inside-asset]`. O evento entrega `{ progress, active }`, com progresso de 0 a 1 e indicação de visibilidade. Adicione `data-inside-ready` ao elemento do renderizador após o primeiro desenho. O SVG permanece como fallback enquanto o renderizador carrega. Use a preferência de movimento reduzido e carregue o renderizador e o modelo quando o capítulo se aproximar.
- Para um corte tecnicamente fiel, seriam necessários um modelo autorizado ou uma sequência com a tampa removida e uma referência validada do interior. As três fotografias atuais cobrem a parte externa.

## Cinematic Studio

Em `npm run dev`, role até os capítulos após o Hero e abra **Cinematic Studio**. Escolha um dos seis presets, ajuste câmera, luz, produto ou materiais e exporte os valores em JSON. **Restaurar** volta aos valores originais e devolve a direção à rolagem. O painel é montado exclusivamente em desenvolvimento.

## Exploração 360°

No capítulo de funcionamento, **Explorar em 3D** leva à vitrine `#exploracao-360`, logo antes da ficha técnica. Arraste na horizontal para girar ou use o controle de rotação com as setas. O zoom tem controle próprio. **Restaurar vista** centraliza a câmera e retorna ao zoom inicial.

Os hotspots da tampa, do aro e do corpo aceitam clique ou toque. O arrasto horizontal pode começar sobre qualquer um deles. A vitrine apresenta o acabamento verde militar. O arraste e a seleção de detalhes pausam a rotação automática, que pode ser reativada no botão dedicado. Com movimento reduzido, a vitrine permanece manual. Se o WebGL falhar, a vitrine exibe uma fotografia e mantém os detalhes do produto acessíveis.

Os hotspots aproximam a câmera do componente escolhido. O zoom funciona durante a rotação automática e o arraste interrompe o movimento de câmera. O comparativo de fluidez e o estado da preparação local estão na [retomada da Fase 05B](RETOMADA_FASE_05B.md).

## Referências do ZIP

O `RevealText` inspirou a segmentação, as máscaras e o escalonamento. O exemplo de abertura inspirou a entrada da tipografia antes das notas secundárias. As referências de imagem, navegação e rodapé inspiraram o deslocamento discreto, o foco visível e a resposta de linhas e ícones. A referência de scroll inspirou a entrada única da ficha e do rodapé via `IntersectionObserver`.
