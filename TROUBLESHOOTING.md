# Solución de Problemas - RemoteDesk

## 🐛 Problemas Comunes y Soluciones

### Error: "No se puede conectar al servidor"

**Causa:** El servidor de señalización no está ejecutándose.

**Solución:**
1. Abre otra terminal
2. Ejecuta: `start-local-server.bat`
3. Verifica que veas: "🚀 RemoteDesk Signaling Server running on port 8080"
4. En la app, asegúrate de usar: `ws://localhost:8080`

---

### Error: "WebSocket connection failed"

**Causa:** URL del servidor incorrecta o firewall bloqueando.

**Solución:**
1. Verifica la URL: debe ser `ws://localhost:8080` (no `wss://`)
2. Desactiva temporalmente el firewall de Windows
3. Asegúrate de que el puerto 8080 no esté en uso

---

### Error: "Cannot find module 'robotjs'"

**Causa:** Dependencias no instaladas correctamente.

**Solución:**
```bash
cd desktop-client
npm install --force
npm rebuild robotjs
```

---

### Error: "Screen capture permission denied" (macOS)

**Solución:**
1. System Preferences → Security & Privacy
2. Privacy → Screen Recording
3. Agregar Electron/RemoteDesk

---

### La aplicación se cierra inmediatamente

**Causa:** Error de JavaScript no capturado.

**Solución:**
1. Ejecuta: `RemoteDesk-Debug.bat`
2. Lee los errores en la consola
3. Comparte los errores para ayuda específica

---

## 🔍 Ver Errores Detallados

### Opción 1: Usar versión Debug

```bash
RemoteDesk-Debug.bat
```

Esto mantendrá la consola abierta mostrando todos los errores.

### Opción 2: Ver DevTools en la App

La aplicación ahora abre automáticamente las DevTools (F12) donde puedes ver:
- Console: Errores de JavaScript
- Network: Problemas de conexión
- Application: Estado de la app

---

## 📝 Verificar que Todo Esté Correcto

### 1. Verificar Node.js
```bash
node --version
# Debe mostrar: v18.x.x o superior
```

### 2. Verificar Dependencias
```bash
cd desktop-client
dir node_modules
# Debe existir la carpeta
```

### 3. Verificar Servidor
```bash
cd signaling-server
npm start
# Debe mostrar: "running on port 8080"
```

### 4. Probar Conexión
```bash
# En PowerShell
Test-NetConnection -ComputerName localhost -Port 8080
```

---

## 🆘 Errores Específicos

### "EADDRINUSE: address already in use :::8080"

**Solución:**
```bash
# Encontrar proceso usando puerto 8080
netstat -ano | findstr :8080

# Matar proceso (reemplaza PID)
taskkill /PID <numero_pid> /F
```

### "Error: spawn ENOENT"

**Solución:**
```bash
# Reinstalar dependencias
cd desktop-client
rmdir /s /q node_modules
npm install
```

---

## 📞 Obtener Ayuda

Si ninguna solución funciona:

1. Ejecuta `RemoteDesk-Debug.bat`
2. Copia TODOS los errores de la consola
3. Comparte:
   - Versión de Node.js (`node --version`)
   - Sistema operativo
   - Errores completos de la consola

---

## ✅ Checklist de Diagnóstico

- [ ] Node.js instalado (v18+)
- [ ] Dependencias instaladas (`node_modules` existe)
- [ ] Servidor ejecutándose (`start-local-server.bat`)
- [ ] Puerto 8080 libre
- [ ] Firewall permite conexiones locales
- [ ] URL correcta: `ws://localhost:8080`
