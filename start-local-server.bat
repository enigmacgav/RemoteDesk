@echo off
echo ========================================
echo   RemoteDesk - Servidor Local
echo ========================================
echo.

REM Obtener IP local
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /c:"IPv4"') do (
    set IP=%%a
    goto :found
)
:found
set IP=%IP:~1%

echo Tu IP local es: %IP%
echo.
echo Los clientes deben conectarse a: ws://%IP%:9876
echo.
echo Iniciando servidor...
echo.

cd /d "%~dp0signaling-server"
npm start

pause
