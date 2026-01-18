# RemoteDesk Android

Aplicación Android para controlar computadoras remotamente.

## 🚀 Características

- 📱 Control táctil optimizado para móvil
- ⌨️ Teclado virtual integrado
- 🎥 Visualización de pantalla remota en tiempo real
- 🔐 Conexión segura con cifrado end-to-end
- 🌐 Compatible con Windows, macOS y Linux

## 📋 Requisitos

- Android 7.0 (API 24) o superior
- Android Studio Arctic Fox o superior
- JDK 17

## 🛠️ Compilación

### Abrir en Android Studio

1. Abre Android Studio
2. File → Open → Selecciona la carpeta `Android`
3. Espera a que Gradle sincronice
4. Click en "Run" o presiona Shift+F10

### Compilar desde línea de comandos

```bash
cd Android
./gradlew assembleDebug
```

El APK se generará en: `app/build/outputs/apk/debug/app-debug.apk`

### Compilar APK de Release

```bash
./gradlew assembleRelease
```

## 📱 Instalación

### Desde Android Studio

1. Conecta tu dispositivo Android por USB
2. Habilita "Depuración USB" en Opciones de Desarrollador
3. Click en "Run" en Android Studio

### Instalación manual del APK

```bash
adb install app/build/outputs/apk/debug/app-debug.apk
```

## 🎮 Uso

1. Abre la app RemoteDesk en tu Android
2. Configura la URL del servidor de señalización
3. Ingresa el código de 9 dígitos de la computadora
4. Toca "Conectar"
5. ¡Controla la computadora con gestos táctiles!

### Controles Táctiles

- **Tap**: Click izquierdo
- **Arrastrar**: Mover mouse
- **Botón teclado**: Abrir teclado virtual
- **Escribir**: El texto se envía a la computadora remota

## 🏗️ Estructura del Proyecto

```
Android/
├── app/
│   ├── src/main/
│   │   ├── java/com/remotedesk/android/
│   │   │   ├── RemoteDeskApplication.kt
│   │   │   ├── network/
│   │   │   │   └── SignalingClient.kt
│   │   │   ├── webrtc/
│   │   │   │   └── WebRTCManager.kt
│   │   │   └── ui/
│   │   │       ├── MainActivity.kt
│   │   │       └── RemoteViewerActivity.kt
│   │   ├── res/
│   │   │   ├── layout/
│   │   │   ├── values/
│   │   │   └── ...
│   │   └── AndroidManifest.xml
│   └── build.gradle
├── build.gradle
└── settings.gradle
```

## 🔧 Configuración

### Cambiar servidor por defecto

Edita `MainActivity.kt`:

```kotlin
private var serverUrl: String = "wss://tu-servidor.com"
```

### Permisos

La app requiere los siguientes permisos:
- `INTERNET` - Para conexión de red
- `ACCESS_NETWORK_STATE` - Para verificar conectividad

## 🐛 Solución de Problemas

### Error de compilación de WebRTC

Si hay errores con la librería WebRTC:

```bash
./gradlew clean
./gradlew build --refresh-dependencies
```

### No se puede conectar

1. Verifica que el servidor de señalización esté ejecutándose
2. Asegúrate de que la URL sea correcta (ws:// o wss://)
3. Verifica tu conexión a Internet
4. Revisa los logs en Logcat

### Control táctil no funciona

1. Asegúrate de que la conexión esté establecida
2. Verifica que veas el video remoto
3. Revisa que los permisos estén otorgados

## 📊 Dependencias Principales

- **WebRTC**: `org.webrtc:google-webrtc:1.0.32006`
- **OkHttp**: `com.squareup.okhttp3:okhttp:4.12.0`
- **Gson**: `com.google.code.gson:gson:2.10.1`
- **Material Components**: `com.google.android.material:material:1.11.0`

## 🚀 Próximas Características

- [ ] Gestos multi-touch (pinch to zoom)
- [ ] Scroll con dos dedos
- [ ] Click derecho con toque prolongado
- [ ] Transferencia de archivos
- [ ] Sincronización de portapapeles
- [ ] Múltiples sesiones guardadas

## 📄 Licencia

MIT License - Ver LICENSE en el directorio raíz
