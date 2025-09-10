/* Pruebas de conectividad sin backend */
const $ = (sel) => document.querySelector(sel);
const out = (el, msg, mode="set") => {
  const target = typeof el === "string" ? $(el) : el;
  if (!target) return;
  target.classList.remove("ok","bad");
  if (mode === "append") target.textContent += msg;
  else target.textContent = msg;
};

const fmtHeaders = (headers) => {
  const arr = [];
  headers.forEach((v, k) => arr.push(`${k}: ${v}`));
  return arr.join('\n');
};

// 1) IP pública y latencia
$("#btn-ip").addEventListener("click", async () => {
  const el = "#ip-out";
  out(el, "Consultando IP pública...");
  try {
    const t0 = performance.now();
    const r = await fetch("https://api.ipify.org?format=json", { cache: "no-store" });
    const t1 = performance.now();
    if (!r.ok) throw new Error("HTTP " + r.status);
    const data = await r.json();
    out(el, `IP pública: ${data.ip}\nTiempo: ${(t1 - t0).toFixed(1)} ms`, "set");
    $(el).classList.add("ok");
  } catch (e) {
    out(el, "Error: " + e.message);
    $(el).classList.add("bad");
  }
});

$("#btn-rt").addEventListener("click", async () => {
  const el = "#rt-out";
  const url = $("#rt-url").value.trim();
  if (!url) return out(el, "Ingresa una URL.");
  out(el, `Midiendo latencia a ${url}...`);
  try {
    const t0 = performance.now();
    const r = await fetch(url, { cache: "no-store", mode: "no-cors" });
    const t1 = performance.now();
    // Con no-cors, no podemos leer estado; sólo medimos tiempo hasta headers.
    out(el, `RTT aproximado: ${(t1 - t0).toFixed(1)} ms (método fetch HEAD).`);
    $(el).classList.add("ok");
  } catch (e) {
    out(el, "Error: " + e.message);
    $(el).classList.add("bad");
  }
});

// 2) HTTP GET
$("#btn-http").addEventListener("click", async () => {
  const el = "#http-out";
  const url = $("#http-url").value.trim();
  if (!url) return out(el, "Ingresa una URL.");
  out(el, `Solicitando GET a ${url}...`);
  try {
    const t0 = performance.now();
    const r = await fetch(url, { cache: "no-store" });
    const t1 = performance.now();
    const text = await r.text().catch(() => "(sin cuerpo o bloqueado por CORS)");
    const headers = fmtHeaders(r.headers);
    out(el, [
      `Status: ${r.status} ${r.statusText}`,
      `Tiempo: ${(t1 - t0).toFixed(1)} ms`,
      `URL final: ${r.url}`,
      `Headers:\n${headers}`,
      `---`,
      `Body (primeros 2 KB):`,
      text.slice(0, 2048)
    ].join("\n"));
    $(el).classList.add(r.ok ? "ok" : "bad");
  } catch (e) {
    out(el, "Error: " + e.message);
    $(el).classList.add("bad");
  }
});

// 3) WebSocket
$("#btn-ws").addEventListener("click", async () => {
  const el = "#ws-out";
  const url = $("#ws-url").value.trim();
  const msg = $("#ws-msg").value;
  if (!url) return out(el, "Ingresa una URL ws:// o wss://");
  out(el, `Conectando a ${url}...`);
  try {
    const t0 = performance.now();
    const ws = new WebSocket(url);
    let events = [];
    ws.onopen = () => {
      const t1 = performance.now();
      events.push(`Abierto en ${(t1 - t0).toFixed(1)} ms`);
      ws.send(msg || "ping");
      events.push(`Enviado: ${msg || "ping"}`);
      out(el, events.join("\n"));
    };
    ws.onmessage = (e) => {
      events.push(`Recibido: ${typeof e.data === "string" ? e.data.slice(0, 512) : "[binario]"}`);
      out(el, events.join("\n"));
      ws.close(1000, "done");
    };
    ws.onerror = (e) => {
      events.push("Error de socket (ver consola).");
      out(el, events.join("\n"));
      document.querySelector(el).classList.add("bad");
    };
    ws.onclose = (ev) => {
      events.push(`Cerrado: code=${ev.code} reason=${ev.reason}`);
      out(el, events.join("\n"));
      document.querySelector(el).classList.add("ok");
    };
  } catch (e) {
    out(el, "Error: " + e.message);
    document.querySelector(el).classList.add("bad");
  }
});

// 4) DNS over HTTPS (Cloudflare)
$("#btn-dns").addEventListener("click", async () => {
  const el = "#dns-out";
  const name = $("#dns-name").value.trim();
  const type = $("#dns-type").value;
  if (!name) return out(el, "Ingresa un dominio.");
  out(el, `Resolviendo ${name} (${type}) vía DoH...`);
  try {
    const url = `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(name)}&type=${encodeURIComponent(type)}`;
    const r = await fetch(url, { headers: { "accept": "application/dns-json" }, cache: "no-store" });
    if (!r.ok) throw new Error("HTTP " + r.status);
    const data = await r.json();
    out(el, JSON.stringify(data, null, 2));
    $(el).classList.add("ok");
  } catch (e) {
    out(el, "Error: " + e.message);
    $(el).classList.add("bad");
  }
});

// 5) Imagen
$("#btn-img").addEventListener("click", async () => {
  const wrap = $("#img-wrap");
  const el = "#img-out";
  wrap.innerHTML = "";
  const url = $("#img-url").value.trim();
  if (!url) return out(el, "Ingresa una URL de imagen.");
  out(el, "Cargando...");
  const img = new Image();
  const t0 = performance.now();
  img.onload = () => {
    const t1 = performance.now();
    wrap.appendChild(img);
    out(el, `Cargada en ${(t1 - t0).toFixed(1)} ms | ${img.naturalWidth}×${img.naturalHeight}px`);
    $(el).classList.add("ok");
  };
  img.onerror = () => {
    out(el, "Error al cargar la imagen.");
    $(el).classList.add("bad");
  };
  img.src = url + (url.includes("?") ? "&" : "?") + "cachebust=" + Date.now();
});
