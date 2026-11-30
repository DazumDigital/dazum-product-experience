# Retomada da Fase 03

O próximo ponto de retomada é a [Fase 03B](RETOMADA_FASE_03B.md). O commit de segurança da Fase 03 é `fd3ac04413d974fe297fa73d2f651aa69be6af5b`. O snapshot equivalente está em `recovery/dazum-fase-03-pre-03b.zip` na pasta local.

## Estado salvo

O desenvolvimento de funcionalidades parou quando a consulta oficial do Codex indicou 15% restantes da janela compartilhada de cinco horas. O trabalho ficou local. O [backup da Fase 02](recovery/dazum-fase-02-aprovada.zip) contém o código aprovado e as três fotos originais. Extraia o ZIP em uma pasta própria para restaurar a versão anterior.

- `components/cinematic/cinematic-direction.ts` centraliza a interpolação de câmera, crossfade, separação, interior, luz quente/fria e reconstrução. A mesma posição de rolagem produz o mesmo quadro nos dois sentidos.
- `components/cinematic/cinematic-timeline.ts` liga essa direção ao ScrollTrigger, às entradas tipográficas e ao carregamento tardio do WebGL. O ajuste de scrub opera sobre a rolagem nativa, seguindo a [documentação do ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/). A avaliação do [Lenis](https://github.com/darkroomengineering/lenis) confirmou que ele acrescentaria um controlador de rolagem e exigiria sincronização com o GSAP. A interpolação local atende à transição sem essa dependência.
- `components/cinematic/webgl/transit-model.ts` define corpo, anel, tampa separável e corte paramétrico. O logotipo é extraído da foto frontal. Cor, silhueta e acabamento usam as três vistas como referência visual. O interior e a tampa têm geometria aproximada.
- `components/cinematic/webgl/transit-studio.ts` dirige câmera, órbita, campo de visão, materiais PBR, luzes principal e de preenchimento, contraluz, ambiente, reflexos, sombra e gradação quente/fria. A resolução é limitada a 1.050 px no lado maior e 1,5× de DPR. O desenho acompanha o scroll e o redimensionamento, com descarte explícito de recursos.
- `components/cinematic/cinematic-experience.tsx`, `app/cinematic.css` e `lib/transit-chapters.ts` integram a sobreposição e identificam a desmontagem e o corte como conceituais. A foto e o SVG entram quando o 3D está indisponível. O `insideSequence` e o slot `insideAsset` continuam disponíveis, conforme o [README](README.md). Eles selecionam o caminho de mídia da cena sem alterar a coreografia.
- `package.json` e `package-lock.json` registram Three.js e os tipos. Os arquivos do Hero original, os WebP e o player Canvas permanecem na arquitetura original.

## Verificações

Build, TypeScript e ESLint concluídos com sucesso. Em Chrome desktop 1440 × 900, WebGL renderizou a desmontagem e o corte. A suíte WebGL parou na cena fria porque a intensidade observada ficou abaixo do valor esperado no renderizador por software. A matriz de WebGL móvel e a reversão em 3D seguem pendentes. No viewport 390 × 844, com WebGL desabilitado, passaram a progressão, a reversão, o fallback em SVG e a remoção dos pins ao ativar movimento reduzido. As capturas ficam em `screenshots/fase-03/`.

O código do Hero, o player Canvas e as três fotos coincidiram com os arquivos do backup. Na comparação da abertura em desktop, 0,13% dos pixels diferiram em mais de três níveis em pelo menos um canal RGB. O teste de hash do PNG não passou.

## Próxima rodada

1. Reproduzir a checagem da cena fria em desktop, comparando progresso do scroll, direção amostrada e tempo de renderização, e repetir em GPU nativa. Revisar o encaixe e a visibilidade do mecanismo da tampa, calibrar o verde do 3D frente às fotos e medir taxa de quadros, memória e tempo da primeira renderização em GPU móvel.
2. Validar uma sequência interna WebP e conectar um modelo GLB/GLTF com o slot existente. Para uma representação fiel, reunir CAD ou GLB autorizado, referências da abertura desmontada, vistas adicionais do mecanismo e um corte interno validado. A largura do espaço entre as paredes neste protótipo é ilustrativa.
3. Implementar o painel de ajustes exclusivo de desenvolvimento para câmera, iluminação e produto. Adicionar ao 3D o vapor e as partículas que hoje vivem no fallback SVG. Avaliar condensação, profundidade de campo, oclusão e bloom conforme o custo em dispositivo físico.
4. Repetir a matriz completa da Fase 02, com tablet, paisagem, teclado, toque, preferência de movimento alterada em execução e perda de contexto WebGL. Registrar medições e capturas finais.

## Visualizar no PowerShell

```powershell
Set-Location -LiteralPath 'C:\Cristiano\dazum-product -experience'
npm ci
npm run dev -- --port 3001
```

Abra `http://localhost:3001`. A porta 3001 permite manter outra prévia aberta na 3000. Para retomar a validação, execute `npm run lint`, `npm run typecheck` e `npm run build`. Consulte a janela de cinco horas no início e ao fim de cada etapa e pare novas implementações quando chegar a 15% restantes.
