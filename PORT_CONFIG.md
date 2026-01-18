# Configuración de Puertos - RemoteDesk

## 🔌 Puertos Utilizados

### Servidor de Señalización
- **Puerto por defecto**: `9090`
- **Protocolo**: WebSocket (ws://)
- **URL local**: `ws://localhost:9090`
- **URL red local**: `ws://192.168.x.x:9090`

### ¿Por qué puerto 9090?

El puerto 8080 suele estar ocupado por:
- Servidores web de desarrollo
- Proxies
- Otras aplicaciones

El puerto 9090 tiene menos conflictos.

---

## 🔧 Cambiar el Puerto

### En el Servidor

Edita `signaling-server/config.js`:
```javascript
export const config = {
  port: process.env.PORT || 9090,  // Cambia aquí
```

O usa variable de entorno:
```bash
set PORT=9091
npm start
```

### En los Clientes

**Desktop Client:**
En la pantalla de bienvenida, cambia la URL a:
```
ws://localhost:9091
```

**Android App:**
En el campo "Servidor de señalización":
```
ws://192.168.1.100:9091
```

---

## 📋 Puertos Recomendados

Si 9090 también está ocupado, usa uno de estos:

- `9091` - Primera alternativa
- `9092` - Segunda alternativa  
- `3000` - Común para desarrollo
- `5000` - Alternativa popular
- `8888` - Otra opción

**Evita estos puertos comunes:**
- `80` - HTTP
- `443` - HTTPS
- `3306` - MySQL
- `5432` - PostgreSQL
- `8080` - Tomcat/desarrollo web
- `27017` - MongoDB

---

## ✅ Verificar Puerto Libre

**Windows:**
```bash
netstat -ano | findstr :9090
```

Si no muestra nada = puerto libre ✅

**Linux/Mac:**
```bash
lsof -i :9090
```

---

## 🚀 Configuración Actual

**Servidor**: Puerto `9090`  
**URL local**: `ws://localhost:9090`  
**URL red**: `ws://TU_IP_LOCAL:9090`

Todos los scripts ya están actualizados para usar el puerto 9090.
