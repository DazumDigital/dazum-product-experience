# Retomada da Fase 06 | Preparação do lançamento comercial

## Versão aprovada

A Dazum aprovou a Fase 05B visual e funcionalmente. O código candidato à V1 continua sendo o de `3065b03fa62cf653d6b92761701d90b9b701d6af`, que inclui a correção da vitrine e recuperação WebGL de `53cdc765928d2df719a5e138146a1ab841d60c5d`. A Fase 06 atualizou o roteiro de publicação e este registro. As verificações de cenas, scroll, 360° e fallback da 05B constam na [retomada anterior](RETOMADA_FASE_05B.md).

## Conferência local

| Checagem | Resultado |
| --- | --- |
| Git | `git fsck --no-dangling` e `git diff --check` passaram. Os arquivos de execução da versão aprovada coincidem com os da build local. |
| Windows | Node.js 24.21.0 e npm 11.19.0. Desenvolvimento na 3001 e produção na 3002 responderam HTTP 200. |
| Linux | Pacote de 40 arquivos extraído do SHA aprovado por `git archive` e comparado ao manifesto com distinção de maiúsculas e minúsculas. No Docker com Node.js 24.23.0 e npm 11.21.3, `npm ci`, Next.js 16.4.6 com Webpack, ESLint e TypeScript passaram. As rotas `/`, `/_not-found` e `/icon` foram geradas como estáticas. |
| Dependências e caminhos | Lockfile v3 com 7 dependências de produção e 9 de desenvolvimento. As 55 referências conferidas resolvem com a grafia versionada exata. A auditoria npm da 05B retornou zero alertas para as dependências de produção. |
| Página e assets | Título, descrição, `pt-BR`, favicon PNG, fontes locais e os três WebP responderam corretamente. Sem destino público apontando para localhost. Open Graph e URL canônica ficam para decisão após definir o domínio. |
| Produção local | Chrome em 1440×900, 390×844 e 320×735 exibiu a vitrine com WebGL, sem transbordamento horizontal, erros de console ou falhas de rede. O Cinematic Studio apareceu apenas no desenvolvimento. A recuperação da 05B e o fallback fotográfico já têm evidência local. |
| Segurança e escopo do pacote | A checagem dos arquivos versionados e de padrões comuns de credenciais no código não apontou credenciais. O pacote inclui os três WebP públicos, as dependências declaradas e os arquivos de build do Next. Fotos extras, vídeos, ZIPs, capturas, logs, backups, `.env*`, ferramentas de QA e builds locais ficam fora do pacote. |

[Prévia de desenvolvimento](http://localhost:3001/) · [Produção local](http://localhost:3002/)

## GitHub e Vercel

- O [repositório oficial](https://github.com/DazumDigital/dazum-product-experience) tem uma única branch remota, `feature/fase-03b-cinematic-experience`, também a padrão. `git ls-remote` confirmou `04f9175dc07fe133b85a6db8b004a6f9c191caa8`. A consulta pública retornou zero workflows, execuções, checks e deployments para os escopos consultados. A listagem de webhooks exigiu autenticação administrativa.
- No único escopo Vercel acessível, `dazum-digital`, a pesquisa por nome, URL e ID GitHub `1477937209` não encontrou projeto associado. Entre os 17 projetos conectados ao Git dessa equipe, nenhum usa esse repositório. A App Vercel para GitHub está instalada na conta `DazumDigital` e tem acesso ao repositório. A App existente e o vínculo do projeto são verificações distintas.
- A branch de produção, o projeto de destino e o domínio seguem sem identificação. Se o repositório fosse importado agora com os padrões da Vercel, a branch padrão do GitHub seria escolhida para produção. Usar um projeto dedicado e deixar a integração Git desconectada preserva o fluxo manual. [Branches na Vercel](https://vercel.com/docs/git#default-configuration)
- O push fica condicionado à conferência, pela conta administradora, de projetos vinculados na Vercel e das Apps, webhooks e automações aplicáveis no GitHub. Se houver gatilho, é necessário confirmar que ele está desativado para essa branch antes de enviar. Depois da confirmação, confira a ancestralidade no Bloco 01, sincronize com `git push origin HEAD:refs/heads/feature/fase-03b-cinematic-experience` e confira o resultado por `git ls-remote`. [Webhooks do repositório](https://github.com/DazumDigital/dazum-product-experience/settings/hooks) · [Apps GitHub instaladas](https://github.com/settings/installations)
- A equipe acessível está no plano Hobby. Para o lançamento comercial, a política da Vercel exige um escopo Pro ou Enterprise. A seleção da equipe e do projeto comercial deve preceder a vinculação. [Política de uso comercial da Vercel](https://vercel.com/docs/limits/fair-use-guidelines#commercial-usage)

## Materiais da versão pública

Os três WebP abaixo são idênticos por SHA-256 aos anexos iniciais. O modelo 3D extrai o logotipo da imagem frontal. As fotos e frames próprios da Fase 05 serviram de referência e ficaram fora do pacote público.

| Arquivo público | Anexo original |
| --- | --- |
| `frente.webp` | `D_Q_NP_808601-CBT120136037547_102026-F.webp` |
| `perfil.webp` | `D_Q_NP_718984-CBT120136450185_102026-F.webp` |
| `tampa.webp` | `D_Q_NP_731287-CBT120136586793_102026-F.webp` |

O projeto não contém registro de autorização comercial para esses WebP ou do enquadramento de uso da marca e do logotipo Stanley. Validar essa documentação antes de disponibilizar o Preview e a produção. As fontes Manrope e Space Grotesk trazem a SIL Open Font License 1.1 nos respectivos pacotes. [Lei de Direitos Autorais](https://www.planalto.gov.br/ccivil_03/leis/l9610.htm) · [Lei da Propriedade Industrial](https://www.planalto.gov.br/ccivil_03/leis/l9279.htm)

## Sequência de publicação e registro da V1

1. Conferir a autorização dos materiais e o escopo comercial Vercel. Identificar o projeto dedicado pelo ID e verificar os domínios, a integração Git e a configuração de produção.
2. Para sincronizar, concluir a verificação administrativa e confirmar que o push da branch fica livre de publicação automática. O preparo do pacote manual pode partir do commit local aprovado.
3. Preparar o Preview pelos [nove blocos PowerShell 5.1](DEPLOY_VERCEL_POWERSHELL.md). Em projeto vazio, o primeiro deploy é tratado como Production pela Vercel. O roteiro bloqueia o envio da V1 até confirmar uma inicialização segura. No Preview, verificar a [matriz online](CHECKLIST_PRE_DEPLOY.md), inclusive Safari e aparelhos físicos quando disponíveis. [Primeiro deploy na Vercel](https://vercel.com/docs/cli/deploy#prod)
4. Após a aprovação do Preview, validar uma candidata no ambiente Production sem atribuir domínios. Promover somente a candidata aprovada e verificar o domínio final. Guardar o ID ou URL única e o SHA do Production anterior para rollback, quando existir. Um primeiro lançamento sem deployment anterior não tem alvo para rollback.
5. Após validar a publicação definitiva, registrar `v1.0.0` no commit publicado. Guardar o SHA, projeto, URL pública, URL única do deployment, data de aprovação e alvo de rollback. A sessão da Fase 06 encerra antes desse registro.

A consulta de uso começou com 100% restantes na janela de cinco horas e 88% na semanal. Os cortes desta fase foram 50% e 60%, respectivamente.
