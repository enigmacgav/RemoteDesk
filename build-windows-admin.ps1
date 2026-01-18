# RemoteDesk - Build Script con Permisos de Administrador
# Ejecutar este script en PowerShell como Administrador

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  RemoteDesk - Compilador Windows" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$ProjectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$Deliverables = Join-Path $ProjectRoot "entregables"

# Verificar permisos de administrador
$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)

if (-not $isAdmin) {
    Write-Host "ERROR: Este script requiere permisos de administrador" -ForegroundColor Red
    Write-Host ""
    Write-Host "Por favor:" -ForegroundColor Yellow
    Write-Host "1. Click derecho en PowerShell" -ForegroundColor Yellow
    Write-Host "2. Selecciona 'Ejecutar como administrador'" -ForegroundColor Yellow
    Write-Host "3. Ejecuta este script nuevamente" -ForegroundColor Yellow
    Write-Host ""
    pause
    exit 1
}

Write-Host "[OK] Ejecutando con permisos de administrador" -ForegroundColor Green
Write-Host ""

# Crear estructura de carpetas
Write-Host "Creando estructura de carpetas..." -ForegroundColor Cyan
New-Item -ItemType Directory -Force -Path "$Deliverables\windows" | Out-Null
New-Item -ItemType Directory -Force -Path "$Deliverables\android" | Out-Null
New-Item -ItemType Directory -Force -Path "$Deliverables\linux" | Out-Null
New-Item -ItemType Directory -Force -Path "$Deliverables\macos" | Out-Null
New-Item -ItemType Directory -Force -Path "$Deliverables\server" | Out-Null

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Compilando Instalador de Windows" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Esto puede tardar 5-10 minutos..." -ForegroundColor Yellow
Write-Host ""

Set-Location "$ProjectRoot\desktop-client"

# Limpiar cache si existe
if (Test-Path "$env:LOCALAPPDATA\electron-builder\Cache") {
    Write-Host "Limpiando cache de electron-builder..." -ForegroundColor Yellow
    Remove-Item -Recurse -Force "$env:LOCALAPPDATA\electron-builder\Cache" -ErrorAction SilentlyContinue
}

# Ejecutar build
npm run build:win

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "Copiando instalador a entregables..." -ForegroundColor Cyan
    
    $exeFiles = Get-ChildItem -Path "dist" -Filter "RemoteDesk Setup*.exe"
    if ($exeFiles) {
        Copy-Item $exeFiles[0].FullName -Destination "$Deliverables\windows\" -Force
        
        Write-Host ""
        Write-Host "========================================" -ForegroundColor Green
        Write-Host "  COMPILACION EXITOSA!" -ForegroundColor Green
        Write-Host "========================================" -ForegroundColor Green
        Write-Host ""
        Write-Host "Instalador creado en:" -ForegroundColor Green
        Write-Host "$Deliverables\windows\" -ForegroundColor White
        Write-Host ""
        
        # Mostrar tamaño del archivo
        $fileSize = [math]::Round((Get-Item "$Deliverables\windows\$($exeFiles[0].Name)").Length / 1MB, 2)
        Write-Host "Archivo: $($exeFiles[0].Name) ($fileSize MB)" -ForegroundColor White
    } else {
        Write-Host "ERROR: No se encontro el archivo .exe generado" -ForegroundColor Red
    }
} else {
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Red
    Write-Host "  ERROR EN LA COMPILACION" -ForegroundColor Red
    Write-Host "========================================" -ForegroundColor Red
    Write-Host ""
    Write-Host "Revisa los errores arriba." -ForegroundColor Yellow
    Write-Host ""
}

Write-Host ""
Write-Host "Presiona cualquier tecla para salir..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
