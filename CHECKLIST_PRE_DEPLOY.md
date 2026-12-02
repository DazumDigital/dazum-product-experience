# Checklist pré-deploy | Dazum Product Experience

**Estado da Fase 05B** — build e verificação local, com publicação pendente de validação funcional pela Dazum, comprovação dos gatilhos Git, revisão dos direitos de uso e autorização expressa. O [roteiro PowerShell](DEPLOY_VERCEL_POWERSHELL.md) contém os comandos para uma execução futura.

## Build e execução

- [x] Aplicação Next.js `16.4.6` com App Router e Node.js `>=20.9.0` no `package.json`. O lockfile v3 confere com as 7 dependências de produção e 9 de desenvolvimento declaradas. A verificação no Windows usou Node.js `24.21.0` e npm `11.19.0`.
- [x] `npm run typecheck`, `npm run lint` e `npm run build -- --webpack` passaram na revisão final da Fase 05B. A produção local na porta 3002 respondeu HTTP 200 em `/` (`text/html`), `/icon` (`image/png`) e nos três WebP (`image/webp`).
- [x] `npm audit --omit=dev` retornou zero vulnerabilidades registradas para as dependências de produção consultadas. A consulta usou a CA do sistema. A prévia de desenvolvimento na porta 3001 respondeu HTTP 200.
- [x] A página principal define título, descrição e idioma `pt-BR`. O favicon é gerado por `app/icon.tsx`. O layout usa fontes empacotadas localmente. As 55 referências internas verificadas, incluindo as três fotos em `/produto/`, corresponderam aos arquivos com a capitalização exata.
- [x] Inspeção do código da aplicação encontrou apenas referências a `NODE_ENV`, fornecido pelo framework. A montagem do Cinematic Studio está condicionada ao modo de desenvolvimento. O nome do painel e seu módulo de importação não apareceram nos HTML e JS públicos inspecionados na compilação local.
- [ ] Reproduzir a validação a partir do SHA de publicação em checkout limpo e executar `npm ci`, TypeScript, lint, Webpack e teste local com `next start` na porta 3002. Conferir o Console e a aba Network com cache desabilitado.
- [ ] Conferir no projeto remoto o preset Next.js, diretório raiz, Node.js 24.x e comandos de instalação/build. Se a Dazum optar por reproduzir o build Webpack na Vercel, o comando correspondente é `npm run build -- --webpack`. Verificar que o build remoto Linux resolve imports e arquivos com distinção de maiúsculas e minúsculas. Neste host, a engine Docker estava inacessível e a validação Linux ficou pendente. [Configurações do projeto](https://vercel.com/docs/project-configuration/project-settings)
- [ ] Confirmar a configuração dos ambientes Preview e Production no projeto aprovado, sem copiar ou expor credenciais. Depois de definir a URL oficial, decidir e verificar metadados de compartilhamento. O projeto já fornece título e descrição e ainda carece de configuração explícita de Open Graph e imagem social próprias.

## Assets, bundle e pacote

| Foto em `public/produto/` | Bytes |
| --- | ---: |
| `frente.webp` | 11.506 |
| `perfil.webp` | 9.516 |
| `tampa.webp` | 22.112 |
| Total | 43.134 |

- [x] O build Webpack final gerou 1.871.761 bytes brutos em `.next/static`. O JS e CSS referenciados pelo HTML inicial somaram 651.424 bytes brutos e 199.011 bytes com gzip local. A transferência de rede ainda precisa ser medida no Preview. O manifesto do build lista carregamento dinâmico para a timeline, o estúdio 3D e a interação 360°.
- [x] A revisão de caminhos versionados identificou os três WebP usados pela página e o lockfile. Os três `1500-basecampfood-*.webp` na raiz são referências locais. A lista versionada revisada não inclui ZIPs, MOVs, `.env*`, arquivos de chaves, `node_modules` ou builds. A revisão de caminhos não substitui a inspeção de conteúdo e histórico por segredos.
- [x] A etapa local de empacotamento foi executada sobre o SHA de base `04f9175`. Extraiu 40 arquivos e a lista extraída correspondeu ao manifesto Git, com distinção de maiúsculas e minúsculas.
- [ ] Antes de qualquer envio, conferir `git status --short --ignored`, `git ls-files` e o pacote a partir de um checkout limpo. Validar que scripts/metadata de build, `app/`, `components/`, `lib/`, `public/produto/`, `package.json` e `package-lock.json` estão presentes. Excluir fotos originais de modelagem, MOVs, ZIPs, capturas, backups, logs, arquivos de ambiente e documentação interna do pacote.
- [ ] Inspecionar a lista de `git archive` no Bloco 5 do roteiro antes de usar o CLI. O diretório de envio dedicado contém só os caminhos autorizados do commit. O CLI tem exclusão própria para `.vercel/`, que guarda a vinculação local. `.vercelignore` seria necessária se o envio partisse de um checkout amplo com arquivos extras a excluir. O preset Next.js cobre a arquitetura atual. [Exclusões da Vercel](https://vercel.com/docs/deployments/vercel-ignore), [Exclusões padrão do CLI](https://vercel.com/docs/builds/build-features#ignored-files-and-folders)
- [ ] Registrar autorização comercial para publicação das fotos, frames, texturas, marca e logotipo Stanley utilizados na experiência. Identificar material aprovado pela Dazum e conservar a comprovação junto à revisão da publicação.

## Segurança da sincronização e publicação

- [x] Consulta de leitura em 02/12/2026. A equipe Vercel `dazum-digital` não retornou projeto para a URL GitHub oficial filtrada nem deployment para a branch `feature/fase-03b-cinematic-experience`. A consulta direta do nome `dazum-product-experience` retornou `404` no escopo da equipe e no escopo padrão da conta conectada. Esses resultados cobrem os escopos consultados. O conector GitHub retornou `USER_NOT_LOGGED_IN` para este repositório.
- [x] A consulta autenticada `git ls-remote` confirmou `04f9175` na branch oficial de desenvolvimento. O acesso às refs Git permite leitura dos commits e a confirmação de Apps, webhooks e deploys exige acesso administrativo.
- [ ] Confirmar, com acesso administrativo à Vercel e a `DazumDigital/dazum-product-experience`, todos os vínculos aplicáveis a esse repositório e à branch. Conferir também Settings › Webhooks, Apps instalados na organização, Actions e integrações que podem iniciar build por push. Registrar a confirmação antes de retomar a sincronização. Enquanto a prova estiver pendente, os commits ficam locais. [Comportamento padrão da integração GitHub](https://vercel.com/docs/git/vercel-for-github)
- [ ] Dazum validar a vitrine 360° na produção local. Registrar SHA aprovado, equipe, projeto, conta e hostname desejado. Obter autorização expressa antes de criar ou vincular projeto, enviar Preview, criar candidata Production, promover ou reverter um deployment.
- [ ] Em Preview autorizado, verificar Hero, rolagem reversa, transição para WebGL, seção quente/frio, reconstrução e fallback. Na vitrine, verificar giro, zoom, auto-rotação, restauração e hotspots de Tampa, Corpo e Aro. Repetir o giro após cada ação por mouse, teclado e toque. Conferir uso vertical da página, movimento reduzido, responsividade, falhas de assets e erros de hidratação. Medir a performance em navegadores e aparelhos representativos e registrar quais usaram GPU física ou emulada.
- [ ] Com Production autorizada, validar a URL única criada com `--skip-domain` antes de promover. Registrar URL e SHA da última versão válida para rollback, se houver. Conferir no domínio final o SHA servido e repetir o teste funcional após promoção. [Promoção](https://vercel.com/docs/deployments/promoting-a-deployment), [Rollback](https://vercel.com/docs/instant-rollback)
