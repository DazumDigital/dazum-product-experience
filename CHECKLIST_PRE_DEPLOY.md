# Checklist pré-deploy | Dazum Product Experience

**Estado da Fase 06.** A Dazum aprovou a Fase 05B. A verificação técnica local passou em Windows e Linux. A publicação depende de um projeto Vercel em escopo comercial, da verificação dos direitos dos materiais e da aprovação do Preview. O push depende da conferência dos gatilhos Git. [Retomada da Fase 06](RETOMADA_FASE_06.md) · [Roteiro PowerShell](DEPLOY_VERCEL_POWERSHELL.md)

## Build e execução

- [x] Aplicação Next.js `16.4.6` com App Router e Node.js `>=20.9.0` no `package.json`. O lockfile v3 confere com as 7 dependências de produção e 9 de desenvolvimento declaradas. A verificação no Windows usou Node.js `24.21.0` e npm `11.19.0`.
- [x] `npm run typecheck`, `npm run lint` e `npm run build -- --webpack` passaram na revisão final da Fase 05B. A produção local na porta 3002 respondeu HTTP 200 em `/` (`text/html`), `/icon` (`image/png`) e nos três WebP (`image/webp`).
- [x] `npm audit --omit=dev` retornou zero vulnerabilidades registradas para as dependências de produção consultadas. A consulta usou a CA do sistema. A prévia de desenvolvimento na porta 3001 respondeu HTTP 200.
- [x] A página principal define título, descrição e idioma `pt-BR`. O favicon é gerado por `app/icon.tsx`. O layout usa fontes empacotadas localmente. As 55 referências internas verificadas, incluindo as três fotos em `/produto/`, corresponderam aos arquivos com a capitalização exata.
- [x] Inspeção do código da aplicação encontrou apenas referências a `NODE_ENV`, fornecido pelo framework. A montagem do Cinematic Studio está condicionada ao modo de desenvolvimento. O nome do painel e seu módulo de importação não apareceram nos HTML e JS públicos inspecionados na compilação local.
- [x] Pacote limpo do SHA aprovado `3065b03` passou em `npm ci`, Webpack, ESLint e TypeScript no Docker Linux com Node.js 24.23.0 e npm 11.21.3. Em Windows, a inspeção pontual de 3002 passou em 1440×900, 390×844 e 320×735, com WebGL, recursos estáticos e nenhuma falha de console ou rede. Sem URL pública apontando para localhost.
- [ ] Conferir no projeto remoto o preset Next.js, diretório raiz, Node.js 24.x e comandos de instalação e build. Para reproduzir o build Webpack validado, o comando é `npm run build -- --webpack`. Conferir o build na Vercel durante o Preview. [Configurações do projeto](https://vercel.com/docs/project-configuration/project-settings)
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
- [x] A etapa local de empacotamento foi executada sobre o SHA aprovado `3065b03`. Extraiu 40 arquivos e a lista extraída correspondeu ao manifesto Git, com distinção de maiúsculas e minúsculas.
- [ ] Antes de qualquer envio, conferir `git status --short --ignored`, `git ls-files` e o pacote a partir de um checkout limpo. Validar que scripts/metadata de build, `app/`, `components/`, `lib/`, `public/produto/`, `package.json` e `package-lock.json` estão presentes. Excluir fotos originais de modelagem, MOVs, ZIPs, capturas, backups, logs, arquivos de ambiente e documentação interna do pacote.
- [ ] Inspecionar a lista de `git archive` no Bloco 5 do roteiro antes de usar o CLI. O diretório de envio dedicado contém só os caminhos autorizados do commit. O CLI tem exclusão própria para `.vercel/`, que guarda a vinculação local. `.vercelignore` seria necessária se o envio partisse de um checkout amplo com arquivos extras a excluir. O preset Next.js cobre a arquitetura atual. [Exclusões da Vercel](https://vercel.com/docs/deployments/vercel-ignore), [Exclusões padrão do CLI](https://vercel.com/docs/builds/build-features#ignored-files-and-folders)
- [ ] Registrar as condições de uso comercial dos três WebP públicos e da marca Stanley. Os três WebP correspondem por SHA-256 aos anexos iniciais. A foto frontal fornece o logotipo do modelo. As fotos próprias e frames da Fase 05 ficaram fora dos assets públicos.

## Segurança da sincronização e publicação

- [x] No escopo Vercel acessível, `dazum-digital`, nenhum dos 17 projetos ligados ao Git usa este repositório. Consultas por nome, URL e ID do repositório retornaram sem associação. A App Vercel está instalada no GitHub `DazumDigital` e enxerga o repositório.
- [x] `git ls-remote` confirmou `04f9175` e que `feature/fase-03b-cinematic-experience` é a branch padrão. A API pública retornou zero workflows, execuções, deploys e checks consultados. A inspeção administrativa de Apps e webhooks ficou sem acesso.
- [ ] Confirmar nos escopos Vercel e GitHub relevantes os projetos vinculados, Apps, webhooks e Actions que poderiam iniciar build por push. Caso exista gatilho para a branch, confirmar sua desativação antes do envio. Os commits ficam locais enquanto faltar essa confirmação. [Comportamento padrão da integração GitHub](https://vercel.com/docs/git/vercel-for-github)
- [ ] A Dazum aprovou a produção local. Confirmar a conta, o ID do projeto e o domínio para publicação. O escopo encontrado é Hobby. Para o lançamento comercial, selecionar um escopo Pro ou Enterprise e um projeto dedicado com Git desconectado para o fluxo manual. [Política comercial da Vercel](https://vercel.com/docs/limits/fair-use-guidelines#commercial-usage)
- [ ] Confirmar que o projeto dedicado já tem uma inicialização em Production. A Vercel trata o primeiro deploy de um projeto vazio como Production. O Bloco 06 impede o envio da V1 como primeiro deploy e documenta a alternativa de inicialização protegida. [Primeiro deploy](https://vercel.com/docs/cli/deploy#prod)
- [ ] Em Preview autorizado, verificar Hero, rolagem reversa, transição para WebGL, seção quente/frio, reconstrução e fallback. Na vitrine, verificar giro, zoom, auto-rotação, restauração e hotspots de Tampa, Corpo e Aro. Repetir o giro após cada ação por mouse, teclado e toque. Conferir uso vertical da página, movimento reduzido, responsividade, falhas de assets e erros de hidratação. Medir a performance em navegadores e aparelhos representativos e registrar quais usaram GPU física ou emulada.
- [ ] Com Production autorizada, validar a URL única criada com `--skip-domain` antes de promover. Registrar URL e SHA da última versão válida para rollback, se houver. Conferir no domínio final o SHA servido e repetir o teste funcional após promoção. [Promoção](https://vercel.com/docs/deployments/promoting-a-deployment), [Rollback](https://vercel.com/docs/instant-rollback)
- [ ] Após publicar e validar a V1, registrar `v1.0.0` no SHA efetivamente publicado, com o domínio, URL única e condição de rollback.
