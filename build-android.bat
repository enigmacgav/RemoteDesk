@echo off
echo ========================================
echo   RemoteDesk - Compilador Android APK
echo ========================================
echo.

set PROJECT_ROOT=%~dp0
set DELIVERABLES=%PROJECT_ROOT%entregables

echo Creando estructura de carpetas...
if not exist "%DELIVERABLES%\android" mkdir "%DELIVERABLES%\android"

echo.
echo ========================================
echo   Compilando APK de Android
echo ========================================
echo.

cd "%PROJECT_ROOT%Android"
call gradlew assembleDebug

if %ERRORLEVEL% EQU 0 (
    echo.
    echo Copiando APK a entregables...
    copy "app\build\outputs\apk\debug\app-debug.apk" "%DELIVERABLES%\android\RemoteDesk-1.0.0.apk" /Y
    echo.
    echo ========================================
    echo   COMPILACION EXITOSA!
    echo ========================================
    echo.
    echo APK creado en:
    echo %DELIVERABLES%\android\RemoteDesk-1.0.0.apk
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
