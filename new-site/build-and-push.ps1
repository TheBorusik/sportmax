# Сборка sportmax-client и push в registry. Версия по умолчанию — следующая по списку тегов в registry (только числовые теги).
# npm: BuildKit secret id=npmrc — файл с токеном для npm.theborusik.ru (по умолчанию %USERPROFILE%\.npmrc).
param(
    [string]$Version = "",
    [string]$Registry = "registry.theborusik.ru",
    [string]$ImageName = "sportmax-client",
    [string]$BasePath = "/app",
    [string]$NpmrcSecretPath = "",
    [switch]$PushLatest
)

$ErrorActionPreference = "Stop"

function Get-NextVersion {
    param(
        [string]$Registry,
        [string]$ImageName
    )

    Write-Host ""
    Write-Host "Поиск версий в registry: ${Registry}/${ImageName}" -ForegroundColor Cyan

    try {
        $tagsUrl = "https://${Registry}/v2/${ImageName}/tags/list"
        $headers = @{}

        $dockerConfigPath = Join-Path $env:USERPROFILE ".docker\config.json"
        if (Test-Path $dockerConfigPath) {
            try {
                $dockerConfig = Get-Content $dockerConfigPath -Raw | ConvertFrom-Json
                if ($dockerConfig.auths.PSObject.Properties.Name -contains $Registry) {
                    $authString = $dockerConfig.auths.$Registry.auth
                    $bytes = [System.Convert]::FromBase64String($authString)
                    $authHeader = [System.Text.Encoding]::UTF8.GetString($bytes)
                    $headers["Authorization"] = "Basic $authHeader"
                    Write-Host "Используется авторизация из docker config" -ForegroundColor Green
                }
            }
            catch {
                Write-Host "Не удалось прочитать авторизацию из docker config: $_" -ForegroundColor Yellow
            }
        }

        $response = Invoke-RestMethod -Uri $tagsUrl -Headers $headers -Method Get -ErrorAction Stop
        $tags = $response.tags

        if ($tags -and $tags.Count -gt 0) {
            $numericTags = $tags | Where-Object { $_ -match '^\d+$' }

            if ($numericTags) {
                $maxVersion = $numericTags | Sort-Object { [int]$_ } -Descending | Select-Object -First 1
                $newVersion = ([int]$maxVersion) + 1
                Write-Host "Найдена max-версия $maxVersion -> следующая: $newVersion" -ForegroundColor Green
                return $newVersion.ToString()
            }
        }

        Write-Host "Числовых тегов нет -> версия 1" -ForegroundColor Yellow
        return "1"
    }
    catch {
        Write-Host "Не удалось получить список тегов: $_" -ForegroundColor Yellow
        Write-Host "Используем версию 1" -ForegroundColor Yellow
        return "1"
    }
}

$username = $env:REGISTRY_USER
$password = $env:REGISTRY_PASSWORD
if (-not $username -or -not $password) {
    Write-Host "Задайте REGISTRY_USER и REGISTRY_PASSWORD в окружении." -ForegroundColor Red
    exit 1
}

Set-Location $PSScriptRoot

# Логин до запроса тегов: в config появится auth для Registry API (автоверсия).
Write-Host "docker login $Registry..." -ForegroundColor Yellow
$password | docker login $Registry -u $username --password-stdin
if ($LASTEXITCODE -ne 0) {
    Write-Host "Registry login failed." -ForegroundColor Red
    exit $LASTEXITCODE
}

if ([string]::IsNullOrWhiteSpace($Version)) {
    $Version = Get-NextVersion -Registry $Registry -ImageName $ImageName
}
else {
    Write-Host "Используется явная версия: $Version" -ForegroundColor Cyan
}

$imageTag = "${Registry}/${ImageName}:${Version}"
$imageLatest = "${Registry}/${ImageName}:latest"

Write-Host ""
Write-Host "================================================================" -ForegroundColor Cyan
Write-Host "  Build & Push  |  $ImageName" -ForegroundColor Cyan
Write-Host "----------------------------------------------------------------" -ForegroundColor Cyan
Write-Host "  Registry:  $Registry" -ForegroundColor White
Write-Host "  Версия:    $Version" -ForegroundColor White
Write-Host "  Base path: $BasePath (NEXT_BASE_PATH)" -ForegroundColor White
Write-Host "  Образы:    $imageTag" -ForegroundColor White
if ($PushLatest) {
    Write-Host "             $imageLatest" -ForegroundColor White
}
Write-Host "================================================================" -ForegroundColor Cyan
Write-Host ""

$npmrcSecret = if (-not [string]::IsNullOrWhiteSpace($NpmrcSecretPath)) {
    $NpmrcSecretPath
} elseif (-not [string]::IsNullOrWhiteSpace($env:NPMRC_SECRET_PATH)) {
    $env:NPMRC_SECRET_PATH
} else {
    Join-Path $env:USERPROFILE ".npmrc"
}

if (-not (Test-Path -LiteralPath $npmrcSecret)) {
    Write-Host "Нет файла с npm-авторизацией: $npmrcSecret" -ForegroundColor Red
    Write-Host "Укажите -NpmrcSecretPath или NPMRC_SECRET_PATH (токен для https://npm.theborusik.ru)." -ForegroundColor Red
    exit 1
}
$npmrcSecretResolved = (Resolve-Path -LiteralPath $npmrcSecret).Path
$npmrcSecretForDocker = $npmrcSecretResolved -replace "\\", "/"
Write-Host "npm secret: $npmrcSecretResolved" -ForegroundColor Gray

Write-Host "[1/2] docker build (BuildKit secret npmrc)..." -ForegroundColor Green
$env:DOCKER_BUILDKIT = "1"
docker build `
    --secret "id=npmrc,src=$npmrcSecretForDocker" `
    --build-arg "NEXT_BASE_PATH=$BasePath" `
    -t $imageTag `
    -t $imageLatest `
    .

if ($LASTEXITCODE -ne 0) {
    Write-Host "Docker build failed." -ForegroundColor Red
    exit $LASTEXITCODE
}

Write-Host "[2/2] docker push $imageTag..." -ForegroundColor Green
docker push $imageTag
if ($LASTEXITCODE -ne 0) {
    exit $LASTEXITCODE
}

if ($PushLatest) {
    Write-Host "       docker push $imageLatest..." -ForegroundColor Green
    docker push $imageLatest
    if ($LASTEXITCODE -ne 0) {
        exit $LASTEXITCODE
    }
}

Write-Host ""
Write-Host "================================================================" -ForegroundColor Green
Write-Host "  Готово" -ForegroundColor Green
Write-Host "----------------------------------------------------------------" -ForegroundColor Green
Write-Host "  Запушено: $imageTag" -ForegroundColor White
if ($PushLatest) {
    Write-Host "            $imageLatest" -ForegroundColor White
}
Write-Host "================================================================" -ForegroundColor Green
Write-Host ""
