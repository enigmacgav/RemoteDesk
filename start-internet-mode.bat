@echo off
setlocal
echo ===================================================
echo   RemoteDesk - Modo Internet (Cloudflare Tunnel)
echo ===================================================
echo.

cd /d "%~dp0"

REM 1. Verificar si el servidor local esta corriendo
timeout /t 1 >nul
netstat -ano | findstr :9876 >nul
if %ERRORLEVEL% NEQ 0 (
    echo [AVISO] El servidor local NO parece estar corriendo en el puerto 9876.
    echo Iniciando servidor local en segundo plano...
    start "" start-local-server.bat
    timeout /t 5 >nul
) else (
    echo [OK] Servidor local detectado en puerto 9876.
)

REM 2. Descargar cloudflared si no existe
if not exist "cloudflared.exe" (
    echo.
    echo [INFO] Descargando herramienta de tunel (cloudflared)...
    echo Esto solo se hace una vez. Por favor espera...
    
    powershell -Command "try { Invoke-WebRequest -Uri 'https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe' -OutFile 'cloudflared.exe' -ErrorAction Stop } catch { Write-Error $_; exit 1 }"
    
    if exist "cloudflared.exe" (
        echo [OK] Descarga completada.
    ) else (
        echo [ERROR] No se pudo descargar cloudflared. Verifica tu internet.
        pause
        exit /b 1
    )
)

echo.
echo ===================================================
echo   INSTRUCCIONES IMPORTANTES
echo ===================================================
echo.
echo 1. Se abrira una ventana negra mostrando el estado del tunel.
echo 2. Busca una linea que dice: 
echo    "Your quick Tunnel has been created! Visit it at..."
echo 3. Copia la URL que termina en ".trycloudflare.com"
echo    Ejemplo: https://orange-moon-123.trycloudflare.com
echo.
echo 4. En tus dispositivos (Android/Laptop), usa esa URL
echo    pero cambia "https://" por "wss://"
echo.
echo    Ejemplo final: wss://orange-moon-123.trycloudflare.com
echo.
echo ===================================================
echo.
echo Presiona ENTER para iniciar el tunel...
pause >nul

REM Ejecutar cloudflared apuntando al puerto local 9876
echo Iniciando tunel... Elige la URL de la nueva ventana.
echo.
cloudflared.exe tunnel --url http://localhost:9876

pause
