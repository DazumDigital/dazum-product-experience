# Checklist pré-deploy | Dazum Product Experience

**Estado em 02/12/2026.** A Dazum aprovou a Fase 05B e publicou a V1. A validação final online, as condições de uso comercial e a tag `v1.0.0` seguem pendentes. A integração automática está habilitada na branch de produção. [Registro da V1](RETOMADA_FASE_06.md) · [Roteiro PowerShell](DEPLOY_VERCEL_POWERSHELL.md)

## Build e execução

- [x] Aplicação Next.js `16.4.6` com App Router e Node.js `>=20.9.0` no `package.json`. O lockfile v3 confere com as 7 dependências de produção e 9 de desenvolvimento declaradas. A verificação no Windows usou Node.js `24.21.0` e npm `11.19.0`.
- [x] `npm run typecheck`, `npm run lint` e `npm run build -- --webpack` passaram na revisão final da Fase 05B. A produção local na porta 3002 respondeu HTTP 200 em `/` (`text/html`), `/icon` (`image/png`) e nos três WebP (`image/webp`).
- [x] `npm audit --omit=dev` retornou zero vulnerabilidades registradas para as dependências de produção consultadas. A consulta usou a CA do sistema. A prévia de desenvolvimento na porta 3001 respondeu HTTP 200.
- [x] A página principal define título, descrição e idioma `pt-BR`. O favicon é gerado por `app/icon.tsx`. O layout usa fontes empacotadas localmente. As 55 referências internas verificadas, incluindo as três fotos em `/produto/`, corresponderam aos arquivos com a capitalização exata.
- [x] Inspeção do código da aplicação encontrou apenas referências a `NODE_ENV`, fornecido pelo framework. A montagem do Cinematic Studio está condicionada ao modo de desenvolvimento. O nome do painel e seu módulo de importação não apareceram nos HTML e JS públicos inspecionados na compilação local.
- [x] Pacote limpo do SHA aprovado `3065b03` passou em `npm ci`, Webpack, ESLint e TypeScript no Docker Linux com Node.js 24.23.0 e npm 11.21.3. Em Windows, a inspeção pontual de 3002 passou em 1440×900, 390×844 e 320×735, com WebGL, recursos estáticos e nenhuma falha de console ou rede. Sem URL pública apontando para localhost.
- [x] O build remoto da V1 passou com o preset Next.js, Node.js 24.x, `npm ci`, `npm run build -- --webpack` e diretório de saída padrão.
- [ ] Decidir e verificar metadados de compartilhamento para o domínio definitivo. O projeto já fornece título e descrição. Open Graph e imagem social próprias seguem em aberto.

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
- [x] Para a publicação, o usuário preparou o pacote a partir de uma cópia limpa de `a1a489e0a13a043051e68457f774199a9122d9b0` via `git archive`. Referências não rastreadas e configurações locais permaneceram no checkout.
- [ ] Registrar as condições de uso comercial dos três WebP públicos e da marca Stanley. Os três WebP correspondem por SHA-256 aos anexos iniciais. A foto frontal fornece o logotipo do modelo. As fotos próprias e frames da Fase 05 ficaram fora dos assets públicos.

## Encerramento da publicação

- [x] `git ls-remote` confirmou `a1a489e0a13a043051e68457f774199a9122d9b0` em `feature/fase-03b-cinematic-experience`. A divergência de commits é `0/0`. A integração automática está habilitada. Novos pushes na branch de produção exigem autorização.
- [x] O usuário promoveu o deployment `dpl_GqsqPVa4EFfkWrLEcXuqjTtvWXC7`. Na consulta autenticada, a integração Vercel confirmou `READY`, domínio associado, HTTP 200 para a página e os três WebP, vitrine e ficha técnica no HTML, nenhuma ocorrência do Cinematic Studio no HTML e nenhum erro nos 30 minutos de logs consultados. [URL definitiva](https://dazum-product-experience.vercel.app/)
- [x] Acesso anônimo confirmado em 03/12/2026. Página, favicon e três WebP responderam HTTP 200. Em perfil limpo do Chrome, a vitrine iniciou em WebGL, respondeu ao teclado e atingiu zoom de 135%, sem erros JavaScript no teste.
- [ ] Validar no domínio definitivo Hero, scroll, quente/frio, *Inside the Transit*, reconstrução, fallback e vitrine 360°. Conferir giro, zoom, auto-rotação, restauração e hotspots Tampa, Aro e Corpo por mouse, teclado e toque. Conferir responsividade, console e recursos estáticos. Incluir Safari e aparelhos físicos.
- [ ] Regularizar o plano antes do uso comercial. A publicação está no Hobby, que a Vercel restringe a uso pessoal e não comercial. [Política comercial da Vercel](https://vercel.com/docs/limits/fair-use-guidelines#commercial-usage)
- [ ] Após aprovação final online, criar a tag anotada `v1.0.0` no SHA efetivamente publicado. O SHA, o deployment e o domínio estão registrados na retomada como referência para futuro rollback. [Registro da tag e do rollback](RETOMADA_FASE_06.md#registro-preparado-para-v100)
