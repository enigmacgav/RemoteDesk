# Guía de Compilación - RemoteDesk

## 🎯 Estructura de Entregables

El proyecto está organizado para generar instaladores en la carpeta `entregables/`:

```
RemoteDesk/
├── entregables/
│   ├── windows/          # Instaladores .exe
│   ├── android/          # APKs .apk
│   ├── linux/            # AppImages
│   ├── macos/            # DMG
│   └── server/           # Servidor empaquetado
├── build-windows.bat     # Compilar Windows
├── build-android.bat     # Compilar Android
└── build-all.bat         # Compilar todo
```

---

## 🔨 Compilar Instalador de Windows

### Opción 1: Script Automático (Recomendado)

```bash
# Ejecutar como Administrador
build-windows.bat
```

### Opción 2: Manual

```bash
cd desktop-client
npm run build:win
```

El instalador se creará en: `desktop-client/dist/RemoteDesk Setup 1.0.0.exe`

---

## ⚠️ Solución a Error de Permisos

Si ves el error: `Cannot create symbolic link : El cliente no dispone de un privilegio requerido`

**Solución:**

1. **Ejecutar PowerShell como Administrador**
2. Ejecutar:
   ```powershell
   cd C:\Users\enigm\IA\RemoteDesk\desktop-client
   npm run build:win
   ```

**O bien, habilitar modo desarrollador en Windows:**

1. Configuración → Actualización y seguridad → Para desarrolladores
2. Activar "Modo de desarrollador"
3. Reiniciar
4. Ejecutar el build normalmente

---

## 📦 Compilar Android APK

```bash
build-android.bat
```

O manualmente:
```bash
cd Android
gradlew assembleDebug
```

APK en: `Android/app/build/outputs/apk/debug/app-debug.apk`

---

## 🚀 Compilar Todo

```bash
build-all.bat
```

Esto compilará:
- ✅ Windows (.exe)
- ✅ Android (.apk)

---

## 📋 Requisitos para Compilar

### Windows
- Node.js 18+
- npm
- Permisos de administrador (para electron-builder)

### Android
- JDK 17
- Android SDK
- Gradle

---

## 🎁 Distribución

Una vez compilados, los instaladores estarán en:

```
entregables/
├── windows/
│   └── RemoteDesk-Setup-1.0.0.exe    (~150MB)
└── android/
    └── RemoteDesk-1.0.0.apk          (~50MB)
```

Puedes distribuir estos archivos directamente a los usuarios.

---

## 💡 Alternativa: Usar sin Compilar

Si no quieres compilar, puedes ejecutar directamente:

```bash
# Servidor
cd signaling-server
npm start

# Cliente
cd desktop-client
npm start
```

Esto funciona igual pero requiere tener Node.js instalado.
