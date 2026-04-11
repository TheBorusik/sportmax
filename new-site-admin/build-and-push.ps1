# Сборка sportmax-admin и push в registry.
# npm-скрипты вызывают pwsh (PowerShell 7+): UTF-8 по умолчанию. Без pwsh: winget install Microsoft.PowerShell
# Из npm: npm run docker:push:dev  (= -Dev), npm run docker:push  (release), npm run docker:push:dev:latest  (-Dev -PushLatest).
# Версия по умолчанию: следующий числовой тег (1,2,3,...) или при -Dev следующий dev-N (dev-1, dev-2, ...).
# npm: BuildKit secret id=npmrc — файл с токеном (по умолчанию %USERPROFILE%\.npmrc).
# Registry API (автоверсия): REGISTRY_USER / REGISTRY_PASSWORD — без чтения .docker\config.json (удобно для GitLab CI).
param(
    [string]$Version = "",
    [string]$Registry = "registry.theborusik.ru",
    [string]$ImageName = "sportmax-admin",
    [string]$BasePath = "/admin",
    [string]$NpmrcSecretPath = "",
    [switch]$PushLatest,
    [switch]$Dev
)

$ErrorActionPreference = "Stop"

function Get-NextVersion {
    param(
        [string]$Registry,
        [string]$ImageName,
        [switch]$Dev,
        [string]$RegistryUser,
        [string]$RegistryPassword
    )

    Write-Host ""
    Write-Host "Поиск версий в registry: ${Registry}/${ImageName}" -ForegroundColor Cyan

    try {
        $tagsUrl = "https://${Registry}/v2/${ImageName}/tags/list"
        $headers = @{}
        if ($RegistryUser -and $RegistryPassword) {
            $authPair = "${RegistryUser}:${RegistryPassword}"
            $authBytes = [System.Text.Encoding]::UTF8.GetBytes($authPair)
            $headers["Authorization"] = "Basic " + [Convert]::ToBase64String($authBytes)
        }

        $response = Invoke-RestMethod -Uri $tagsUrl -Headers $headers -Method Get -ErrorAction Stop
        $tags = $response.tags

        if ($tags -and $tags.Count -gt 0) {
            if ($Dev) {
                $devNums = @()
                foreach ($t in $tags) {
                    if ($t -match '^dev-(\d+)$') {
                        $devNums += [int]$Matches[1]
                    }
                }
                if ($devNums.Count -gt 0) {
                    $maxN = ($devNums | Measure-Object -Maximum).Maximum
                    $newN = $maxN + 1
                    Write-Host "Найден max dev-$maxN -> следующий: dev-$newN" -ForegroundColor Green
                    return "dev-$newN"
                }
                Write-Host "Тегов dev-N нет -> dev-1" -ForegroundColor Yellow
                return "dev-1"
            }

            $numericTags = $tags | Where-Object { $_ -match '^\d+$' }

            if ($numericTags) {
                $maxVersion = $numericTags | Sort-Object { [int]$_ } -Descending | Select-Object -First 1
                $newVersion = ([int]$maxVersion) + 1
                Write-Host "Найдена max-версия $maxVersion -> следующая: $newVersion" -ForegroundColor Green
                return $newVersion.ToString()
            }
        }

        if ($Dev) {
            Write-Host "Тегов нет -> dev-1" -ForegroundColor Yellow
            return "dev-1"
        }
        Write-Host "Числовых тегов нет -> версия 1" -ForegroundColor Yellow
        return "1"
    }
    catch {
        Write-Host "Не удалось получить список тегов: $_" -ForegroundColor Yellow
        if ($Dev) {
            Write-Host "Используем dev-1" -ForegroundColor Yellow
            return "dev-1"
        }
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

if ([string]::IsNullOrWhiteSpace($Version)) {
    $Version = Get-NextVersion -Registry $Registry -ImageName $ImageName -Dev:$Dev -RegistryUser $username -RegistryPassword $password
}
else {
    Write-Host "Используется явная версия: $Version" -ForegroundColor Cyan
}

Write-Host "docker login $Registry..." -ForegroundColor Yellow
$password | docker login $Registry -u $username --password-stdin
if ($LASTEXITCODE -ne 0) {
    Write-Host "Registry login failed." -ForegroundColor Red
    exit $LASTEXITCODE
}

$imageTag = "${Registry}/${ImageName}:${Version}"
$imageLatest = "${Registry}/${ImageName}:latest"

Write-Host ""
Write-Host "================================================================" -ForegroundColor Cyan
Write-Host "  Build & Push  |  $ImageName" -ForegroundColor Cyan
Write-Host "----------------------------------------------------------------" -ForegroundColor Cyan
Write-Host "  Registry:  $Registry" -ForegroundColor White
Write-Host "  Версия:    $Version" -ForegroundColor White
# Режим в переменной: без кириллицы внутри $(...) — совместимость со старым PS при сбое BOM.
$buildMode = if ($Dev) { "Dev (dev-N tag)" } else { "Release" }
Write-Host "  Режим:     $buildMode" -ForegroundColor White
Write-Host "  Base path: $BasePath (NEXT_BASE_PATH)" -ForegroundColor White
Write-Host "  Образы:    $imageTag" -ForegroundColor White
if ((-not $Dev) -or $PushLatest) {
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
    Write-Host "Укажите -NpmrcSecretPath или NPMRC_SECRET_PATH." -ForegroundColor Red
    exit 1
}
$npmrcSecretResolved = (Resolve-Path -LiteralPath $npmrcSecret).Path
$npmrcSecretForDocker = $npmrcSecretResolved -replace "\\", "/"
Write-Host "npm secret: $npmrcSecretResolved" -ForegroundColor Gray

Write-Host "[1/2] docker build (BuildKit secret npmrc)..." -ForegroundColor Green
$env:DOCKER_BUILDKIT = "1"
$dockerBuildArgs = @(
    "build",
    "--secret", "id=npmrc,src=$npmrcSecretForDocker",
    "--build-arg", "NEXT_BASE_PATH=$BasePath",
    "-t", $imageTag
)
if ((-not $Dev) -or $PushLatest) {
    $dockerBuildArgs += "-t", $imageLatest
}
$dockerBuildArgs += "."
docker @dockerBuildArgs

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
