# Publicação manual na Vercel com PowerShell

> Roteiro preservado como referência da preparação. A V1 foi publicada em 02/12/2026 a partir de `a1a489e0a13a043051e68457f774199a9122d9b0`. Consulte o [registro da publicação](RETOMADA_FASE_06.md) para o deployment vigente, as validações pendentes e o comando preparado para a tag. A integração automática já está habilitada na branch de produção. Qualquer novo push ou deploy exige autorização.

Roteiro da Fase 06 para execução manual no Windows PowerShell 5.1. Rode os nove blocos em ordem, na mesma sessão, e confirme o alvo antes de cada operação remota. A Dazum aprova o Preview antes de iniciar Production. Vinculação, Preview, candidata Production, promoção e rollback são operações manuais.

Antes de sincronizar com o GitHub, confirme no painel da Vercel quais projetos estão conectados ao repositório e quais branches disparam deployments. Confira também as Actions, Apps e webhooks com acesso administrativo no GitHub. O `HEAD` remoto confirmado aponta para `feature/fase-03b-cinematic-experience`, e a consulta não retornou `main`. Em caso de projeto conectado, confira a branch de produção na Vercel. Enquanto a ausência de gatilhos para o push não puder ser comprovada, mantenha os commits locais. O fluxo manual usa o SHA local aprovado em um projeto confirmado e pode operar sem integração Git. [Integração Vercel e GitHub](https://vercel.com/docs/git/vercel-for-github)

Antes de enviar o pacote, confirme os direitos de utilização comercial dos três WebP de produção e da marca exibida. A comprovação documental permanece pendente.

## Bloco 01 | Conferência local e Git

O SHA de publicação abaixo é o candidato aprovado e validado em Linux. O bloco exibe também o HEAD atual da branch, que pode incluir os commits de documentação da Fase 06. As três fotos originais de referência e o `AGENTS.md` local gerado pelo Next.js podem permanecer na raiz. O Bloco 05 empacota os arquivos de execução do SHA aprovado.

```powershell
Set-Location -LiteralPath 'C:\Cristiano\dazum-product -experience' -ErrorAction Stop
$originUrl = git remote get-url origin
if ($LASTEXITCODE -ne 0) { throw 'Falha ao consultar a URL de leitura do origin.' }
$originPushUrl = git remote get-url --push origin
if ($LASTEXITCODE -ne 0) { throw 'Falha ao consultar a URL de envio do origin.' }
$officialOrigin = '^https://github\.com/DazumDigital/dazum-product-experience(?:\.git)?$'
if ($originUrl -notmatch $officialOrigin -or $originPushUrl -notmatch $officialOrigin) {
    throw 'Confirme o repositório oficial de leitura e envio antes de continuar.'
}
git remote -v
git status --short --branch
git status --short --ignored
$branch = git branch --show-current
if ($LASTEXITCODE -ne 0 -or $branch -ne 'feature/fase-03b-cinematic-experience') {
    throw 'Confirme a branch de desenvolvimento antes de continuar.'
}
$knownLocalFiles = @(
    '1500-basecampfood-Web_PNG_Square-TransitFliptopMug16OZ-DriedPine-Front.webp'
    '1500-basecampfood-Web_PNG_Square-TransitFliptopMug16OZ-DriedPine-HeroBack.webp'
    '1500-basecampfood-Web_PNG_Square-TransitFliptopMug16OZ-DriedPine-LidDetail.webp'
    'AGENTS.md'
)
function Assert-DazumCheckout {
    $trackedChanges = @(git status --porcelain --untracked-files=no)
    if ($LASTEXITCODE -ne 0 -or $trackedChanges.Count) { throw 'Revise as alterações versionadas antes de prosseguir.' }
    $untracked = @(git ls-files --others --exclude-standard)
    if ($LASTEXITCODE -ne 0) { throw 'Falha ao conferir arquivos locais.' }
    $unexpected = @($untracked | Where-Object { $_ -cnotin $knownLocalFiles })
    if ($unexpected.Count) { throw ('Revise estes arquivos locais: ' + ($unexpected -join ', ')) }
    $currentHead = git rev-parse HEAD
    if ($LASTEXITCODE -ne 0 -or $currentHead -ne $workspaceCommit) { throw 'A referência local mudou. Refaça a conferência do Bloco 01.' }
    git diff --quiet $releaseCommit $workspaceCommit -- @releasePaths
    if ($LASTEXITCODE -ne 0) { throw 'Os arquivos de execução divergem do candidato aprovado.' }
}

$releasePaths = @('app', 'components', 'lib', 'public', 'package.json', 'package-lock.json', 'tsconfig.json', 'postcss.config.mjs', 'eslint.config.mjs')
$releaseCommit = '3065b03fa62cf653d6b92761701d90b9b701d6af'
$workspaceCommit = git rev-parse HEAD
if ($LASTEXITCODE -ne 0) { throw 'Falha ao identificar HEAD.' }
git merge-base --is-ancestor $releaseCommit $workspaceCommit
if ($LASTEXITCODE -ne 0) { throw 'O commit aprovado precisa estar no histórico local.' }
Assert-DazumCheckout
git ls-remote --symref origin HEAD
if ($LASTEXITCODE -ne 0) { throw 'Falha ao consultar o HEAD remoto.' }
$remoteRef = "refs/heads/$branch"
$remoteTip = git ls-remote --exit-code origin $remoteRef
if ($LASTEXITCODE -ne 0 -or -not $remoteTip) { throw 'Falha ao consultar a branch oficial.' }
$remoteCommit = ($remoteTip -split '\s+')[0]
git merge-base --is-ancestor $remoteCommit $workspaceCommit
if ($LASTEXITCODE -ne 0) { throw 'A branch remota não está contida no SHA local. Investigue antes de prosseguir.' }
git log --format='%H %s' "$remoteCommit..$workspaceCommit"
Write-Output "SHA local $workspaceCommit"
Write-Output "SHA remoto $remoteCommit"
Write-Output "SHA de publicação $releaseCommit"
node --version
npm.cmd --version
```

## Bloco 02 | Validação do build de produção

Execute com Node.js 24.x, versão principal usada na validação local, e npm. O mínimo declarado é `20.9.0`. O bloco compila uma cópia temporária do SHA aprovado para preservar as dependências e a porta 3001 do checkout de desenvolvimento. Confira a produção em `http://127.0.0.1:3002/` e rode a matriz do Bloco 07 quando necessário. Confira favicon, fotos e ausência do Cinematic Studio. Se a porta já servir a produção do SHA, use o servidor existente. Para uma nova execução, libere a porta 3002 antes de começar e encerre o `next start` com `Ctrl+C` após a validação. Confirme que o terminal voltou ao checkout antes do Bloco 03. [Versões Node.js na Vercel](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions)

```powershell
Assert-DazumCheckout
$buildRoot = Join-Path ([IO.Path]::GetTempPath()) "dazum-build-$([Guid]::NewGuid().ToString('N'))"
$buildArchive = Join-Path $buildRoot 'source.zip'
$buildSource = Join-Path $buildRoot 'source'
New-Item -ItemType Directory -Path $buildRoot -ErrorAction Stop | Out-Null
git archive --format=zip "--output=$buildArchive" $releaseCommit -- @releasePaths
if ($LASTEXITCODE -ne 0) { throw 'Falha ao extrair a versão aprovada para o build local.' }
Expand-Archive -LiteralPath $buildArchive -DestinationPath $buildSource -ErrorAction Stop
Push-Location -LiteralPath $buildSource -ErrorAction Stop
try {
    npm.cmd ci
    if ($LASTEXITCODE -ne 0) { throw 'Falha na instalação pelo package-lock.json.' }
    npm.cmd run build -- --webpack
    if ($LASTEXITCODE -ne 0) { throw 'Falha no build Webpack.' }
    npm.cmd run typecheck
    if ($LASTEXITCODE -ne 0) { throw 'Falha no TypeScript.' }
    npm.cmd run lint
    if ($LASTEXITCODE -ne 0) { throw 'Falha no lint.' }
    if (Get-NetTCPConnection -State Listen -LocalPort 3002 -ErrorAction SilentlyContinue) {
        Write-Output 'A porta 3002 já está em uso. Confira o SHA servido antes de usar a instância existente.'
    } else {
        npm.cmd run start -- --hostname 127.0.0.1 --port 3002
    }
} finally {
    Pop-Location
}
```

## Bloco 03 | Conferência e autenticação da Vercel CLI

Na máquina de preparação, a CLI não estava disponível no PATH. Instale o CLI se estiver ausente e atualize apenas se a versão instalada não aceitar as opções do roteiro. Faça login de forma interativa se `whoami` indicar ausência de sessão. Se ocorrer outra falha, como rede ou SSO, resolva-a antes de seguir. Confirme a identidade retornada. [Vercel CLI](https://vercel.com/docs/cli)

```powershell
if (-not (Get-Command vercel.cmd -ErrorAction SilentlyContinue)) {
    npm.cmd install --global vercel@latest
    if ($LASTEXITCODE -ne 0) { throw 'Falha ao instalar a Vercel CLI.' }
}
# Se a CLI instalada não aceitar as opções deste roteiro, atualize-a com npm.cmd install --global vercel@latest.
vercel.cmd --version
if ($LASTEXITCODE -ne 0) { throw 'Confira a instalação e o PATH da Vercel CLI.' }
vercel.cmd whoami
if ($LASTEXITCODE -ne 0) {
    if ((Read-Host 'Se whoami indicar ausência de sessão, digite LOGIN') -cne 'LOGIN') { throw 'Confira a causa da falha antes de autenticar.' }
    vercel.cmd login
    if ($LASTEXITCODE -ne 0) { throw 'Falha na autenticação da Vercel CLI.' }
    vercel.cmd whoami
    if ($LASTEXITCODE -ne 0) { throw 'A conta autenticada não foi confirmada.' }
}
```

## Bloco 04 | Identificação da conta, equipe e projeto correto

Confira o usuário autenticado, a equipe e o projeto pelo ID no painel. A consulta à equipe `dazum-digital` encontrou o plano Hobby e o app da Vercel instalado no GitHub DazumDigital. Nenhum dos 17 projetos com vínculo Git correspondia a este repositório. O uso comercial requer plano Pro ou Enterprise. Antes de seguir, confirme no painel o plano comercial no escopo aprovado pela Dazum. [Regras de uso da Vercel](https://vercel.com/docs/limits/fair-use-guidelines), [Planos Vercel](https://vercel.com/pricing)

Confira o diretório raiz, framework Next.js, Node, instalação e build, proteção de Preview, ambientes, integração Git, branch de produção e domínios antes de escolher o alvo. Para reproduzir o build Webpack em nuvem, o comando é `npm run build -- --webpack`. O comando padrão do repositório é `next build`. Em Linux local via Docker oficial, Node `24.23.0` e npm `11.21.3` instalaram o pacote de 40 arquivos do SHA `3065b03` e concluíram TypeScript, lint e build Webpack. O primeiro build na Vercel ficará para o Preview autorizado. [Ver projetos](https://vercel.com/docs/cli/project), [Configurações de projeto](https://vercel.com/docs/project-configuration/project-settings)

Se não houver projeto correspondente, interrompa a sequência e confirme com a Dazum a criação de um projeto independente no escopo correto. A criação requer aprovação própria e pode ser feita sem importação do GitHub. Retome este bloco quando o projeto tiver um ID confirmado.

```powershell
vercel.cmd whoami
if ($LASTEXITCODE -ne 0) { throw 'Confirme a conta no Bloco 03.' }
vercel.cmd teams list
if ($LASTEXITCODE -ne 0) { throw 'Falha ao listar as equipes.' }
$dazumScope = Read-Host 'Slug do escopo comercial aprovado, ou Enter para dazum-digital'
if (-not $dazumScope) { $dazumScope = 'dazum-digital' }
$commercialPlan = Read-Host "Após conferir o plano de $dazumScope no painel, informe Pro ou Enterprise"
if ($commercialPlan -notin @('Pro', 'Enterprise')) { throw 'Confirme um plano comercial antes de continuar.' }
vercel.cmd project ls --scope $dazumScope
if ($LASTEXITCODE -ne 0) { throw 'Falha ao consultar os projetos da equipe Dazum.' }
$dazumProjectName = Read-Host 'Nome do projeto existente confirmado em Settings General da Vercel'
if ($dazumProjectName -notmatch '^[a-z0-9][a-z0-9._-]*$') { throw 'Confirme o nome exato do projeto.' }
$dazumProject = Read-Host 'ID prj_ desse mesmo projeto em Settings General da Vercel'
if ($dazumProject -notmatch '^prj_[A-Za-z0-9_-]+$') { throw 'Confirme um ID de projeto válido antes de continuar.' }
vercel.cmd project inspect $dazumProjectName --scope $dazumScope --non-interactive
if ($LASTEXITCODE -ne 0) { throw 'Projeto não confirmado neste escopo.' }
```

## Bloco 05 | Vinculação segura do projeto

A preparação local abaixo extrai somente os caminhos de execução do commit aprovado para um diretório temporário. Revise a lista e as exclusões do [checklist](CHECKLIST_PRE_DEPLOY.md). Se um futuro release precisar de outro caminho, revise a lista antes de prosseguir. O pacote tem o SHA de origem registrado na sessão e fica separado do Git. Para esta publicação manual, confirme que o projeto não depende de variáveis ou domínios de Preview específicos de uma branch. [Metadados do CLI e associação a branches](https://vercel.com/docs/cli/deploy#meta)

Execute a vinculação somente para o ID confirmado no Bloco 04. Se o CLI oferecer a criação de um projeto ou conexão com o GitHub, interrompa o fluxo. Compare a vinculação local com o ID selecionado antes de continuar. [Vincular diretório](https://vercel.com/docs/cli/link)

```powershell
Assert-DazumCheckout
if (-not $dazumScope -or -not $dazumProject) { throw 'Conclua a identificação do projeto no Bloco 04.' }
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
$releaseHashes = @{}
foreach ($relativePath in $releaseManifest) {
    $file = Join-Path $releaseSource $relativePath
    $releaseHashes[$relativePath] = (Get-FileHash -LiteralPath $file -Algorithm SHA256 -ErrorAction Stop).Hash
}

function Assert-DazumReleaseFiles {
    $files = Get-ChildItem -LiteralPath $releaseSource -Recurse -File -Force -ErrorAction Stop
    $actual = @($files | ForEach-Object { $_.FullName.Substring($releaseSource.Length + 1).Replace('\', '/') } |
        Where-Object { $_ -cnotin @('.vercel/project.json', '.vercel/README.txt') })
    if (Compare-Object -ReferenceObject $releaseManifest -DifferenceObject $actual -CaseSensitive) {
        throw 'O pacote contém caminhos diferentes do manifesto aprovado.'
    }
    foreach ($relativePath in $releaseManifest) {
        $file = Join-Path $releaseSource $relativePath
        $actualHash = (Get-FileHash -LiteralPath $file -Algorithm SHA256 -ErrorAction Stop).Hash
        if ($actualHash -cne $releaseHashes[$relativePath]) { throw "Arquivo do pacote alterado: $relativePath" }
    }
}

Assert-DazumReleaseFiles
$confirmation = Read-Host "Digite o ID $dazumProject para vincular somente o diretório de publicação"
if ($confirmation -cne $dazumProject) { throw 'Vinculação cancelada.' }
vercel.cmd link --cwd $releaseSource --project $dazumProject --scope $dazumScope --non-interactive
if ($LASTEXITCODE -ne 0) { throw 'Falha ao vincular o diretório ao projeto.' }
$generatedGitignore = Join-Path $releaseSource '.gitignore'
if (Test-Path -LiteralPath $generatedGitignore) {
    $ignoreContent = (Get-Content -LiteralPath $generatedGitignore -Raw -ErrorAction Stop).Trim()
    if ($ignoreContent -cne '.vercel') { throw 'Confira o arquivo gerado pelo CLI antes de continuar.' }
    Remove-Item -LiteralPath $generatedGitignore -ErrorAction Stop
}

function Assert-DazumVercelProject {
    $linkPath = Join-Path $releaseSource '.vercel/project.json'
    $link = Get-Content -LiteralPath $linkPath -Encoding UTF8 -Raw -ErrorAction Stop | ConvertFrom-Json -ErrorAction Stop
    if ($link.projectId -cne $dazumProject) { throw 'O ID vinculado diverge do projeto aprovado.' }
    vercel.cmd project inspect --cwd $releaseSource --scope $dazumScope --non-interactive
    if ($LASTEXITCODE -ne 0) { throw 'Falha ao confirmar o projeto vinculado.' }
}

Assert-DazumVercelProject
Assert-DazumReleaseFiles
```

## Bloco 06 | Deploy Preview

Execute após autorização de Preview. Confira projeto e SHA exibidos pelo roteiro e mantenha a proteção da equipe. O CLI retorna a URL única do deployment. [CLI de deploy](https://vercel.com/docs/cli/deploy)

A Vercel trata o primeiro deployment de um projeto novo como Production. O bloco exige um deployment Production anterior em estado `READY` no projeto dedicado. Se o projeto estiver vazio, interrompa antes de enviar a V1. A Dazum pode confirmar um projeto dedicado já inicializado ou aprovar separadamente uma inicialização protegida com conteúdo neutro, sem o site e sem domínios comerciais. Depois disso, confirme o projeto e o estado do deployment antes de retomar o Preview. [Primeiro deploy](https://vercel.com/docs/cli/deploy#prod) · [Proteção de todos os deployments](https://vercel.com/docs/deployment-protection#all-deployments)

```powershell
Assert-DazumCheckout
Assert-DazumReleaseFiles
Assert-DazumVercelProject
$productionJson = vercel.cmd list $dazumProjectName --environment=production --status READY --json --scope $dazumScope
if ($LASTEXITCODE -ne 0) { throw 'Falha ao conferir o histórico de Production.' }
$productionHistory = ($productionJson | Out-String) | ConvertFrom-Json -ErrorAction Stop
if (-not $productionHistory.deployments) { throw 'Sem Production anterior READY. Interrompa antes de enviar a V1.' }
$confirmation = Read-Host "Digite PREVIEW para enviar o SHA $releaseCommit ao projeto $dazumProject"
if ($confirmation -cne 'PREVIEW') { throw 'Deploy Preview cancelado.' }
$previewUrl = vercel.cmd deploy --cwd $releaseSource --environment=preview --scope $dazumScope --project $dazumProject --meta "dazumGitSha=$releaseCommit"
if ($LASTEXITCODE -ne 0) { throw 'Falha no deploy Preview.' }
$previewUrl
```

## Bloco 07 | Inspeção do deployment e validação online

Abra a URL única após confirmar projeto, commit, ambiente e status do deploy. Use a sessão autorizada no navegador se houver proteção de acesso. Registre a URL, o SHA, os navegadores, os dispositivos e o resultado de cada teste. [Proteção de deploys](https://vercel.com/docs/deployment-protection)

```powershell
if ($previewUrl -isnot [string] -or $previewUrl -notmatch '^https://[A-Za-z0-9-]+\.vercel\.app/?$') { throw 'Confirme a URL única de Preview no painel.' }
vercel.cmd inspect $previewUrl --wait --timeout=5m --scope $dazumScope
if ($LASTEXITCODE -ne 0) { throw 'O Preview requer investigação.' }
Start-Process $previewUrl
```

- Confira projeto, ambiente `Preview`, status `READY` e metadado `dazumGitSha` no painel. Examine carregamento inicial, Hero, rolagem progressiva e reversa, transição fotografia para 3D, quente/frio, *Inside the Transit* e reconstrução.
- Na vitrine 360°, alterne giro, zoom, auto-rotação, restauração e hotspots de Tampa, Corpo e Aro. Após cada ação, retome giro por mouse, toque e teclado. Verifique pinça, cancelamento do toque, gesto vertical da página e movimento reduzido.
- Confira responsividade, respostas das imagens, fontes e scripts, fallback sem WebGL, ausência do Cinematic Studio, console e hidratação. Inclua Safari e dispositivos físicos quando disponíveis. Registre resultados e a aprovação do Preview pela Dazum antes de seguir ao Bloco 08.

## Bloco 08 | Deploy de produção e promoção controlada

Preview usa as configurações do ambiente Preview. O comando `--prod --skip-domain` usa as configurações de Production, preservando a atribuição atual dos domínios. Antes de executá-lo, confirme a aprovação do Preview e registre no painel o SHA e a URL única da produção válida, se houver. [Fluxo de produção em duas etapas](https://vercel.com/docs/deployments/promoting-a-deployment), [Opção `--skip-domain`](https://vercel.com/docs/cli/deploy#skip-domain)

Quando o roteiro abrir a candidata, aplique a matriz funcional do Bloco 07 nessa URL. Confira `READY`, ambiente Production, projeto e SHA. Somente confirme `PROMOVER` depois de validar a candidata e obter a autorização da Dazum para atribuição dos domínios. Registre o status, abra o domínio final, confirme a URL e o SHA servidos e repita a verificação funcional. [Promover via CLI](https://vercel.com/docs/cli/promote)

```powershell
Assert-DazumCheckout
Assert-DazumReleaseFiles
Assert-DazumVercelProject
$previousProdUrl = Read-Host 'URL única da última Production válida ou Enter se esta for a primeira publicação'
if ($previousProdUrl) {
    if ($previousProdUrl -notmatch '^https://[A-Za-z0-9-]+\.vercel\.app/?$') { throw 'Confira a URL única da produção atual.' }
    vercel.cmd inspect $previousProdUrl --scope $dazumScope
    if ($LASTEXITCODE -ne 0) { throw 'Falha ao conferir a produção atual.' }
}
$confirmation = Read-Host "Com o Preview aprovado, digite PRODUCTION para preparar o SHA $releaseCommit"
if ($confirmation -cne 'PRODUCTION') { throw 'Deploy Production cancelado.' }
$prodCandidateUrl = vercel.cmd deploy --cwd $releaseSource --prod --skip-domain --scope $dazumScope --project $dazumProject --meta "dazumGitSha=$releaseCommit"
if ($LASTEXITCODE -ne 0) { throw 'Falha ao preparar o deploy Production.' }
if ($prodCandidateUrl -isnot [string] -or $prodCandidateUrl -notmatch '^https://[A-Za-z0-9-]+\.vercel\.app/?$') { throw 'Confira a URL única da candidata no painel.' }
vercel.cmd inspect $prodCandidateUrl --wait --timeout=5m --scope $dazumScope
if ($LASTEXITCODE -ne 0) { throw 'A candidata precisa de investigação.' }
Start-Process $prodCandidateUrl
$confirmation = Read-Host 'Após validar a candidata e autorizar a entrada em produção, digite PROMOVER'
if ($confirmation -cne 'PROMOVER') { throw 'Promoção cancelada. A candidata permanece sem os domínios de produção.' }
vercel.cmd promote $prodCandidateUrl --scope $dazumScope
if ($LASTEXITCODE -ne 0) { throw 'Falha na promoção. Confira o destino atual antes de tentar novamente.' }
vercel.cmd promote status $dazumProjectName --scope $dazumScope
```

## Bloco 09 | Procedimento de rollback

Identifique no painel do projeto a última versão válida que serviu Production. Confira ambiente, URL única, status e SHA com o registro feito antes da promoção. Se ainda não houver uma versão de produção elegível, interrompa o roteiro. A Vercel reaponta os domínios para o build existente e desativa a atribuição automática após rollback. Verifique qual build serve o domínio antes de qualquer promoção posterior. [Rollback via CLI](https://vercel.com/docs/cli/rollback), [Limites do Instant Rollback](https://vercel.com/docs/instant-rollback)

Execute somente após autorização. Após reverter, confira domínio, SHA servido, fluxo crítico e status do rollback. Para a primeira publicação sem versão elegível, registre essa limitação no plano antes da promoção.

```powershell
if (-not $dazumScope -or -not $dazumProject) { throw 'Confirme equipe e projeto no Bloco 04.' }
if (-not $previousProdUrl) { $previousProdUrl = Read-Host 'URL única registrada da última Production válida e elegível' }
if ($previousProdUrl -notmatch '^https://[A-Za-z0-9-]+\.vercel\.app/?$') { throw 'Confira a URL única da versão anterior.' }
vercel.cmd inspect $previousProdUrl --scope $dazumScope
if ($LASTEXITCODE -ne 0) { throw 'A versão anterior não foi confirmada.' }
$confirmation = Read-Host "Depois de validar o projeto e o SHA de destino, digite ROLLBACK para servir $previousProdUrl"
if ($confirmation -cne 'ROLLBACK') { throw 'Rollback cancelado.' }
vercel.cmd rollback $previousProdUrl --scope $dazumScope
if ($LASTEXITCODE -ne 0) { throw 'Falha no rollback. Confira o domínio e o estado da operação.' }
vercel.cmd rollback status $dazumProjectName --scope $dazumScope
```

## Registro da versão `v1.0.0`

O [registro da V1](RETOMADA_FASE_06.md#registro-preparado-para-v100) contém o comando da tag anotada para o SHA efetivamente publicado. A criação fica condicionada à aprovação final online e à confirmação de que o nome está livre localmente e no GitHub. Antes de compartilhar a tag, verifique os gatilhos e obtenha autorização.
