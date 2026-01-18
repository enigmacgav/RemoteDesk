# Cómo Montar tu Servidor Local para Internet

Para que tu servidor local (en tu PC) sea accesible desde Internet, tienes 3 estrategias principales. 

Aquí te explico la **Estrategia 1 (Port Forwarding)** que es la más "independiente", y la **Estrategia 2 (Cloudflare Tunnel)** que es más segura y fácil.

---

## 🌎 Opción 1: Port Forwarding + DDNS (La forma clásica)

Esta opción hace que tu router redirija el tráfico de internet directamente a tu PC.

### ✅ Ventajas
- No dependes de servicios de túneles
- Conexión directa
- Totalmente bajo tu control

### 🛠️ Pasos de Configuración

#### 1. Asignar IP Fija a tu PC
Tu servidor necesita una IP local que no cambie (ej: `192.168.1.100`).
- Ve a la configuración de tu Router -> DHCP -> Address Reservation
- Asigna `192.168.1.100` a la MAC Address de tu PC.

#### 2. Abrir el Puerto en el Router (Port Forwarding)
- Ve a la sección "Port Forwarding", "Virtual Server" o "NAT" de tu router.
- Crea una nueva regla:
  - **Puerto Externo**: `9876`
  - **Puerto Interno**: `9876`
  - **IP Interna**: `192.168.1.100` (La IP de tu PC)
  - **Protocolo**: TCP/UDP

#### 3. Configurar DDNS (DNS Dinámico)
Como tu IP pública (la de tu casa) cambia, necesitas un nombre fijo.
- Usa un servicio gratuito como **DuckDNS**, **No-IP** o **Afraid.org**.
- Crea un dominio (ej: `mi-remotedesk.duckdns.org`).
- Configura el cliente DDNS en tu PC o en tu propio router para que actualice la IP automáticamente.

#### 4. Conectar
En los clientes (Android/Laptop fuera de casa), usa:
```
ws://mi-remotedesk.duckdns.org:9876
```

---

## 🛡️ Opción 2: Cloudflare Tunnel (Más Segura y Fácil)

Esta opción crea un túnel seguro sin abrir puertos en tu router. Instalas un pequeño programa y te da una URL pública `https`.

### ✅ Ventajas
- No necesitas abrir puertos en el router
- SSL (WSS://) automático y seguro
- Funciona aunque tu ISP use CGNAT

### 🛠️ Pasos con 'cloudflared' (Gratis)

1. **Descargar cloudflared**:
   - Descarga el ejecutable desde [Cloudflare Downloads](https://developers.cloudflare.com/cloudflare-one/connections/connect-apps/install-and-setup/installation/)

2. **Iniciar Túnel Rápido (Quick Tunnel)**:
   Abre una terminal (CMD/PowerShell) donde tengas `cloudflared.exe` y ejecuta:
   ```powershell
   cloudflared tunnel --url http://localhost:9876
   ```

3. **Obtener URL**:
   La terminal te mostrará algo como:
   ```
   +--------------------------------------------------------------------------------------------+
   |  Your quick Tunnel has been created! Visit it at (it may take some time to be reachable):  |
   |  https://random-name-here.trycloudflare.com                                              |
   +--------------------------------------------------------------------------------------------+
   ```

4. **Conectar**:
   - Copia esa URL (ej: `https://random-name-here.trycloudflare.com`)
   - En tus clientes, cambia `https://` por `wss://`
   - URL Final: `wss://random-name-here.trycloudflare.com`

---

## 🔒 Opción 3: Tailscale (Red Privada Virtual)

Si solo TÚ vas a conectarte (no usuarios externos), esta es la mejor.

1. Instala **Tailscale** en el servidor y en tu Android/Laptop.
2. Inicia sesión en ambos.
3. Tailscale le dará una IP única a tu servidor (ej: `100.x.x.x`).
4. Conecta usando esa IP: `ws://100.x.x.x:9876`.
5. **Ventaja**: Nadie en internet puede ver tu servidor, solo tus dispositivos.

---

## 🚦 Resumen: ¿Cuál elijo?

| Necesidad | Recomendación |
|-----------|---------------|
| Quiero compartir con amigos / clientes | **Opción 2 (Cloudflare)** o **Opción 1 (Port Forwarding)** |
| Solo yo voy a usarlo | **Opción 3 (Tailscale)** |
| No puedo acceder a mi router | **Opción 2 (Cloudflare)** |
| Quiero control total y ser independiente | **Opción 1 (Port Forwarding)** |

---

## ⚠️ Nota de Seguridad Importante

Al exponer tu servidor a internet (Opción 1 y 2), **cualquiera** podría intentar conectarse.
RemoteDesk tiene autenticación por código, pero es recomendable usar **Tailscale** si es para uso personal para añadir una capa extra de seguridad.
