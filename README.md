# RemoteDesk 🖥️

Sistema de escritorio remoto gratuito y seguro, similar a TeamViewer o AnyDesk, construido con WebRTC y Electron.

## ✨ Características

- 🔒 **Cifrado end-to-end** - Conexiones seguras con WebRTC
- 🌐 **Multiplataforma** - Windows, macOS y Linux
- 🆓 **Completamente gratuito** - Sin licencias ni costos
- 🎯 **Fácil de usar** - Códigos de acceso de 9 dígitos
- 📋 **Sincronización de portapapeles** - Copia y pega entre computadoras
- 📁 **Transferencia de archivos** - Envía archivos de forma segura
- 🚀 **Conexiones P2P** - Baja latencia

## 🏗️ Arquitectura

```
┌─────────────────┐         ┌──────────────────┐         ┌─────────────────┐
│   Cliente A     │◄───────►│ Servidor de      │◄───────►│   Cliente B     │
│   (Host)        │  WebRTC │ Señalización     │  WebRTC │   (Invitado)    │
│                 │         │  (Node.js)       │         │                 │
└─────────────────┘         └──────────────────┘         └─────────────────┘
        │                            │                            │
        └────────────────────────────┴────────────────────────────┘
                    Conexión P2P cifrada (DTLS-SRTP)
```

## 📋 Requisitos

### Servidor de Señalización
- Node.js 18+
- Cuenta gratuita en Railway.app o Render.com (opcional)

### Cliente de Escritorio
- Windows 10+, macOS 10.13+, o Linux (Ubuntu 18.04+)
- Node.js 18+ (para desarrollo)
- Permisos de accesibilidad (para control remoto)

## 🚀 Instalación

### 1. Servidor de Señalización

#### Opción A: Despliegue en Railway.app (Gratis)

1. Crea una cuenta en [Railway.app](https://railway.app)
2. Haz clic en "New Project" → "Deploy from GitHub repo"
3. Selecciona este repositorio
4. Railway detectará automáticamente el servidor Node.js
5. Copia la URL generada (ej: `https://tu-app.railway.app`)

#### Opción B: Ejecución local

```bash
cd signaling-server
npm install
npm start
```

El servidor estará en `ws://localhost:8080`

### 2. Cliente de Escritorio

```bash
cd desktop-client
npm install
npm start
```

## 📖 Uso

### Como Host (compartir tu pantalla)

1. Abre RemoteDesk
2. Haz clic en **"Compartir mi pantalla"**
3. Selecciona la pantalla o ventana que deseas compartir
4. Comparte el código de acceso de 9 dígitos con la otra persona
5. Espera a que se conecten

### Como Invitado (controlar otra PC)

1. Abre RemoteDesk
2. Haz clic en **"Conectar a otra PC"**
3. Ingresa el código de acceso de 9 dígitos
4. Haz clic en **"Conectar"**
5. ¡Listo! Ahora puedes controlar la otra computadora

## 🔧 Configuración

### Cambiar servidor de señalización

En la pantalla de bienvenida, actualiza la URL del servidor:

```
ws://localhost:8080          # Local
wss://tu-app.railway.app     # Railway (producción)
```

### Variables de entorno del servidor

Crea un archivo `.env` en `signaling-server/`:

```env
PORT=8080
NODE_ENV=production
SESSION_TIMEOUT_MS=3600000
MAX_SESSIONS=1000
```

## 🔐 Seguridad

- **Cifrado end-to-end**: WebRTC utiliza DTLS-SRTP automáticamente
- **Códigos únicos**: Cada sesión tiene un código de 9 dígitos único
- **Expiración**: Las sesiones expiran después de 1 hora
- **Sin almacenamiento**: El servidor no guarda datos de sesión
- **Permisos**: El host debe aprobar cada conexión

## 🛠️ Desarrollo

### Estructura del proyecto

```
RemoteDesk/
├── signaling-server/          # Servidor de señalización
│   ├── server.js             # Servidor principal
│   ├── SessionManager.js     # Gestión de sesiones
│   └── config.js             # Configuración
│
└── desktop-client/           # Cliente de escritorio
    ├── main.js               # Proceso principal de Electron
    ├── preload.js            # Preload script
    ├── src/
    │   ├── index.html        # UI principal
    │   ├── styles.css        # Estilos
    │   ├── renderer.js       # Lógica de UI
    │   └── modules/          # Módulos
    │       ├── SignalingClient.js
    │       ├── WebRTCManager.js
    │       ├── ScreenCapture.js
    │       ├── RemoteControl.js
    │       ├── ClipboardSync.js
    │       └── FileTransfer.js
    └── package.json
```

### Compilar aplicación

```bash
cd desktop-client

# Windows
npm run build:win

# macOS
npm run build:mac

# Linux
npm run build:linux
```

## 🐛 Solución de problemas

### No se puede establecer conexión

1. Verifica que el servidor de señalización esté funcionando
2. Asegúrate de que ambos clientes usen la misma URL del servidor
3. Verifica tu firewall (debe permitir WebRTC)
4. Si estás detrás de un NAT muy restrictivo, considera usar un servidor TURN

### Control remoto no funciona

1. En macOS: Ve a Preferencias del Sistema → Seguridad y Privacidad → Accesibilidad
2. Agrega RemoteDesk a la lista de aplicaciones permitidas
3. En Windows: Ejecuta como administrador si es necesario

### Baja calidad de video

1. Reduce la resolución de la pantalla compartida
2. Cierra aplicaciones que consuman ancho de banda
3. Verifica tu conexión a Internet

## 📊 Limitaciones actuales

- **Sin servidor TURN**: Las conexiones funcionan en ~70% de casos. Si ambas computadoras están detrás de NATs muy restrictivos, la conexión puede fallar.
- **Solución**: Agregar un servidor TURN propio (~$5-10/mes) aumenta la tasa de éxito al 99%

## 🤝 Contribuir

Las contribuciones son bienvenidas! Por favor:

1. Haz fork del proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

MIT License - Siéntete libre de usar este proyecto como desees.

## 🙏 Agradecimientos

- WebRTC por hacer posible las conexiones P2P
- Electron por el framework multiplataforma
- robotjs por el control de mouse/teclado

---

**¿Necesitas ayuda?** Abre un issue en GitHub o consulta la documentación completa.
