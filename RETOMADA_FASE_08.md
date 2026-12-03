# Fase 08 · Premium Experience V2

Trabalho iniciado em 03/12/2026 na branch `feature/v2-exploded-product-experience`, sobre o commit `4e12116` da Fase 07B. A V1 publicada corresponde a `a1a489e`. A entrega da Fase 08 é local.

## Refinamentos do segundo scroll

| Capítulo | Trabalho |
| --- | --- |
| 01 · Apresentação | Acabamento Verde Militar, contraste da impressão Stanley e luz de recorte do modelo cinematográfico. |
| 02 · A tampa se separa | Vedação com material fosco próprio, relevo inferior mais definido e luz de preenchimento por baixo. |
| 03 · Peças em perspectiva | Margem adicional no enquadramento da montagem explodida e contraste entre as peças. |
| 04 · Identificação técnica | Reflexo escovado no aro, rótulos de maior contraste e enquadramento com mais espaço para a tampa. |
| 05 · Inside the Transit | Aço com escurecimento gradual em profundidade, parede externa e bordas com materiais distintos, luz interna mais contida e marcador da parede ancorado no aço. |
| 06 · Reconstrução | Retirada progressiva da margem da vista explodida conforme a câmera retorna ao encaixe. |
| 07 · Flip Top em ação | Apoio visual da articulação, ângulo final mais alto e abertura ligeiramente antecipada após o fechamento da tampa. |

A geometria e os materiais do corte são ilustrativos. O apoio da articulação foi orientado pelos quadros do `IMG_7775` já disponíveis, e o logotipo reutiliza a amostra da fotografia frontal. O limite angular da aba continua em 102° na animação. Capítulos, progresso e poses continuam calculados a partir da posição na rolagem, com interpolação nos dois sentidos.

## Validação e desempenho

Webpack, TypeScript, lint e verificação de whitespace passaram. O Chrome verificou os sete capítulos em ida e volta, movimento reduzido, fallbacks fotográfico e SVG, restauração após perda de WebGL, quatro hotspots, zoom e restauração da vista.

O Hero e a passagem para a desmontagem passaram em desktop e mobile emulado. A vitrine passou os testes de mouse, teclado, inclinação de −83° a +83°, arraste, pinça e retomada com um dedo, pausa fora da tela e recuperação da pose. Os testes do filme incluíram 390 × 844, 320 × 568 e 844 × 390. As duas prévias responderam com HTTP 200.

| Segundo scroll · 6,4 s | Fase 07B | Fase 08 |
| --- | ---: | ---: |
| FPS | 59,99 | 59,37 |
| Tempo de quadro p95 | 16,9 ms | 16,8 ms |
| Pior quadro | 17,2 ms | 33,4 ms |
| Intervalos acima de 34 ms | 0 | 0 |

Ensaio no Chrome headless com Intel Iris Xe via ANGLE/D3D11, 1440 × 900 e DPR 1. A primeira compilação da Fase 08 marcou 59,99 FPS, p95 de 16,9 ms e máximo de 17,4 ms no mesmo percurso.

As skills de visualização, animação, desempenho e testes de Three.js orientaram o isolamento do acabamento no modo cinematográfico, a interpolação reversível e a comparação no mesmo hardware. O estudo de desmontagem da Fase 07 serviu de referência para enquadramentos e callouts.

- [Corte antes](screenshots/fase-08/before/desktop-interior.png) · [Corte depois](screenshots/fase-08/after/desktop-interior.png)
- [Flip Top antes](screenshots/fase-08/before/desktop-funcionamento.png) · [Flip Top depois](screenshots/fase-08/after/desktop-funcionamento.png)
- [Identificação no celular emulado](screenshots/fase-08/after/mobile-identificacao.png)

## Arquivos da etapa

- `app/cinematic.css` · contraste dos callouts.
- `components/cinematic/cinematic-direction.ts` · enquadramento e tempo de abertura no segundo scroll.
- `components/cinematic/webgl/exploded-callouts.ts` · ancoragem da parede interna.
- `components/cinematic/webgl/transit-model.ts` · acabamento do corpo, impressão, aro, aço, vedação e apoio da aba no modelo cinematográfico.
- `components/cinematic/webgl/transit-studio.ts` · luz de recorte, preenchimento e interior do modelo cinematográfico.
- `RETOMADA_FASE_08.md` · evidência e instruções de retomada.

## Retomada

[Servidor de desenvolvimento na porta 3001](http://localhost:3001/) · [Build Webpack local na porta 3002](http://localhost:3002/)

Para repetir a validação, compile em uma segunda cópia da mesma revisão e use `npm.cmd run build -- --webpack` e `npm.cmd run start -- --hostname 127.0.0.1 --port 3002`. O servidor de desenvolvimento usa `npm.cmd run dev -- --hostname 127.0.0.1 --port 3001` na pasta principal.

A próxima etapa é a revisão visual do usuário e o teste em Safari e smartphones físicos. A fotografia macro da vedação e um corte técnico de referência ajudariam a aprofundar o acabamento. As pendências comerciais estão na [Fase 06](RETOMADA_FASE_06.md).
