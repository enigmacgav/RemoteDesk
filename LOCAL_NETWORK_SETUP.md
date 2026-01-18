# RemoteDesk - Configuración de Red Local

## 🏠 Guía de Uso en Red Local (Sin Internet)

Esta guía te permite usar RemoteDesk completamente en tu red local sin depender de servicios externos.

---

## 📋 Requisitos

- Todas las computadoras/dispositivos en la **misma red WiFi/Ethernet**
- Una computadora que actuará como "servidor"

---

## 🚀 Configuración Paso a Paso

### Paso 1: Elegir la Computadora Servidor

Elige una computadora que:
- Esté encendida cuando quieras usar RemoteDesk
- Tenga Node.js instalado
- Esté en la misma red que los demás dispositivos

---

### Paso 2: Iniciar el Servidor

En la computadora servidor:

```bash
cd C:\Users\enigm\IA\RemoteDesk\signaling-server
npm start
```

Verás:
```
🚀 RemoteDesk Signaling Server running on port 8080
```

---

### Paso 3: Obtener la IP del Servidor

**En Windows:**
```bash
ipconfig
```
Busca "IPv4 Address" en tu adaptador de red activo.
Ejemplo: `192.168.1.100`

**En macOS/Linux:**
```bash
ifconfig
# o
ip addr show
```

**Anota esta IP**, la necesitarás en todos los clientes.

---

### Paso 4: Configurar los Clientes

#### En Aplicación de Escritorio:

1. Abre RemoteDesk
2. En la pantalla de bienvenida, cambia la URL del servidor a:
   ```
   ws://192.168.1.100:8080
   ```
   (Reemplaza `192.168.1.100` con la IP de tu servidor)

#### En Android:

1. Abre la app RemoteDesk
2. En "Servidor de señalización":
   ```
   ws://192.168.1.100:8080
   ```

---

### Paso 5: Conectar

**Host (compartir pantalla):**
1. Click en "Compartir mi pantalla"
2. Selecciona pantalla
3. Anota el código: `123-456-789`

**Guest (controlar):**
1. Click en "Conectar a otra PC"
2. Ingresa el código: `123-456-789`
3. ¡Listo!

---

## 🔧 Configuración Avanzada

### Hacer que el Servidor Inicie Automáticamente

#### Windows - Crear Acceso Directo de Inicio

1. Crea un archivo `start-server.bat`:
   ```batch
   @echo off
   cd C:\Users\enigm\IA\RemoteDesk\signaling-server
   npm start
   ```

2. Copia el acceso directo a:
   ```
   C:\Users\TU_USUARIO\AppData\Roaming\Microsoft\Windows\Start Menu\Programs\Startup
   ```

#### Linux/Mac - Servicio systemd

Crea `/etc/systemd/system/remotedesk.service`:

```ini
[Unit]
Description=RemoteDesk Signaling Server
After=network.target

[Service]
Type=simple
User=tu_usuario
WorkingDirectory=/ruta/a/RemoteDesk/signaling-server
ExecStart=/usr/bin/npm start
Restart=always

[Install]
WantedBy=multi-user.target
```

Habilita:
```bash
sudo systemctl enable remotedesk
sudo systemctl start remotedesk
```

---

### Asignar IP Estática al Servidor

Para que la IP no cambie:

1. Accede a tu router (generalmente `192.168.1.1`)
2. Busca "DHCP Reservation" o "Static IP"
3. Asigna una IP fija a la MAC address de tu servidor
4. Ejemplo: Siempre asignar `192.168.1.100` a tu servidor

---

## 🌐 Acceso desde Internet (Opcional)

Si quieres acceder desde fuera de tu red local:

### Opción A: Tailscale (Recomendado)

1. Instala Tailscale en todas las computadoras: https://tailscale.com
2. Inicia sesión en todas
3. Usa las IPs de Tailscale (empiezan con `100.x.x.x`)
4. URL del servidor: `ws://100.64.0.1:8080`

### Opción B: Port Forwarding

1. En tu router, redirige puerto `8080` a la IP de tu servidor
2. Obtén tu IP pública: `curl ifconfig.me`
3. URL del servidor: `ws://TU_IP_PUBLICA:8080`

**⚠️ Advertencia:** Port forwarding expone tu servidor a Internet. Asegúrate de:
- Usar contraseñas fuertes
- Configurar firewall
- Considerar usar HTTPS/WSS

---

## 🔒 Seguridad en Red Local

Aunque estés en red local, considera:

1. **Firewall**: Permite solo puerto 8080
2. **Red WiFi**: Usa WPA2/WPA3 con contraseña fuerte
3. **Red de invitados**: Separa dispositivos de confianza de invitados

---

## 📊 Topología de Red

```
┌─────────────────────────────────────────┐
│         Red Local (192.168.1.x)         │
│                                         │
│  ┌──────────────┐                       │
│  │   Router     │                       │
│  │ 192.168.1.1  │                       │
│  └──────┬───────┘                       │
│         │                               │
│    ┌────┴────┬─────────┬──────────┐    │
│    │         │         │          │    │
│  ┌─▼──┐   ┌─▼──┐   ┌──▼─┐     ┌──▼─┐  │
│  │Srv │   │PC1 │   │PC2 │     │And │  │
│  │.100│   │.101│   │.102│     │.103│  │
│  └────┘   └────┘   └────┘     └────┘  │
│  Server   Client   Client    Client   │
│                                         │
└─────────────────────────────────────────┘
```

---

## ❓ Preguntas Frecuentes

**P: ¿Necesito Internet?**  
R: No, funciona completamente sin Internet en red local.

**P: ¿Puedo apagar el servidor?**  
R: Sí, pero nadie podrá conectarse mientras esté apagado.

**P: ¿Funciona con WiFi y Ethernet mezclados?**  
R: Sí, siempre que estén en la misma red.

**P: ¿Cuántos dispositivos pueden conectarse?**  
R: El servidor soporta hasta 1000 sesiones simultáneas por defecto.

**P: ¿Qué pasa si cambio de red WiFi?**  
R: Debes actualizar la IP del servidor en los clientes.

---

## 🎯 Resumen

✅ **100% local** - Sin dependencias externas  
✅ **Gratis** - Sin costos mensuales  
✅ **Privado** - Tus datos no salen de tu red  
✅ **Rápido** - Baja latencia en red local  
✅ **Simple** - Solo necesitas una computadora como servidor  

¡Disfruta tu sistema de escritorio remoto completamente autónomo! 🚀
