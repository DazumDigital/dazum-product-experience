# Fase 07B · Exploração 360° da Stanley Transit

Em 03/12/2026, o trabalho partiu da Fase 07A aprovada no commit `df7aca3`, na branch `feature/v2-exploded-product-experience`. A V1 publicada usa `a1a489e` na branch `feature/fase-03b-cinematic-experience`. Os commits desta etapa são locais.

- `3767af0` reconstrói o anel e o disco inferior.
- `841fa24` adiciona a órbita vertical, os gestos e a inspeção da Base.

## Vitrine

- A rotação horizontal é contínua e a inclinação vai de −83° a +83°. A câmera percorre um arco de raio fixo. O deslocamento de enquadramento diminui ao voltar para uma vista lateral para manter a garrafa no quadro com zoom alto.
- Tampa favorece a leitura da articulação por cima, Aro destaca a união entre tampa e corpo, Corpo centraliza o logotipo, e Base leva ao rebaixo e às marcações inferiores. Os marcadores são projetados a partir da superfície e se ocultam quando ficam voltados para trás ou ultrapassam o quadro. Os quatro botões de detalhes continuam acessíveis em qualquer ângulo.
- O arraste assume a câmera no início do gesto. A rotação automática continua disponível durante ajustes de zoom. Restaurar vista retorna ao ângulo frontal com 13° de inclinação e zoom de 100%.
- No celular, um gesto vertical sobre o palco rola a página por padrão. O botão **Explorar por toque** ativa a inclinação com um dedo e o zoom por pinça dentro do palco. Ao soltar um dedo depois da pinça, o outro pode continuar o arraste. Se o componente for selecionado com o palco fora da tela, a vista é aplicada na volta.
- A vitrine suspende o render fora da tela e libera o renderer após 12 segundos. A vista escolhida é reaplicada quando o palco volta. A preferência de movimento reduzido desativa a rotação automática, a inércia e as transições de câmera. A fotografia e os detalhes técnicos ficam disponíveis em caso de perda do contexto WebGL.

## Referências e acabamento

- Os quadros `IMG_7774_0.5.png` e `IMG_7774_2.0.png`, extraídos na Fase 07A, orientaram a largura do anel preto e a profundidade visual do disco verde. A foto `IMG_7701_prepared.jpg` do acervo da Fase 05 forneceu as inscrições reais do disco. O recorte SDR de 384 × 384 px ocupa 13.314 bytes em `public/produto/base-07b.webp`. A geometria representa o anel, o rebaixo e o ressalto central. As gravações de baixo contraste do anel externo ficam para um futuro ensaio macro.
- `IMG_7772` e `IMG_7773` serviram de referência para o enquadramento frontal, lateral e traseiro. `IMG_7775` orientou o novo ângulo da tampa. O acabamento público é Verde Militar. Uma luz inferior dedicada e o desvanecimento da sombra de contato tornam a base legível por baixo.
- A leitura dos marcadores acompanhando as peças e a navegação por componente foram estudadas nas referências de desmontagem e inspeção 3D. [Animorio](https://animorio.com/en/animations/espresso-machine-that-comes-apart-in-an-exploded-view-on-scroll/) · [Beebox Studios](https://www.beeboxstudios.com/interactive-demo)
- Os originais, os quadros intermediários e os resultados de QA permanecem no ambiente local. As pendências de autorização comercial dos materiais Stanley e do uso comercial no plano Hobby estão registradas na [Fase 06](RETOMADA_FASE_06.md) e na [Fase 07A](RETOMADA_FASE_07A.md).

## Skills aplicadas

- `threejs-product-viewer` e `threejs-interaction` orientaram os enquadramentos por componente, a projeção dos marcadores e a sincronização dos controles.
- `threejs-animation`, `threejs-performance` e `gestures` orientaram a interrupção do movimento, a atualização por quadro, a passagem entre um e dois dedos e a suspensão fora da tela.
- `threejs-debugging` e `threejs-testing` orientaram a injeção de perda de contexto, a inspeção das capturas e os ensaios com hardware identificado.

## Validação e desempenho

Webpack, TypeScript e lint passaram. No Chrome, os ensaios cobriram os quatro hotspots, arraste acima de 360°, inclinação nos dois extremos, zoom, troca rápida de componente, interrupção de transição, restauração, teclado e redimensionamento. A validação móvel emulada cobriu rolagem da página, arraste em dois eixos, pinça, retomada com um dedo e seleção da Base. O teste de ciclo de vida confirmou movimento reduzido, perda e recuperação de WebGL, fallback fotográfico, preservação de pose e zero quadros do visor no intervalo observado fora da tela.

O ensaio da segunda experiência percorreu os sete capítulos em desktop, conferiu callouts, interior ilustrativo, reconstrução e Flip Top, e voltou pelos capítulos em ordem reversa. A recuperação WebGL restaurou os callouts e mudou 0,18% dos pixels no recorte comparado. A alternativa SVG foi validada com WebGL desabilitado. A regressão incluiu Chrome em 390 × 844, 320 × 568 e 844 × 390.

O ensaio do Hero confirmou as fotografias, a transição para o segundo scroll, o atalho **Ver desmontagem** e a reversão em desktop e mobile emulado. No percurso desktop de 6,4 segundos, mediu 59,52 FPS e p95 de 16,9 ms, com um intervalo de 50 ms.

O ensaio específico da nova órbita durou 61,39 s e combinou 110 ciclos de rotação, inclinação, zoom, hotspots e restauração. Registrou 59,85 FPS, p95 de 16,8 ms e um intervalo acima de 34 ms, de 40,9 ms. O Chrome registrou 20,81 s em tarefas da thread principal e heap JS de 10,73 a 13,24 MiB nesse ensaio. Os contadores descrevem essa sessão do navegador.

O cenário móvel de dois eixos, pinça e seleção da Base também passou no Edge emulado. Nas capturas pareadas dos sete capítulos, no máximo 0,005% dos pixels tiveram diferença de mais de 8 níveis em pelo menos um canal RGB. As duas prévias locais responderam com HTTP 200 e ficha técnica. A porta 3002 serviu o WebP da base com HTTP 200 e manteve o Cinematic Studio exclusivo da prévia de desenvolvimento.

| Ensaio pareado | FPS antes → depois | Quadro p95 | Maior intervalo |
| --- | ---: | ---: | ---: |
| Vitrine 360°, cerca de 61 s | 59,94 → 59,96 | 16,9 → 16,9 ms | 40,8 → 33,1 ms |
| Segundo scroll, 6,4 s | 59,99 → 59,99 | 16,9 → 16,9 ms | 17,0 → 17,4 ms |

A máquina de referência usa GPU física Intel Iris Xe com Chrome headless, ANGLE/D3D11, viewport de 1440 × 900 e DPR 1. No ensaio pareado da vitrine, a latência p95 entre o evento de arraste e a limpeza do buffer WebGL foi de 1,3 para 1,9 ms. As chamadas de desenho por limpeza passaram de 14,74 para 15,64. Houve um intervalo acima de 34 ms na versão anterior e zero na candidata. O heap JS medido foi de 11,25 para 10,48 MiB na sessão anterior e de 10,54 para 9,69 MiB na candidata. A repetição pareada do segundo scroll registrou cerca de 60 FPS em ambas as versões e não reproduziu os 55,85 FPS registrados no ensaio anterior da Fase 07A.

## Arquivos

| Arquivo | Alteração |
| --- | --- |
| `app/product-explorer.css` | Layout dos controles, alvos de toque e visibilidade dos marcadores |
| `components/cinematic/webgl/exploration-state.ts` | Limites de inclinação e enquadramento dos quatro hotspots |
| `components/cinematic/webgl/inspection-motion.ts` | Interrupção de câmera e preservação de pose |
| `components/cinematic/webgl/product-explorer.tsx` | Controles, gestos em dois eixos, pinça e acessibilidade |
| `components/cinematic/webgl/transit-model.ts` | Geometria e material da base |
| `components/cinematic/webgl/transit-studio.ts` | Órbita vertical, luz da base e projeção dos marcadores |
| `public/produto/base-07b.webp` | Inscrições fotográficas recortadas do disco real |
| `RETOMADA_FASE_07B.md` | Registro da etapa |

As capturas e as medições ficam em `screenshots/fase-07b`. Os scripts de QA ficam em `recovery`. O ajuste local prévio em `.gitignore`, `AGENTS.md` gerado pelo Next e as referências fotográficas avulsas seguem como arquivos de trabalho.

- Versão aprovada e candidata na mesma posição frontal. [Antes](screenshots/fase-07b/before/frontal.png) · [Depois](screenshots/fase-07b/after/frontal.png)
- Perspectivas da candidata. [Lateral](screenshots/fase-07b/after/lateral.png) · [Traseira](screenshots/fase-07b/after/traseira.png) · [Superior](screenshots/fase-07b/after/superior.png) · [Inferior](screenshots/fase-07b/after/inferior.png)
- Enquadramentos técnicos. [Tampa](screenshots/fase-07b/after/hotspot-tampa.png) · [Aro](screenshots/fase-07b/after/hotspot-aro.png) · [Corpo](screenshots/fase-07b/after/hotspot-corpo.png) · [Base](screenshots/fase-07b/after/hotspot-base.png)
- Prévia emulada e demonstração desktop de 16 segundos. [Mobile](screenshots/fase-07b/after/mobile.png) · [Vídeo](screenshots/fase-07b/after/vitrine-07b.webm)

## Retomada local

```powershell
Set-Location -LiteralPath 'C:\Cristiano\dazum-product -experience'
git status --short --branch
npm.cmd run dev -- --hostname 127.0.0.1 --port 3001
```

Para comparar com a compilação de produção, use a segunda prévia na porta 3002. Na próxima compilação, execute os comandos abaixo em uma cópia de trabalho da mesma revisão para que Webpack e o servidor de desenvolvimento usem diretórios de build independentes.

```powershell
npm.cmd ci
npm.cmd run build -- --webpack
npm.cmd run start -- --hostname 127.0.0.1 --port 3002
```

[Desenvolvimento na porta 3001](http://localhost:3001/) · [Build local na porta 3002](http://localhost:3002/)

## Próximas verificações

A aprovação visual é do usuário. Safari e smartphones físicos ficam pendentes. Na revisão física, verificar pinça, resposta dos controles, legibilidade da base e recuperação de WebGL. Depois da aprovação, as referências existentes permitem aprofundar o material e o relevo inferior no acabamento da V2.

O checkpoint de encerramento registrou 72% restantes na janela de cinco horas e 85% no limite semanal. Os limites preventivos desta sessão foram 50% e 80%, respectivamente.
