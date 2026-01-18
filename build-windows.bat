@echo off
echo ========================================
echo   RemoteDesk - Compilador de Entregables
echo ========================================
echo.

set PROJECT_ROOT=%~dp0
set DELIVERABLES=%PROJECT_ROOT%entregables

echo Creando estructura de carpetas...
if not exist "%DELIVERABLES%\windows" mkdir "%DELIVERABLES%\windows"
if not exist "%DELIVERABLES%\android" mkdir "%DELIVERABLES%\android"
if not exist "%DELIVERABLES%\linux" mkdir "%DELIVERABLES%\linux"
if not exist "%DELIVERABLES%\macos" mkdir "%DELIVERABLES%\macos"
if not exist "%DELIVERABLES%\server" mkdir "%DELIVERABLES%\server"

echo.
echo ========================================
echo   Compilando Instalador de Windows
echo ========================================
echo.

cd "%PROJECT_ROOT%desktop-client"
call npm run build:win

if %ERRORLEVEL% EQU 0 (
    echo.
    echo Copiando instalador a entregables...
    copy "dist\RemoteDesk Setup*.exe" "%DELIVERABLES%\windows\" /Y
    echo.
    echo ========================================
    echo   COMPILACION EXITOSA!
    echo ========================================
    echo.
    echo Instalador creado en:
    echo %DELIVERABLES%\windows\
    echo.
) else (
    echo.
    echo ========================================
    echo   ERROR EN LA COMPILACION
    echo ========================================
    echo.
    echo Revisa los errores arriba.
    echo.
)

pause
