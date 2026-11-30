# Dazum Digital · Stanley Transit Flip Top

Estudo conceitual independente com a Stanley Transit Flip Top Mug de 473 ml. O Hero da Fase 01 introduz o produto. A Fase 02 acrescenta aproximação, separação ilustrativa da tampa, corte conceitual, ambientação quente e fria e reconstrução. As cenas acompanham a rolagem nos dois sentidos e conduzem à ficha técnica.

## Rodar localmente

Use Node.js 20.9 ou superior e npm.

```bash
npm ci
npm run dev
```

A aplicação abre na porta 3000 por padrão. Para validar o projeto, use `npm run build`, `npm run typecheck` e `npm run lint`. O App Router gera a página principal de forma estática, com a estrutura padrão do Next.js para hospedagem futura na Vercel. Tailwind CSS 4 e o alias `@/*` permitem inicializar shadcn/ui quando a interface precisar de seus componentes.

## Estrutura

- `app/` contém a página, a composição responsiva, a ficha técnica e os metadados.
- `lib/product.ts` reúne os textos, as especificações do briefing e os metadados das fotografias.
- `public/produto/` contém os três WebP fornecidos. A máscara CSS oculta o fundo branco sem modificar os arquivos.
- `components/product-hero/` contém a composição, o hook de movimento e o player Canvas opcional.
- `components/cinematic/` contém o segundo palco, o recorte fotográfico da tampa e do corpo, o corte em SVG e a timeline dos capítulos 02 a 06.
- `components/motion/` contém as máscaras tipográficas, o observador das entradas convencionais e as microinterações de cursor.
- `lib/transit-chapters.ts` contém a narrativa e os rótulos do corte.

O [ponto de recuperação da Fase 01](recovery/dazum-fase-01-aprovada.zip) contém o código, as dependências declaradas e as imagens originais. Para usá-lo, extraia em uma pasta própria e siga os comandos acima. As [capturas de revisão](screenshots/fase-02/) incluem a abertura aprovada e as novas cenas.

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

A tampa e o corpo são recortados da fotografia frontal aprovada. A separação e os indicadores são ilustrativos. O SVG identifica as duas paredes e o isolamento a vácuo com proporções conceituais. A luz quente, o vapor e as partículas frias acompanham a posição da rolagem.

- Para a sequência interna, passe `insideSequence` ao `CinematicExperience`, usando a mesma configuração WebP acima. O player começa a solicitar os frames próximo ao capítulo interno. O SVG cobre os intervalos sem um frame disponível.
- Para GLB ou GLTF, passe um renderizador pelo slot `insideAsset`. Seu componente pode escutar `transit:inside-progress` no ancestral `[data-inside-asset]`. O evento entrega `{ progress, active }`, com progresso de 0 a 1 e indicação de visibilidade. Adicione `data-inside-ready` ao elemento do renderizador após o primeiro desenho. O SVG permanece como fallback enquanto o renderizador carrega. Use a preferência de movimento reduzido e carregue o renderizador e o modelo quando o capítulo se aproximar.
- Para um corte tecnicamente fiel, seriam necessários um modelo autorizado ou uma sequência com a tampa removida e uma referência validada do interior. As três fotografias atuais cobrem a parte externa.

## Referências do ZIP

O `RevealText` inspirou a segmentação, as máscaras e o escalonamento. O exemplo de abertura inspirou a entrada da tipografia antes das notas secundárias. As referências de imagem, navegação e rodapé inspiraram o deslocamento discreto, o foco visível e a resposta de linhas e ícones. A referência de scroll inspirou a entrada única da ficha e do rodapé via `IntersectionObserver`.
