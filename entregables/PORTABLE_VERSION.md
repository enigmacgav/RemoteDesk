# RemoteDesk - Versión Portable

## 🎯 ¿Qué es la Versión Portable?

La versión portable **NO requiere instalación**. Simplemente ejecutas el archivo `.bat` y la aplicación inicia.

**Ventajas:**
- ✅ No requiere permisos de administrador
- ✅ No necesita compilación
- ✅ Funciona inmediatamente
- ✅ Portable - puedes copiarla a USB
- ✅ No modifica el registro de Windows

**Desventajas:**
- ⚠️ Requiere tener Node.js instalado
- ⚠️ No aparece en el menú inicio
- ⚠️ Carpeta más grande (~500MB con node_modules)

---

## 🚀 Cómo Usar

### Opción 1: Ejecutar Directamente

Doble click en:
```
C:\Users\enigm\IA\RemoteDesk\RemoteDesk-Portable.bat
```

### Opción 2: Crear Acceso Directo

1. Click derecho en `RemoteDesk-Portable.bat`
2. "Crear acceso directo"
3. Arrastra el acceso directo al escritorio
4. Renombra a "RemoteDesk"

---

## 📦 Distribuir Versión Portable

Si quieres compartir RemoteDesk con otros sin que instalen Node.js:

### Paso 1: Empaquetar con Node.js Portable

1. Descarga Node.js Portable: https://nodejs.org/dist/v18.19.0/node-v18.19.0-win-x64.zip
2. Extrae en `RemoteDesk\portable-node\`
3. Usa el script `RemoteDesk-Portable-Standalone.bat`

### Paso 2: Comprimir

Comprime toda la carpeta `RemoteDesk` en un ZIP:
```
RemoteDesk-Portable-v1.0.0.zip (~200MB)
```

Los usuarios solo necesitan:
1. Extraer el ZIP
2. Doble click en `RemoteDesk-Portable.bat`

---

## 🔧 Solución al Problema del Instalador

El instalador `.exe` requiere permisos especiales que electron-builder no puede obtener.

**Alternativas:**

1. **Usar versión portable** (actual) ✅
2. **Compilar en otra máquina** con permisos completos
3. **Usar electron-forge** en lugar de electron-builder
4. **Deshabilitar UAC temporalmente** (no recomendado)

---

## 💡 Recomendación

Para uso personal: **Versión Portable** es perfecta.

Para distribución masiva: Necesitarías:
- Certificado de firma de código (~$100/año)
- O compilar en un entorno con permisos completos
- O usar servicios de CI/CD (GitHub Actions)

---

## ✅ Próximos Pasos

1. Prueba la versión portable: `RemoteDesk-Portable.bat`
2. Si funciona bien, puedes crear un acceso directo
3. Para Android, compila el APK con `build-android.bat`
