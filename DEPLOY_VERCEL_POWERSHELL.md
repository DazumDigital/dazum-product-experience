# Publicação manual na Vercel com PowerShell

Este roteiro foi preparado localmente na Fase 05B. Antes de executar qualquer etapa remota que altere estado, confirme a autorização específica da Dazum. Vinculação, Preview, deploy Production sem domínio, promoção e rollback exigem decisões independentes. Rode os blocos em ordem, na mesma sessão do PowerShell, parando nos pontos de conferência indicados.

Antes de sincronizar com o GitHub, confirme no painel da Vercel quais projetos estão conectados ao repositório e quais branches disparam deployments. Confira também as Actions, Apps e webhooks com acesso administrativo no GitHub. A integração Git da Vercel pode criar deployments a cada push, inclusive na branch de desenvolvimento. Se a ausência de gatilhos para a branch não puder ser comprovada, mantenha os commits locais. [Integração Vercel e GitHub](https://vercel.com/docs/git/vercel-for-github)

## 1. Conferência local

Compare o SHA exibido com o commit aprovado pela Dazum. Mantenha o checkout utilizado para publicação limpo. Se houver originais ou outras referências locais, preserve-as no diretório de trabalho e ajuste o caminho da primeira linha para um checkout dedicado da branch e do commit aprovado.

```powershell
Set-Location -LiteralPath 'C:\Cristiano\dazum-product -experience' -ErrorAction Stop
$originUrl = git remote get-url origin
if ($LASTEXITCODE -ne 0 -or $originUrl -ne 'https://github.com/DazumDigital/dazum-product-experience.git') {
    throw 'Confirme a URL do repositório oficial antes de continuar.'
}
$originUrl
git status --short --branch
git status --short --ignored
$branch = git branch --show-current
if ($LASTEXITCODE -ne 0 -or $branch -ne 'feature/fase-03b-cinematic-experience') {
    throw 'Confirme a branch de desenvolvimento antes de continuar.'
}
$releaseCommit = git rev-parse HEAD
if ($LASTEXITCODE -ne 0) { throw 'Falha ao identificar HEAD.' }
git log -1 --format='%H %s'
$pendingFiles = git status --porcelain --untracked-files=all
if ($LASTEXITCODE -ne 0 -or $pendingFiles) { throw 'O checkout tem alterações ou arquivos locais pendentes.' }
node --version
npm.cmd --version
```

## 2. Build de produção

Execute com Node.js 24.x, a mesma versão principal usada na validação local. O projeto declara Node.js `>=20.9.0`. Use o Webpack para reproduzir o build de validação desta fase. [Versões Node.js na Vercel](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions)

```powershell
npm.cmd ci
if ($LASTEXITCODE -ne 0) { throw 'Falha na instalação pelo package-lock.json.' }
npm.cmd run typecheck
if ($LASTEXITCODE -ne 0) { throw 'Falha no TypeScript.' }
npm.cmd run lint
if ($LASTEXITCODE -ne 0) { throw 'Falha no lint.' }
npm.cmd run build -- --webpack
if ($LASTEXITCODE -ne 0) { throw 'Falha no build Webpack.' }
```

## 3. Validação local na porta 3002

A produção local usa a porta 3002. Com o servidor ativo, abra `http://127.0.0.1:3002/` e execute a matriz da seção 7 no navegador. Confira a ausência do Cinematic Studio, o favicon e as fotos. Encerre o servidor com `Ctrl+C` após a conferência e prossiga no mesmo terminal.

```powershell
npm.cmd run start -- --hostname 127.0.0.1 --port 3002
```

## 4. Vercel CLI e autenticação

Execute as linhas de instalação e atualização comentadas apenas quando necessárias. Faça login de forma interativa apenas se `whoami` indicar ausência de sessão. Confirme a identidade retornada e conclua eventual SSO com a conta autorizada. [Vercel CLI](https://vercel.com/docs/cli)

```powershell
Get-Command vercel.cmd -ErrorAction SilentlyContinue
# Se estiver ausente ou a versão precisar ser atualizada
# npm.cmd install --global vercel@latest
vercel.cmd --version
vercel.cmd whoami
# Se precisar autenticar
# vercel.cmd login
# vercel.cmd whoami
```

## 5. Identificação e vinculação do projeto

Localize a equipe correta pelo slug e um projeto já existente pelo nome e ID. Compare o retorno de `inspect` com o painel. Se o projeto correto estiver ausente ou houver dúvida, interrompa esta etapa. Confira o diretório raiz, framework Next.js, versão de Node, comandos de instalação/build, proteção de Preview, ambientes, integração Git e domínio atual. Para reproduzir a validação Webpack em nuvem, confirme se o comando de build do projeto será `npm run build -- --webpack` em uma ação autorizada à parte. O comando padrão do repositório é `next build`. [Ver projetos](https://vercel.com/docs/cli/project), [Vincular diretório](https://vercel.com/docs/cli/link), [Configurações de projeto](https://vercel.com/docs/project-configuration/project-settings)

A preparação local abaixo extrai somente os caminhos de execução do commit aprovado para um diretório temporário. Revise a lista e as exclusões do [checklist](CHECKLIST_PRE_DEPLOY.md). Se um futuro release precisar de outro caminho, revise a lista antes de prosseguir. O pacote tem o SHA de origem registrado na sessão e fica separado do Git. Para esta publicação manual, confirme que o projeto não depende de variáveis ou domínios de Preview específicos de uma branch. [Metadados do CLI e associação a branches](https://vercel.com/docs/cli/deploy#meta)

As linhas de vinculação ficam comentadas até a autorização expressa. Execute-as individualmente, interrompendo qualquer opção de criar projeto ou conectar o GitHub.

```powershell
$releasePaths = @('app', 'components', 'lib', 'public', 'package.json', 'package-lock.json', 'tsconfig.json', 'postcss.config.mjs', 'eslint.config.mjs')
$releaseManifest = @(git ls-tree -r --name-only $releaseCommit -- @releasePaths)
if ($LASTEXITCODE -ne 0 -or -not $releaseManifest) { throw 'Falha ao listar os arquivos versionados de execução.' }
$releaseManifest
if ($releaseManifest -match '(?i)(^|/)(\.env[^/]*|\.npmrc|node_modules|recovery|screenshots|\.next)(/|$)|\.(zip|mov|log|tmp|bak|pem|key|p12)$') {
    throw 'Revise os caminhos privados encontrados no pacote.'
}
$releaseRoot = Join-Path ([IO.Path]::GetTempPath()) "dazum-release-$([Guid]::NewGuid().ToString('N'))"
$releaseSource = Join-Path $releaseRoot 'source'
$releaseArchive = Join-Path $releaseRoot 'source.zip'
New-Item -ItemType Directory -Path $releaseRoot -ErrorAction Stop | Out-Null
git archive --format=zip "--output=$releaseArchive" $releaseCommit -- @releasePaths
if ($LASTEXITCODE -ne 0) { throw 'Falha ao extrair o commit de publicação.' }
Expand-Archive -LiteralPath $releaseArchive -DestinationPath $releaseSource -ErrorAction Stop

function Assert-DazumReleaseFiles {
    $files = Get-ChildItem -LiteralPath $releaseSource -Recurse -File -Force -ErrorAction Stop
    $actual = @($files | ForEach-Object { $_.FullName.Substring($releaseSource.Length + 1).Replace('\', '/') } |
        Where-Object { $_ -notlike '.vercel/*' })
    if (Compare-Object -ReferenceObject $releaseManifest -DifferenceObject $actual -CaseSensitive) {
        throw 'O pacote contém caminhos diferentes do manifesto aprovado.'
    }
}

Assert-DazumReleaseFiles
vercel.cmd teams list
if ($LASTEXITCODE -ne 0) { throw 'Falha ao listar as equipes.' }
$dazumScope = Read-Host 'Slug confirmado da equipe Dazum'
if (-not $dazumScope) { throw 'O slug da equipe é obrigatório.' }
vercel.cmd project ls --scope $dazumScope
if ($LASTEXITCODE -ne 0) { throw 'Falha ao listar projetos no escopo selecionado.' }
$dazumProject = Read-Host 'Nome do projeto existente confirmado no painel'
if (-not $dazumProject) { throw 'O nome do projeto é obrigatório.' }
vercel.cmd project inspect $dazumProject --scope $dazumScope
if ($LASTEXITCODE -ne 0) { throw 'Projeto não confirmado. Interrompa a vinculação.' }
# vercel.cmd link --cwd $releaseSource --project $dazumProject --scope $dazumScope
# vercel.cmd project inspect --cwd $releaseSource --scope $dazumScope --non-interactive
```

## 6. Deploy Preview

Execute após autorização explícita de Preview, usando o pacote limpo vinculado ao projeto correto. Revise o conteúdo pelo [checklist](CHECKLIST_PRE_DEPLOY.md). Confira o projeto e o SHA antes de rodar a linha de deploy. Copie a URL única apresentada pelo CLI e confirme a disponibilidade `READY` e o ambiente Preview em `inspect`. Preserve a proteção de acesso definida pela equipe. [CLI de deploy](https://vercel.com/docs/cli/deploy), [Inspeção](https://vercel.com/docs/cli/inspect)

```powershell
if (-not $dazumScope -or -not $dazumProject -or -not $releaseCommit -or -not $releaseSource) {
    throw 'Conclua as conferências de repositório e projeto no mesmo terminal.'
}
if ((git rev-parse HEAD) -ne $releaseCommit -or (git status --porcelain --untracked-files=all)) {
    throw 'Confirme o SHA e a limpeza do checkout.'
}
Assert-DazumReleaseFiles
vercel.cmd project inspect --cwd $releaseSource --scope $dazumScope --non-interactive
if ($LASTEXITCODE -ne 0) { throw 'O projeto vinculado não foi confirmado.' }
vercel.cmd deploy --cwd $releaseSource --environment=preview --scope $dazumScope --project $dazumProject --meta "dazumGitSha=$releaseCommit"
if ($LASTEXITCODE -ne 0) { throw 'Falha no deploy Preview.' }
$previewUrl = Read-Host 'URL HTTPS única do Preview informada pelo CLI'
if ($previewUrl -notmatch '^https://[A-Za-z0-9.-]+\.vercel\.app/?$') { throw 'Confira a URL única do Preview.' }
vercel.cmd inspect $previewUrl --wait --timeout=5m --scope $dazumScope
if ($LASTEXITCODE -ne 0) { throw 'O Preview requer investigação.' }
```

## 7. Validação online

Abra a URL única após confirmar projeto, commit, ambiente e status do deploy. Use a sessão autorizada no navegador se houver proteção de acesso. Registre a URL, o SHA, os navegadores, os dispositivos e o resultado de cada teste. [Proteção de deploys](https://vercel.com/docs/deployment-protection)

```powershell
if ($previewUrl -notmatch '^https://[A-Za-z0-9.-]+\.vercel\.app/?$') { throw 'Confirme a URL de Preview.' }
Start-Process $previewUrl
```

- Examine Hero, rolagem progressiva e reversa, fotografia para 3D, transição quente/frio, interior e reconstrução.
- Na vitrine 360°, alterne giro, zoom, auto-rotação, restauração e hotspots de Tampa, Corpo e Aro. Após cada ação, retome giro por mouse, toque e teclado. Verifique pinça, cancelamento do toque, gesto vertical da página e movimento reduzido.
- Confira respostas das imagens, fontes e scripts, fallback sem WebGL, visibilidade do Cinematic Studio, console e hidratação. Em desktop e mobile físicos, registre tempos de frame e carregamento com DevTools. Identifique GPU física ou emulada e separe essa evidência.

## 8. Deploy Production

Preview usa a configuração do ambiente Preview e tem URL de validação própria. A etapa abaixo cria um deploy real no ambiente Production e preserva a atribuição atual dos domínios. Antes de executar, confirme a autorização de Production e registre o SHA e a URL única da produção válida no painel, se houver. Depois do deploy, repita a matriz da seção 7 na URL única da candidata e confira `READY`, ambiente Production e projeto. [Fluxo de produção em duas etapas](https://vercel.com/docs/deployments/promoting-a-deployment), [Opção `--skip-domain`](https://vercel.com/docs/cli/deploy#skip-domain)

A promoção final fica comentada. Após validar a candidata e receber autorização específica para a entrada em produção, execute a última linha no mesmo terminal. Ela atribui os domínios configurados ao build validado. Verifique o domínio de produção e os logs imediatamente depois. [Promover via CLI](https://vercel.com/docs/cli/promote)

```powershell
if (-not $dazumScope -or -not $dazumProject -or -not $releaseCommit -or -not $releaseSource) {
    throw 'Conclua as conferências de repositório e projeto no mesmo terminal.'
}
if ((git rev-parse HEAD) -ne $releaseCommit -or (git status --porcelain --untracked-files=all)) {
    throw 'Confirme o SHA validado e a limpeza do checkout.'
}
Assert-DazumReleaseFiles
vercel.cmd project inspect --cwd $releaseSource --scope $dazumScope --non-interactive
if ($LASTEXITCODE -ne 0) { throw 'O projeto vinculado não foi confirmado.' }
vercel.cmd deploy --cwd $releaseSource --prod --skip-domain --scope $dazumScope --project $dazumProject --meta "dazumGitSha=$releaseCommit"
if ($LASTEXITCODE -ne 0) { throw 'Falha ao preparar o deploy Production.' }
$prodCandidateUrl = Read-Host 'URL HTTPS única do deploy Production recém-preparado'
if ($prodCandidateUrl -notmatch '^https://[A-Za-z0-9.-]+\.vercel\.app/?$') { throw 'Confira a URL única da candidata.' }
vercel.cmd inspect $prodCandidateUrl --wait --timeout=5m --scope $dazumScope
if ($LASTEXITCODE -ne 0) { throw 'A candidata precisa de investigação.' }
Start-Process $prodCandidateUrl
# vercel.cmd promote $prodCandidateUrl --scope $dazumScope
```

## 9. Rollback

Identifique no painel do projeto a última versão válida que serviu Production. Confira ambiente, URL única, status e SHA com o registro feito antes da promoção. Em Hobby, o rollback fica restrito ao deploy de produção imediatamente anterior. Se ainda não houver uma versão de produção elegível, interrompa o roteiro. A Vercel reaponta os domínios para o build existente e desativa a atribuição automática após rollback. Verifique qual build serve o domínio antes de qualquer promoção posterior. [Rollback via CLI](https://vercel.com/docs/cli/rollback), [Limites do Instant Rollback](https://vercel.com/docs/instant-rollback)

A linha de rollback fica comentada até autorização explícita. Após executá-la individualmente, confira o domínio, o fluxo crítico e o status de rollback.

```powershell
if (-not $dazumScope -or -not $dazumProject) { throw 'Confirme o projeto e a equipe.' }
$previousProdUrl = Read-Host 'URL HTTPS única da última Production válida e elegível'
if ($previousProdUrl -notmatch '^https://[A-Za-z0-9.-]+\.vercel\.app/?$') { throw 'Confira a URL única da versão anterior.' }
vercel.cmd inspect $previousProdUrl --scope $dazumScope
if ($LASTEXITCODE -ne 0) { throw 'A versão anterior não foi confirmada.' }
# vercel.cmd rollback $previousProdUrl --scope $dazumScope
# vercel.cmd rollback status $dazumProject --scope $dazumScope
```
