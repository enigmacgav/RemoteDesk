@echo off
echo ========================================
echo   RemoteDesk - Version DEBUG
echo ========================================
echo.
echo Esta version muestra la consola de errores
echo.

set PROJECT_ROOT=%~dp0

REM Verificar Node.js
node --version >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Node.js no esta instalado
    pause
    exit /b 1
)

echo [OK] Node.js instalado
echo.

cd "%PROJECT_ROOT%desktop-client"

REM Verificar dependencias
if not exist "node_modules" (
    echo Instalando dependencias...
    call npm install
)

echo.
echo ========================================
echo   Iniciando RemoteDesk en modo DEBUG
echo ========================================
echo.
echo La consola mostrara todos los errores
echo NO cierres esta ventana
echo.

REM Ejecutar con consola visible
npm start

pause
