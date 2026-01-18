@echo off
echo ========================================
echo   RemoteDesk - Compilador Completo
echo ========================================
echo.
echo Este script compilara TODOS los entregables:
echo - Windows (Instalador .exe)
echo - Android (APK)
echo.
echo Esto puede tardar 10-15 minutos...
echo.
pause

set PROJECT_ROOT=%~dp0
set DELIVERABLES=%PROJECT_ROOT%entregables

REM Crear estructura
echo Creando estructura de carpetas...
if not exist "%DELIVERABLES%\windows" mkdir "%DELIVERABLES%\windows"
if not exist "%DELIVERABLES%\android" mkdir "%DELIVERABLES%\android"
if not exist "%DELIVERABLES%\linux" mkdir "%DELIVERABLES%\linux"
if not exist "%DELIVERABLES%\macos" mkdir "%DELIVERABLES%\macos"
if not exist "%DELIVERABLES%\server" mkdir "%DELIVERABLES%\server"

echo.
echo ========================================
echo   1/2 - Compilando Windows
echo ========================================
echo.

cd "%PROJECT_ROOT%desktop-client"
call npm run build:win

if %ERRORLEVEL% EQU 0 (
    copy "dist\RemoteDesk Setup*.exe" "%DELIVERABLES%\windows\" /Y
    echo [OK] Windows compilado
) else (
    echo [ERROR] Fallo compilacion de Windows
)

echo.
echo ========================================
echo   2/2 - Compilando Android
echo ========================================
echo.

cd "%PROJECT_ROOT%Android"
call gradlew assembleDebug

if %ERRORLEVEL% EQU 0 (
    copy "app\build\outputs\apk\debug\app-debug.apk" "%DELIVERABLES%\android\RemoteDesk-1.0.0.apk" /Y
    echo [OK] Android compilado
) else (
    echo [ERROR] Fallo compilacion de Android
)

echo.
echo ========================================
echo   RESUMEN
echo ========================================
echo.
echo Entregables creados en:
echo %DELIVERABLES%
echo.
dir "%DELIVERABLES%\windows" /B
dir "%DELIVERABLES%\android" /B
echo.

pause
