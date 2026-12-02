# Retomada da Fase 05B · Vitrine 360° e preparação local

## Ponto de partida

A retomada de 02/12/2026 partiu do commit `04f9175dc07fe133b85a6db8b004a6f9c191caa8` na branch `feature/fase-03b-cinematic-experience`, com os ajustes da primeira sessão salvos na cópia de trabalho. A janela de cinco horas começou com 97% restantes e a semanal com 100%. Os limites desta retomada foram 50% e 60%, respectivamente.

## Diagnóstico e correções

O arraste e o slider chamavam `gsap.killTweensOf` durante eventos de alta frequência e atualizavam o DOM antes de o Three.js desenhar. Tween, giro automático e eventos podiam publicar posições no mesmo quadro. O zoom escrevia no mesmo controle nativo usado para receber entrada, e o ajuste de resolução avaliava sobretudo o tempo de envio pela CPU. O ciclo anterior suspendia o desenho fora da seção, mas mantinha os recursos gráficos vivos até a desmontagem do componente.

- A vitrine agora usa um único `requestAnimationFrame` para consolidar entrada, câmera e desenho. Durante o arraste, o ângulo acompanha o ponteiro sem interpolação. Na soltura, a velocidade recente gera uma inércia curta e limitada. Novo gesto, seleção ou restauração assumem o controle imediatamente.
- O zoom mantém um alvo próprio, entre 82% e 135%, e a lente alcança esse alvo com amortecimento baseado no tempo. A entrada mais recente substitui o alvo anterior. O controle exibe o valor solicitado, inclusive durante giro automático a 15°/s.
- Tampa, Aro e Corpo mantêm os enquadramentos existentes e a seleção por teclado. O identificador interno do Aro continua sendo `rim`. A nomenclatura pública foi atualizada também no texto cinematográfico e na descrição da foto.
- A resolução da vitrine considera a cadência entre quadros e usa histerese para ajustar o buffer. A cena de inspeção prescinde da luz interna inativa e das partículas do filme. A visualização suspende os desenhos ao sair e libera os recursos após 12 segundos. O retorno recupera a pose e a preferência de giro. Com movimento reduzido, a seleção é direta e o arraste termina sem inércia.
- Durante uma perda de contexto WebGL, a vitrine mostra o fallback fotográfico e encerra a interação em curso. Quando o navegador informa a restauração do contexto, ela volta a inicializar o renderizador, recupera a pose e habilita os controles. O giro automático fica pausado até a próxima solicitação do usuário.

## Verificação e desempenho

Chrome com GPU Intel Iris Xe física, 1440 × 900 e DPR 1. Os dois roteiros usaram o mesmo Chrome headless e a mesma instrumentação. A latência mede o intervalo entre o evento de arraste e a limpeza seguinte do framebuffer WebGL. A apresentação no monitor fica fora dessa medida.

| Métrica | Fase 05 | Fase 05B |
| --- | ---: | ---: |
| Giro automático, duração | 61,01 s | 61,01 s |
| Giro automático, FPS de RAF | 59,97 | 59,97 |
| Giro automático, p50 / p95 | 16,7 / 16,9 ms | 16,7 / 16,9 ms |
| Giro automático, maior intervalo | 17,4 ms | 17,7 ms |
| Giro automático, deslocamento | 915° | 915° |
| Giro automático, chamadas de desenho | 46.161 | 46.179 |
| Roteiro misto, p95 | 16,9 ms | 16,9 ms |
| Arraste até envio de desenho, p50 / p95 | 1,0 / 2,4 ms | 0,8 / 1,2 ms |
| Roteiro misto, chamadas de desenho | 1.959 | 2.658 |
| Heap JavaScript ao final | 9,12 MiB | 9,37 MiB |

O ensaio de giro ficou perto de 60 FPS no equipamento medido. O roteiro misto inclui mais quadros de desenho decorrentes do amortecimento e da inércia. O heap JavaScript é um indicador parcial. Memória gráfica, latência até o monitor, Safari e toque em aparelho físico seguem pendentes.

No build final, um ensaio misto contínuo de 61,73 s registrou 59,98 FPS de `requestAnimationFrame`, tempo de quadro p95 de 16,8 ms e máximo de 17,6 ms. Em 627 amostras de arraste, o intervalo até a submissão do desenho WebGL teve p50 de 0,6 ms e p95 de 1,4 ms. O cenário final exercitou mais controles que o comparativo anterior. O heap JavaScript variou de 10,41 a 10,84 MiB durante o ensaio.

### Matriz funcional

| Verificação | Resultado |
| --- | --- |
| Movimento reduzido e toque emulado | Passou em 320 × 735. O arraste mudou o ângulo em 54°, a inércia após soltar ficou em 0° e a rolagem vertical avançou 148 px. |
| Fallback WebGL e falha de asset | Passou. Sem WebGL e sem a foto frontal, a foto em ângulo apareceu, o Aro continuou disponível e a interação exclusiva do 3D ficou desabilitada. |
| Perda e recuperação WebGL | Passou no build final. A perda forçada mostrou o fallback. Após `restoreContext()`, a tela recuperou no mesmo documento a seleção Aro, o ângulo de 24° e o zoom de 127%. Teclado e mouse voltaram a funcionar. O reload também recuperou a vitrine. |
| Resize | Passou. O buffer do canvas acompanhou o redimensionamento de 743 × 681 para 495 × 454. |
| Arraste e sequência prolongada | Passou em 57 ciclos de 61,73 s, com 29 arrastes rápidos e 28 lentos, sem travamentos nos estados aferidos. |
| Zoom, hotspots e restauração da vista | Passou. Houve 285 alterações de zoom com giro automático, 57 em exploração manual, 57 seleções consecutivas entre Tampa, Aro e Corpo e 19 restaurações. |
| Mouse e interrupção de câmera | Passou. Na suíte de desktop, 42 px de arraste interromperam o foco do Aro e mudaram mais de 12° em 34 ms. A posição de foco anterior ficou cancelada. |
| Teclado | Passou. Setas avançaram 1° na rotação e alteraram o zoom de 126% para 127%. Enter selecionou o Aro. |
| Saída e retorno | Passou na suíte de desktop. Após 600 ms de repouso, foram registrados zero desenhos nos 12,8 s de observação. O retorno preservou Aro, 24° e zoom de 127%. O arraste voltou a mudar o ângulo em mais de 40°. |
| Regressão cinematográfica | Passou em 11 pontos de rolagem na ida e na reversão comparados a `04f9175`, em 1440 × 900 e em 390 × 844 emulado. O progresso GSAP e os 10 parâmetros de direção coincidiram nos dois perfis. Desmontagem, interior, quente, frio e reconstrução preservaram o resultado visual. O Hero estabilizado teve SHA-256 idêntico na verificação complementar. |
| Nomenclatura pública | Passou. `Aro` aparece no hotspot, nos rótulos e no texto alternativo. A busca pela palavra `Anel` em `app`, `components` e `lib` retornou zero ocorrências. |
| Safari e toque em aparelho físico | Pendente. A emulação móvel verificou layout e gestos no Chrome. |

O roteiro local da vitrine está em `recovery/qa-fase05b.cjs`. A comparação do filme está em `screenshots/fase-05b/regressao-cinematica/comparacao.json`. Roteiros, capturas e medições ficam no workspace local. [Abrir vitrine na prévia de desenvolvimento](http://localhost:3001/#exploracao-360)

## Build e preparação local

- Webpack, `tsc --noEmit` e ESLint passaram no build isolado com Node.js 24.21.0 e npm 11.19.0 no Windows. A produção na porta 3002 serviu `/`, `/icon` e as três fotos com HTTP 200 e tipos corretos. O desenvolvimento na porta 3001 também respondeu com HTTP 200.
- Os arquivos em `.next/static` somaram 1.871.761 B. Os sete scripts e a folha de estilos referenciados no HTML inicial somaram 651.424 B brutos ou 199.011 B em gzip local. O valor gzip estima a compressão dos arquivos e a transferência entra na validação online. As três fotos WebP somaram 43.134 B.
- A checagem de grafia e caixa confirmou 55 referências a imports e fotos. O lockfile v3 contém as dependências diretas e binários opcionais para Linux. A auditoria npm de produção retornou zero alertas. A busca pelo painel Cinematic Studio no HTML e no JavaScript públicos compilados retornou zero ocorrências.
- O pacote proposto parte dos caminhos versionados de execução em um `git archive`. Referências originais, logs, backups, capturas, credenciais, builds locais e ferramentas de QA ficam fora dele. O build em Linux e as configurações efetivas do projeto Vercel ficam para conferência autorizada.

## Skills e arquivos

- `threejs-product-viewer` e `threejs-interaction` orientaram os IDs estáveis, os controles equivalentes por teclado e toque, a distinção entre clique e arraste e a captura de ponteiro.
- `threejs-animation`, `gsap-core` e `gestures` orientaram quem controla cada eixo, a interrupção do movimento e a inércia dependente do tempo. A timeline GSAP do filme mantém suas curvas e seus tempos.
- `threejs-performance` e `animation-performance` orientaram o uso de um quadro por atualização, o ajuste de resolução pela cadência, o descarte dos recursos e a comparação de condições equivalentes.
- `threejs-debugging` e `threejs-testing` orientaram a validação de ciclos de saída e retorno, eventos rápidos, falhas de WebGL, redução de movimento e preservação do filme.

Os ajustes de câmera, gestos e ciclo de vida estão em `components/cinematic/webgl/inspection-motion.ts`, `product-explorer.tsx` e `transit-studio.ts` no mesmo diretório. O texto Aro foi atualizado em `exploration-state.ts`, `lib/product.ts`, `lib/transit-chapters.ts` e no README. As fotografias e vídeos usados como referência mantêm o mesmo papel da Fase 05 e ficam locais.

## Sincronização e retomada

A referência remota da branch, verificada em 02/12 via `git ls-remote`, aponta para `04f9175dc07fe133b85a6db8b004a6f9c191caa8`. A busca pelo repositório oficial nos projetos acessíveis da equipe `dazum-digital` e a busca pelo nome no escopo padrão da Vercel não localizaram um vínculo. O acesso administrativo aos Apps, webhooks e Actions do GitHub permaneceu sem confirmação. A verificação completa dos gatilhos é a condição para sincronizar os ajustes da 05B.

Consulte o [checklist de publicação](CHECKLIST_PRE_DEPLOY.md) e os [comandos PowerShell](DEPLOY_VERCEL_POWERSHELL.md). A aprovação visual e funcional da Dazum, os testes em aparelho físico e a verificação das integrações remotas precedem a vinculação e publicação manuais.
