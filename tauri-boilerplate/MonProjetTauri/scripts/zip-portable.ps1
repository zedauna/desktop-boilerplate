$ErrorActionPreference = 'Stop'

# Racine projet
$root = Resolve-Path '.'

# Lire la version depuis package.json
$packageJsonPath = Join-Path $root 'package.json'
$package = Get-Content $packageJsonPath -Raw | ConvertFrom-Json
$version = $package.version

$appName = 'FOREGE'

$outDirName = $appName + '_portable_v' + $version
$zipName = $outDirName + '.zip'

$releaseDir = Join-Path $root 'src-tauri\target\release'
$outDir = Join-Path (Join-Path $root 'out') $outDirName
$zipFile = Join-Path (Join-Path $root 'out') $zipName

Write-Host 'Creation du ZIP portable...'

# Nettoyage
if (Test-Path $outDir) {
    Remove-Item $outDir -Recurse -Force
}
if (Test-Path $zipFile) {
    Remove-Item $zipFile -Force
}

# Creation dossier
New-Item -ItemType Directory -Path $outDir | Out-Null

# Copie exe
Copy-Item (Join-Path $releaseDir 'forege.exe') $outDir -Force

# Copie resources
Copy-Item (Join-Path $releaseDir 'resources') $outDir -Recurse -Force

# Compression
Compress-Archive -Path $outDir -DestinationPath $zipFile -Force

Write-Host ('ZIP genere : ' + $zipFile)