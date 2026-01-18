@echo off
echo ========================================
echo   RemoteDesk - Version Portable
echo ========================================
echo.

set PROJECT_ROOT=%~dp0

REM Verificar Node.js
node --version >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Node.js no esta instalado
    echo.
    echo Descarga Node.js desde: https://nodejs.org
    echo.
    pause
    exit /b 1
)

echo [OK] Node.js instalado
echo.

cd "%PROJECT_ROOT%desktop-client"

REM Verificar dependencias
if not exist "node_modules" (
    echo Instalando dependencias por primera vez...
    echo Esto puede tardar 2-3 minutos...
    echo.
    call npm install
    if %ERRORLEVEL% NEQ 0 (
        echo.
        echo ERROR: Fallo la instalacion de dependencias
        pause
        exit /b 1
    )
)

echo.
echo ========================================
echo   Iniciando RemoteDesk
echo ========================================
echo.

start "" npm start
echo.
echo RemoteDesk se esta iniciando...
echo Puedes cerrar esta ventana.
echo.
timeout /t 3 >nul
