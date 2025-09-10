# Sitio de Pruebas de Conectividad (estático)

Este pequeño sitio **estático** te ayuda a probar conectividad desde el navegador:

- IP pública y latencia HTTP.
- HTTP(S) GET con detalle de headers, tiempo y primeros 2 KB del body.
- WebSocket (wss/ws) a un echo server u otro endpoint.
- **DNS over HTTPS** (Cloudflare) para resolver A/AAAA/CNAME/TXT desde el navegador.
- Carga de imagen para verificar CDN/HTTPS/CORS básico.

> No hay backend ni recolección de datos. Todo corre en el navegador.

---

## 👟 Cómo publicarlo rápido

### Opción A: GitHub Pages (gratuito)
1. Crea un repositorio nuevo en GitHub llamado, por ejemplo, `connectivity-test-site`.
2. Sube los **tres** archivos: `index.html`, `styles.css`, `test.js` (y `README.md` si quieres).
3. En *Settings → Pages*, en **Build and deployment**, elige **Deploy from a branch**, selecciona la rama `main` y carpeta `/ (root)`.
4. Guarda. En ~1 minuto tendrás una URL del estilo: `https://TU_USUARIO.github.io/connectivity-test-site/`.

### Opción B: Netlify (1 click)
1. Entra a https://app.netlify.com/ y elige **New site from Git** (o arrastra la carpeta).
2. Deploy y listo. Obtendrás `https://NOMBRE-aleatorio.netlify.app`.

### Opción C: Vercel
1. `vercel deploy` con la carpeta del proyecto (o con su UI).
2. Obtendrás `https://...vercel.app`.

> Al ser un sitio estático no necesitas Node ni servidores. Sólo archivos.

---

## 🔧 Consejos de uso

- Para latencia, la URL por defecto `https://www.google.com/generate_204` responde vacío/204 y sirve para RTT aproximado.
- Para WebSocket, probamos por defecto con `wss://echo.websocket.events` (eco público). Puedes poner tu propio `wss://`.
- Para DNS sobre HTTPS usamos el endpoint de Cloudflare con `Accept: application/dns-json`. Algunos dominios pueden no permitir CORS en sus propios endpoints, pero Cloudflare DoH sí lo permite.
- Si un GET falla por **CORS**, igual puedes verificar **alcance de red** con el test de latencia (modo `no-cors`) o cargar una **imagen** desde ese dominio.
- Pon URLs **HTTP** o **HTTPS** según lo que quieras validar. En páginas servidas por HTTPS, los navegadores suelen **bloquear** contenido activo HTTP (mixed content).

---

## 🧪 Personalización rápida

- Cambia los valores por defecto en `index.html` (inputs).
- Agrega más tests (por ejemplo, HEAD/POST) en `test.js`.
- Si quieres un backend de eco, puedes usar servicios tipo webhook.site, o un serverless function (Netlify/Vercel) para pruebas de POST/PUT y ver payloads.

¡Éxitos con las pruebas!
