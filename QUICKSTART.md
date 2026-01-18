# Guía de Inicio Rápido - RemoteDesk

Esta guía te ayudará a probar RemoteDesk en tu máquina local en menos de 5 minutos.

## 🚀 Inicio Rápido

### Paso 1: Instalar Node.js

Si no tienes Node.js instalado:

**Windows:**
- Descarga desde [nodejs.org](https://nodejs.org) (versión LTS)
- Ejecuta el instalador

**macOS:**
```bash
brew install node
```

**Linux (Ubuntu/Debian):**
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs
```

Verifica la instalación:
```bash
node --version  # Debe mostrar v18.x o superior
npm --version
```

### Paso 2: Iniciar el Servidor de Señalización

Abre una terminal y ejecuta:

```bash
cd C:\Users\enigm\IA\RemoteDesk\signaling-server
npm install
npm start
```

Deberías ver:
```
🚀 RemoteDesk Signaling Server running on port 8080
   Environment: development
   Health check: http://localhost:8080/health
```

**¡Deja esta terminal abierta!** El servidor debe estar ejecutándose.

### Paso 3: Iniciar la Aplicación de Escritorio

Abre **otra terminal nueva** y ejecuta:

```bash
cd C:\Users\enigm\IA\RemoteDesk\desktop-client
npm install
```

**Nota**: La instalación puede tardar varios minutos la primera vez, especialmente al compilar `robotjs`.

Una vez completada la instalación:

```bash
npm start
```

La aplicación RemoteDesk se abrirá automáticamente.

### Paso 4: Probar la Conexión

#### En la primera computadora (Host):

1. Haz clic en **"Compartir mi pantalla"**
2. Selecciona la pantalla o ventana que deseas compartir
3. Verás un código de 9 dígitos (ej: `123-456-789`)
4. Copia este código

#### En la segunda computadora (o segunda instancia):

Para probar en la misma computadora, abre otra instancia:

```bash
# En otra terminal
cd C:\Users\enigm\IA\RemoteDesk\desktop-client
npm start
```

1. Haz clic en **"Conectar a otra PC"**
2. Ingresa el código de 9 dígitos
3. Haz clic en **"Conectar"**

¡Listo! Deberías ver la pantalla compartida y poder controlarla.

---

## 🔧 Solución de Problemas Comunes

### Error: "Cannot find module 'robotjs'"

**Windows:**
```bash
npm install --global windows-build-tools
cd desktop-client
npm rebuild robotjs
```

**macOS:**
```bash
xcode-select --install
cd desktop-client
npm rebuild robotjs
```

**Linux:**
```bash
sudo apt install -y libxtst-dev libpng++-dev
cd desktop-client
npm rebuild robotjs
```

### Error: "Port 8080 already in use"

Otro programa está usando el puerto 8080. Opciones:

1. Cierra el otro programa
2. Cambia el puerto en `signaling-server/.env`:
   ```env
   PORT=8081
   ```
   Y actualiza la URL en la app a `ws://localhost:8081`

### La aplicación no se abre

Verifica que la instalación completó correctamente:

```bash
cd desktop-client
npm install --verbose
```

Si hay errores, compártelos para ayudarte.

### No se puede establecer conexión

1. Verifica que el servidor de señalización esté ejecutándose
2. Verifica que la URL en la app sea `ws://localhost:8080`
3. Revisa los logs en ambas terminales

### Control remoto no funciona

**macOS:**
1. Ve a Preferencias del Sistema → Seguridad y Privacidad
2. Pestaña "Privacidad" → "Accesibilidad"
3. Agrega Electron/RemoteDesk a la lista

**Windows:**
- Ejecuta la aplicación como administrador

---

## 📝 Próximos Pasos

Una vez que funcione localmente:

1. **Desplegar el servidor**: Lee [DEPLOYMENT.md](DEPLOYMENT.md) para desplegar en Railway/Render
2. **Compilar la app**: Crea instaladores para distribuir
3. **Personalizar**: Modifica el código según tus necesidades

---

## 🆘 ¿Necesitas Ayuda?

Si encuentras problemas:

1. Revisa los logs en ambas terminales
2. Verifica que Node.js sea v18 o superior
3. Asegúrate de que ambas terminales estén en las carpetas correctas
4. Consulta el README.md para más detalles

---

## 🎉 ¡Felicidades!

Si llegaste hasta aquí y todo funciona, ¡tienes tu propio sistema de escritorio remoto funcionando!

Ahora puedes:
- Compartir tu pantalla con otros
- Controlar computadoras remotamente
- Transferir archivos
- Sincronizar portapapeles

Todo de forma **gratuita** y **segura** con cifrado end-to-end.
