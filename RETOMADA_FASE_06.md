# Retomada da Fase 06 | V1 publicada em 02/12/2026

## Versão aprovada

A Dazum aprovou as animações, as transições e a vitrine 360° da Fase 05B após validação visual e funcional. O build local de referência usou `3065b03fa62cf653d6b92761701d90b9b701d6af`, que inclui a recuperação WebGL de `53cdc765928d2df719a5e138146a1ab841d60c5d`. O pacote efetivamente publicado foi extraído de `a1a489e0a13a043051e68457f774199a9122d9b0`. [Verificações da Fase 05B](RETOMADA_FASE_05B.md)

## Publicação da V1

| Campo | Registro |
| --- | --- |
| Data | 02/12/2026 |
| Repositório | [DazumDigital/dazum-product-experience](https://github.com/DazumDigital/dazum-product-experience) |
| Branch de produção | `feature/fase-03b-cinematic-experience` |
| SHA do pacote | `a1a489e0a13a043051e68457f774199a9122d9b0` |
| Equipe e projeto Vercel | `dazum-digital` / `dazum-product-experience` |
| Plano | Hobby |
| Runtime | Next.js, Node.js 24.x |
| Instalação e build | `npm ci` e `npm run build -- --webpack` |
| Saída | Padrão Next.js |
| Integração GitHub | Automática, habilitada |
| Deployment | `dpl_GqsqPVa4EFfkWrLEcXuqjTtvWXC7` |
| URL definitiva | [Dazum Product Experience](https://dazum-product-experience.vercel.app/) |

O usuário preparou uma cópia limpa via `git archive`, executou `vercel deploy --prod --skip-domain` no Windows PowerShell 5.1 e promoveu a candidata ao domínio definitivo após o build remoto.

### Validação pós-publicação

- A integração Vercel reportou status `READY` e associação do domínio definitivo ao deployment registrado.
- Em consulta autenticada, a página e os três WebP retornaram HTTP 200. A inspeção do HTML identificou a estrutura da vitrine 360°, os controles Tampa, Aro e Corpo e a ficha técnica. A busca pelo Cinematic Studio retornou zero ocorrências no HTML inspecionado.
- A consulta de logs dos 30 minutos verificados retornou zero erros.
- Em 03/12/2026, uma consulta sem autenticação retornou HTTP 200 na página, no favicon e nos três WebP. Um perfil limpo do Chrome também confirmou acesso, WebGL da vitrine, rotação por teclado e zoom de 135%, sem cookies ou erros JavaScript no teste. Permanecem pendentes a aprovação final da versão online, Safari e smartphones físicos. [Matriz de validação](CHECKLIST_PRE_DEPLOY.md)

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

## Git e preservação local

- O usuário enviou os três commits pendentes. O encerramento confirmou `HEAD`, referência local de `origin` e branch no GitHub em `a1a489e0a13a043051e68457f774199a9122d9b0` via Git. A divergência de commits é `0/0`. [Branch de produção no GitHub](https://github.com/DazumDigital/dazum-product-experience/tree/feature/fase-03b-cinematic-experience)
- A Vercel acrescentou localmente `.vercel` e `.env*` ao `.gitignore`. As novas linhas são redundantes com `.vercel/` e `.env*` já presentes. A alteração foi preservada. `git check-ignore` confirmou que os caminhos consultados da configuração Vercel e dos arquivos de ambiente são ignorados.
- As três fotos de referência `1500-basecampfood-*.webp` e o `AGENTS.md` gerado pelo Next continuam não rastreados. As configurações e os arquivos de autenticação ficaram preservados. A documentação de encerramento foi salva localmente. Qualquer novo push na branch de produção exige autorização, pois a integração automática está habilitada.

## Materiais da versão pública

Os três WebP abaixo são idênticos por SHA-256 aos anexos iniciais. O modelo 3D extrai o logotipo da imagem frontal. As fotos e frames próprios da Fase 05 serviram de referência e ficaram fora do pacote público.

| Arquivo público | Anexo original |
| --- | --- |
| `frente.webp` | `D_Q_NP_808601-CBT120136037547_102026-F.webp` |
| `perfil.webp` | `D_Q_NP_718984-CBT120136450185_102026-F.webp` |
| `tampa.webp` | `D_Q_NP_731287-CBT120136586793_102026-F.webp` |

Permanecem pendentes a comprovação de direitos para uso comercial dos WebP e a validação do uso da marca e do logotipo Stanley. As fontes Manrope e Space Grotesk trazem a SIL Open Font License 1.1 nos respectivos pacotes. [Lei de Direitos Autorais](https://www.planalto.gov.br/ccivil_03/leis/l9610.htm) · [Lei da Propriedade Industrial](https://www.planalto.gov.br/ccivil_03/leis/l9279.htm)

A publicação técnica foi concluída no plano Hobby. A Vercel restringe o Hobby a uso pessoal e não comercial. O uso comercial requer Pro ou Enterprise. A regularização segue pendente. [Política de uso comercial da Vercel](https://vercel.com/docs/limits/fair-use-guidelines#commercial-usage)

## Registro preparado para `v1.0.0`

A tag será anotada sobre o SHA publicado após a aprovação final online. A verificação no encerramento encontrou o nome livre no checkout e no GitHub. Reconfirme antes de criar a tag. O envio da tag exige autorização e verificação dos gatilhos. A V1 publicada fica registrada como candidata a referência de rollback para versões futuras. O encerramento não identificou deployment anterior elegível.

```powershell
git tag -a v1.0.0 a1a489e0a13a043051e68457f774199a9122d9b0 -m "Dazum Product Experience v1.0.0"
```

## Planejamento da V2

A V2 será retomada na branch independente `feature/v2-exploded-product-experience` após o encerramento da V1.

| Fase | Direção |
| --- | --- |
| 07 · Exploded Product Experience | Substituir a segunda experiência de scroll por uma apresentação 3D contínua com desmontagem progressiva, movimento independente das peças, identificações técnicas dinâmicas, mudanças de perspectiva, reconstrução e demonstração funcional. Usar o MCP Animorio e o ZIP original da cafeteira como referências técnicas conforme a licença. [Animorio](https://animorio.com/en/animations/espresso-machine-that-comes-apart-in-an-exploded-view-on-scroll/) · [Beebox Studios](https://www.beeboxstudios.com/interactive-demo) |
| 07A · Advanced Hero & Motion | Evoluir animações, microinterações, câmera e iluminação da primeira experiência de scroll, preservando a identidade visual. |
| 07B · 360° Full Product Exploration | Ampliar a exploração vertical, exibir a parte inferior da garrafa e adicionar o hotspot Base, preservando a estabilidade da 05B. |
| 08 · Premium Experience V2 | Integrar as melhorias e avançar em refinamento fotorrealista, otimização, testes e futura publicação. |

Recursos disponíveis para a próxima sessão incluem as 28 skills GreenSock e Emil Kowalski, as seis skills Three.js, o MCP Animorio validado, o código e o componente React da cafeteira, fotos e vídeos reais, Cinematic Studio, GitHub e Vercel. A Lupa AI permanece fora do escopo.

O limite de retomada continua em 50% restantes na janela de cinco horas e 60% na semanal.
