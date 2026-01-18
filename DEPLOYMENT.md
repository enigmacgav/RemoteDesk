# Guía de Despliegue - RemoteDesk

Esta guía te ayudará a desplegar el servidor de señalización y distribuir la aplicación de escritorio.

## 📦 Despliegue del Servidor de Señalización

### Opción 1: Railway.app (Recomendado - Gratis)

Railway ofrece 500 horas gratis al mes, perfecto para uso personal.

#### Pasos:

1. **Crear cuenta en Railway**
   - Ve a [railway.app](https://railway.app)
   - Regístrate con GitHub

2. **Crear nuevo proyecto**
   - Haz clic en "New Project"
   - Selecciona "Deploy from GitHub repo"
   - Autoriza Railway a acceder a tu repositorio

3. **Configurar el proyecto**
   - Railway detectará automáticamente que es una aplicación Node.js
   - Selecciona la carpeta `signaling-server` como root directory
   - Railway ejecutará `npm install` y `npm start` automáticamente

4. **Configurar variables de entorno** (opcional)
   - En el dashboard del proyecto, ve a "Variables"
   - Agrega:
     ```
     PORT=8080
     NODE_ENV=production
     ```

5. **Obtener la URL**
   - Railway generará una URL como: `https://remotedesk-production.up.railway.app`
   - Esta URL será tu servidor de señalización
   - Cámbiala a formato WebSocket: `wss://remotedesk-production.up.railway.app`

6. **Configurar dominio personalizado** (opcional)
   - En "Settings" → "Domains"
   - Puedes agregar tu propio dominio

### Opción 2: Render.com (Alternativa gratuita)

1. **Crear cuenta en Render**
   - Ve a [render.com](https://render.com)
   - Regístrate con GitHub

2. **Crear Web Service**
   - Haz clic en "New +" → "Web Service"
   - Conecta tu repositorio de GitHub
   - Selecciona la rama principal

3. **Configurar el servicio**
   - Name: `remotedesk-signaling`
   - Root Directory: `signaling-server`
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Plan: Free

4. **Variables de entorno**
   - Agrega las mismas variables que en Railway

5. **Obtener URL**
   - Render generará una URL como: `https://remotedesk-signaling.onrender.com`
   - Usa: `wss://remotedesk-signaling.onrender.com`

### Opción 3: VPS Propio (Para producción)

Si necesitas mayor control y un servidor TURN:

#### Requisitos:
- VPS con Ubuntu 22.04 LTS
- 1GB RAM, 1 vCPU
- IP pública
- Dominio (opcional pero recomendado)

#### Instalación:

```bash
# 1. Actualizar sistema
sudo apt update && sudo apt upgrade -y

# 2. Instalar Node.js 18
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# 3. Instalar PM2 (gestor de procesos)
sudo npm install -g pm2

# 4. Clonar repositorio
git clone https://github.com/tu-usuario/RemoteDesk.git
cd RemoteDesk/signaling-server

# 5. Instalar dependencias
npm install

# 6. Configurar variables de entorno
cp .env.example .env
nano .env  # Edita según necesites

# 7. Iniciar con PM2
pm2 start server.js --name remotedesk-signaling
pm2 save
pm2 startup  # Sigue las instrucciones

# 8. Configurar firewall
sudo ufw allow 8080/tcp
sudo ufw allow 22/tcp
sudo ufw enable
```

#### Configurar HTTPS con Nginx y Let's Encrypt:

```bash
# 1. Instalar Nginx
sudo apt install -y nginx

# 2. Configurar Nginx
sudo nano /etc/nginx/sites-available/remotedesk

# Pega esta configuración:
```

```nginx
map $http_upgrade $connection_upgrade {
    default upgrade;
    '' close;
}

server {
    listen 80;
    server_name tu-dominio.com;

    location / {
        proxy_pass http://localhost:8080;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection $connection_upgrade;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

```bash
# 3. Habilitar sitio
sudo ln -s /etc/nginx/sites-available/remotedesk /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx

# 4. Instalar Certbot para SSL
sudo apt install -y certbot python3-certbot-nginx

# 5. Obtener certificado SSL
sudo certbot --nginx -d tu-dominio.com

# Tu servidor ahora está en: wss://tu-dominio.com
```

#### Instalar servidor TURN (opcional):

```bash
# 1. Instalar coturn
sudo apt install -y coturn

# 2. Configurar coturn
sudo nano /etc/turnserver.conf

# Configuración básica:
```

```conf
listening-port=3478
tls-listening-port=5349
listening-ip=0.0.0.0
relay-ip=TU_IP_PUBLICA
external-ip=TU_IP_PUBLICA

realm=tu-dominio.com
server-name=tu-dominio.com

lt-cred-mech
user=usuario:contraseña

cert=/etc/letsencrypt/live/tu-dominio.com/cert.pem
pkey=/etc/letsencrypt/live/tu-dominio.com/privkey.pem

no-stdout-log
log-file=/var/log/turnserver.log
```

```bash
# 3. Habilitar coturn
sudo nano /etc/default/coturn
# Descomenta: TURNSERVER_ENABLED=1

# 4. Iniciar coturn
sudo systemctl start coturn
sudo systemctl enable coturn

# 5. Abrir puertos
sudo ufw allow 3478/tcp
sudo ufw allow 3478/udp
sudo ufw allow 5349/tcp
sudo ufw allow 5349/udp
sudo ufw allow 49152:65535/udp
```

---

## 🖥️ Distribución de la Aplicación de Escritorio

### Compilar para Windows

```bash
cd desktop-client
npm install
npm run build:win
```

Esto generará:
- `dist/RemoteDesk Setup 1.0.0.exe` - Instalador NSIS
- Tamaño aproximado: ~150MB

### Compilar para macOS

```bash
npm run build:mac
```

Genera:
- `dist/RemoteDesk-1.0.0.dmg` - Imagen de disco
- Requiere firma de código para distribución (opcional)

### Compilar para Linux

```bash
npm run build:linux
```

Genera:
- `dist/RemoteDesk-1.0.0.AppImage` - Ejecutable portable

### Distribución

#### Opción 1: GitHub Releases

1. Crea un tag de versión:
   ```bash
   git tag v1.0.0
   git push origin v1.0.0
   ```

2. Ve a GitHub → Releases → "Create a new release"

3. Sube los archivos compilados:
   - `RemoteDesk-Setup-1.0.0.exe` (Windows)
   - `RemoteDesk-1.0.0.dmg` (macOS)
   - `RemoteDesk-1.0.0.AppImage` (Linux)

4. Publica el release

#### Opción 2: Sitio web propio

Crea una página simple para descargas:

```html
<!DOCTYPE html>
<html>
<head>
    <title>Descargar RemoteDesk</title>
</head>
<body>
    <h1>Descargar RemoteDesk</h1>
    <ul>
        <li><a href="RemoteDesk-Setup-1.0.0.exe">Windows</a></li>
        <li><a href="RemoteDesk-1.0.0.dmg">macOS</a></li>
        <li><a href="RemoteDesk-1.0.0.AppImage">Linux</a></li>
    </ul>
</body>
</html>
```

---

## 🔧 Configuración Post-Instalación

### Para usuarios finales

1. **Instalar la aplicación**
   - Windows: Ejecutar el instalador
   - macOS: Arrastrar a Aplicaciones
   - Linux: Dar permisos de ejecución al AppImage

2. **Configurar servidor**
   - Al abrir la app, cambiar la URL del servidor a tu servidor desplegado
   - Ejemplo: `wss://tu-dominio.com` o `wss://tu-app.railway.app`

3. **Permisos (importante)**
   - **macOS**: Sistema → Privacidad → Accesibilidad → Agregar RemoteDesk
   - **Windows**: Puede requerir ejecutar como administrador
   - **Linux**: Instalar `libxtst-dev` si hay problemas

---

## 📊 Monitoreo

### Railway/Render

Ambos servicios ofrecen:
- Logs en tiempo real
- Métricas de uso
- Alertas de errores

### VPS Propio

```bash
# Ver logs del servidor
pm2 logs remotedesk-signaling

# Ver estado
pm2 status

# Reiniciar
pm2 restart remotedesk-signaling

# Ver logs de coturn
sudo tail -f /var/log/turnserver.log
```

---

## 🚀 Actualizaciones

### Servidor

**Railway/Render**: Push a GitHub y se despliega automáticamente

**VPS**:
```bash
cd RemoteDesk/signaling-server
git pull
npm install
pm2 restart remotedesk-signaling
```

### Cliente

1. Incrementa versión en `package.json`
2. Compila nuevas versiones
3. Publica en GitHub Releases
4. Los usuarios descargan e instalan la nueva versión

---

## 💡 Consejos

1. **Usa HTTPS/WSS siempre** - Requerido para WebRTC en producción
2. **Monitorea el uso** - Railway/Render tienen límites gratuitos
3. **Backups** - Aunque no hay datos persistentes, guarda tu configuración
4. **Dominio personalizado** - Más profesional que las URLs por defecto
5. **TURN server** - Solo si experimentas muchos fallos de conexión

---

## ❓ Preguntas Frecuentes

**P: ¿Cuánto cuesta mantener esto?**  
R: $0 con Railway/Render (uso personal). ~$5-10/mes con VPS + TURN.

**P: ¿Cuántos usuarios simultáneos soporta?**  
R: Railway gratuito: ~50-100 sesiones. VPS: depende de recursos.

**P: ¿Necesito dominio?**  
R: No, pero es recomendado para producción.

**P: ¿Funciona detrás de firewalls corporativos?**  
R: Mayormente sí con STUN. Para 100% de éxito, necesitas TURN.
