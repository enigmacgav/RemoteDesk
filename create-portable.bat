@echo off
echo ========================================
echo   RemoteDesk - Creador de Portable
echo ========================================
echo.

set PROJECT_ROOT=%~dp0
set PORTABLE_DIR=%PROJECT_ROOT%entregables\windows\RemoteDesk-Portable

echo Creando version portable...
echo.

REM Crear carpeta portable
if exist "%PORTABLE_DIR%" rmdir /s /q "%PORTABLE_DIR%"
mkdir "%PORTABLE_DIR%"

REM Copiar archivos necesarios
echo Copiando archivos del servidor...
xcopy "%PROJECT_ROOT%signaling-server" "%PORTABLE_DIR%\signaling-server\" /E /I /Q

echo Copiando archivos del cliente...
xcopy "%PROJECT_ROOT%desktop-client" "%PORTABLE_DIR%\desktop-client\" /E /I /Q

REM Copiar scripts de inicio
echo Copiando scripts...
copy "%PROJECT_ROOT%start-local-server.bat" "%PORTABLE_DIR%\" >nul
copy "%PROJECT_ROOT%RemoteDesk-Portable.bat" "%PORTABLE_DIR%\RemoteDesk.bat" >nul

REM Crear README
echo Creando README...
(
echo ========================================
echo   RemoteDesk - Version Portable
echo ========================================
echo.
echo REQUISITOS:
echo - Node.js 18 o superior
echo.
echo COMO USAR:
echo 1. Ejecuta "RemoteDesk.bat" para iniciar la aplicacion
echo 2. O ejecuta "start-local-server.bat" para el servidor
echo.
echo DOCUMENTACION:
echo Ver README.md en la carpeta raiz del proyecto
echo.
) > "%PORTABLE_DIR%\LEEME.txt"

echo.
echo ========================================
echo   VERSION PORTABLE CREADA!
echo ========================================
echo.
echo Ubicacion:
echo %PORTABLE_DIR%
echo.
echo Para usar:
echo 1. Abre la carpeta
echo 2. Doble click en "RemoteDesk.bat"
echo.

pause
