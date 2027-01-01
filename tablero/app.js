const C = window.CONFIG;
const $ = (s) => document.querySelector(s);
const real = Boolean(C.supabaseUrl && C.supabaseAnonKey);
const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`); // los nombres vienen de internet
const dinero = (n) => "$" + Math.round(Number(n)).toLocaleString("es-MX");
const whatsapp = (tel, texto) => `https://wa.me/${tel.length === 10 ? "52" + tel : tel}${texto ? "?text=" + encodeURIComponent(texto) : ""}`;
const corta = (f) => new Date(f + "T12:00").toLocaleDateString("es-MX", { day: "numeric", month: "short" });
let sb, datos;

async function cargar() {
  if (!real) return structuredClone(window.DEMO);
  const pedir = async (consulta) => {
    const { data, error } = await consulta;
    if (error) throw error;
    return data;
  };
  const [resumen, semanas, inventario, margen, pendientes, clientes] = await Promise.all([
    pedir(sb.from("v_resumen").select().single()),
    pedir(sb.from("v_ventas_semana").select().order("semana")),
    pedir(sb.from("v_inventario").select().order("producir_antes_de")),
    pedir(sb.from("v_margen").select().order("ganancia", { ascending: false })),
    pedir(sb.from("v_pedidos").select().in("estado", ["nuevo", "confirmado"]).order("creado")),
    pedir(sb.from("v_clientes").select().order("total", { ascending: false })),
  ]);
  const hoy = new Date().toLocaleDateString("en-CA", { timeZone: "America/Mexico_City" });
  return { hoy, resumen, semanas, inventario, margen, pendientes, clientes };
}

const tabla = (cabezas, filas) => filas.length
  ? `<table><thead><tr>${cabezas.map((c) => `<th>${c}</th>`).join("")}</tr></thead><tbody>${
      filas.map((f) => `<tr>${f.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table>`
  : `<p class="vacio">Nada por ahora.</p>`;

// Cuántos días faltan para la fecha límite de producción (negativo = ya se pasó).
const margenDias = (i) => i.producir_antes_de ? Math.round((new Date(i.producir_antes_de) - new Date(datos.hoy)) / 864e5) : null;
function estado(i) {
  const d = margenDias(i);
  if (d !== null && d <= 0) return ["mal", "▲ Producir ya"];
  if (d !== null && d <= 14) return ["ojo", `● Antes del ${corta(i.producir_antes_de)}`];
  return ["bien", "✓ Suficiente"];
}

function grafica(semanas) {
  const caja = $("#grafica");
  const ancho = caja.clientWidth || 600, alto = 220, izq = 48, pie = 24;
  const max = Math.max(1000, ...semanas.map((s) => Number(s.ventas)));
  const tope = Math.ceil(max / 2000) * 2000, paso = (ancho - izq) / semanas.length, grosor = Math.min(28, paso - 6);
  const y = (v) => 8 + (alto - pie - 8) * (1 - v / tope);
  const cadaCuantas = paso < 48 ? 3 : 1;
  caja.innerHTML = `<svg width="${ancho}" height="${alto}" role="img" aria-label="Ventas de las últimas 12 semanas">
    ${[0, tope / 2, tope].map((v) => `<line class="guia" x1="${izq}" x2="${ancho}" y1="${y(v)}" y2="${y(v)}"/><text x="0" y="${y(v) + 4}">${v ? "$" + v / 1000 + "k" : "0"}</text>`).join("")}
    ${semanas.map((s, i) => {
      const x = izq + i * paso + (paso - grosor) / 2, h = y(0) - y(Number(s.ventas)), r = Math.min(4, h);
      return `<g class="barra" tabindex="0" data-i="${i}"><rect class="zona" x="${izq + i * paso}" y="0" width="${paso}" height="${alto - pie}"/>
        <path d="M${x} ${y(0)}v${-(h - r)}q0 ${-r} ${r} ${-r}h${grosor - 2 * r}q${r} 0 ${r} ${r}v${h - r}z"/></g>
        ${i % cadaCuantas === 0 ? `<text class="eje" x="${x + grosor / 2}" y="${alto - 6}">${corta(s.semana)}</text>` : ""}`;
    }).join("")}
  </svg><div class="globo" hidden></div>`;
  const globo = caja.querySelector(".globo");
  caja.querySelectorAll(".barra").forEach((g) => {
    const s = semanas[g.dataset.i];
    const mostrar = () => {
      globo.hidden = false;
      globo.innerHTML = `Semana del ${corta(s.semana)}${g.dataset.i == semanas.length - 1 ? " (en curso)" : ""}<b>${dinero(s.ventas)}</b>Ganancia ${dinero(s.ganancia)}`;
      globo.style.left = Math.min(ancho - 160, Math.max(0, izq + g.dataset.i * paso - 60)) + "px";
    };
    g.addEventListener("pointerenter", mostrar);
    g.addEventListener("focus", mostrar);
    g.addEventListener("pointerleave", () => (globo.hidden = true));
    g.addEventListener("blur", () => (globo.hidden = true));
  });
}

function pintar() {
  const { resumen: r, semanas, inventario, margen, pendientes, clientes } = datos;
  $("#fecha").textContent = corta(datos.hoy);
  $("#avisos").innerHTML = inventario.filter((i) => estado(i)[0] !== "bien").map((i) =>
    `<p class="aviso ${estado(i)[0]}"><b>${esc(i.nombre)}:</b> ${margenDias(i) <= 0 ? "produce hoy" : "produce antes del " + corta(i.producir_antes_de)}.
     Quedan ${i.disponible} barras, para unos ${i.dias_restantes} días, y el curado tarda 6 semanas.</p>`).join("");
  $("#cifras").innerHTML = [
    ["Ventas, 30 días", dinero(r.ventas_30d), ""],
    ["Ganancia bruta, 30 días", dinero(r.ganancia_30d), `Gastos del periodo: ${dinero(r.gastos_30d)}`],
    ["Pedidos pendientes", r.pendientes, `Por cobrar: ${dinero(r.por_cobrar)}`],
    ["Clientes que repiten", (r.pct_recompra ?? 0) + "%", "De quienes han comprado"],
  ].map(([t, v, n]) => `<div><span>${t}</span><strong>${v}</strong><small>${n}</small></div>`).join("");

  $("#pendientes").innerHTML = pendientes.length ? pendientes.map((p) => `
    <article>
      <div><b>#${p.id} ${esc(p.cliente)}</b><span>${esc(p.detalle)}</span>
        <small>${corta(p.fecha)} · ${esc(p.canal)} · ${esc(p.entrega)} · ${esc(p.estado)}</small></div>
      <strong>${dinero(p.total)}</strong>
      <div class="acciones">
        <a class="wa" target="_blank" rel="noopener" href="${esc(whatsapp(p.telefono, `Hola ${p.cliente.split(" ")[0]}, te escribimos de ${C.marca} por tu pedido #${p.id}: ${p.detalle}. Total ${dinero(p.total)}.`))}">WhatsApp</a>
        <button data-id="${p.id}" data-pagado="1" ${p.pagado ? "disabled" : ""}>${p.pagado ? "Pagado ✓" : "Marcar pagado"}</button>
        <button data-id="${p.id}" data-estado="entregado">Entregado</button>
      </div>
    </article>`).join("") : `<p class="vacio">No hay pedidos pendientes.</p>`;

  $("#inventario").innerHTML = tabla(["Jabón", "Listas", "Curando", "Por semana", "Estado"], inventario.map((i) =>
    [esc(i.nombre), i.disponible, i.en_curado, Number(i.venta_semanal), `<span class="chip ${estado(i)[0]}">${estado(i)[1]}</span>`]));
  $("#margen").innerHTML = tabla(["Jabón", "Piezas", "Ventas", "Ganancia", "Margen"], margen.map((m) =>
    [esc(m.nombre), m.piezas, dinero(m.ventas), dinero(m.ganancia), m.margen + "%"]));
  $("#clientes").innerHTML = tabla(["Cliente", "Última compra", "Pedidos", "Ha comprado", ""], clientes
    .filter((c) => c.acepta_mensajes && c.dias_sin_comprar > 45).slice(0, 8).map((c) =>
      [esc(c.nombre), `hace ${c.dias_sin_comprar} días`, c.pedidos, dinero(c.total),
       `<a href="${esc(whatsapp(c.telefono))}" target="_blank" rel="noopener">WhatsApp</a>`]));
  $("#tabla-semanas").innerHTML = tabla(["Semana", "Ventas", "Ganancia"], semanas.map((s) => [corta(s.semana), dinero(s.ventas), dinero(s.ganancia)]));
  grafica(semanas);
  buscar();
}

// Solo muestra resultados con 3 caracteres o más, para no dejar la lista de clientes a la vista.
function buscar() {
  const t = $("#buscar").value.trim().toLowerCase();
  if (t.length < 3) return ($("#encontrados").innerHTML = "");
  $("#encontrados").innerHTML = tabla(["Cliente", "Teléfono", "Pedidos", ""], datos.clientes
    .filter((c) => c.nombre.toLowerCase().includes(t) || c.telefono.includes(t)).slice(0, 8).map((c) =>
      [esc(c.nombre), esc(c.telefono), c.pedidos, `<button type="button" class="borrar" data-tel="${esc(c.telefono)}">Borrar</button>`]));
}

async function mostrar() {
  datos = await cargar();
  $("#acceso").hidden = true;
  $("#tablero").hidden = false;
  $("#salir").hidden = false;
  $("#modo").textContent = real ? "" : "Demo con datos ficticios. Los cambios se pierden al recargar.";
  pintar();
  if (real) escuchar();
}

// En vivo: Supabase avisa de cada cambio (respetando las mismas reglas de acceso) y se vuelve a consultar.
let canal, recarga;
function escuchar() {
  if (canal) return;
  canal = sb.channel("cambios").on("postgres_changes", { event: "*", schema: "public" }, (c) => {
    if (c.table === "pedidos" && c.eventType === "INSERT") anunciar("Entró un pedido nuevo");
    clearTimeout(recarga);
    recarga = setTimeout(() => mostrar().catch(() => {}), 800);
  }).subscribe((estado) => ($("#vivo").hidden = estado !== "SUBSCRIBED"));
}
// El navegador solo deja sonar después de un clic o una tecla en la página.
let audio;
for (const ev of ["pointerdown", "keydown"]) addEventListener(ev, () => {
  audio ||= new AudioContext();
  audio.resume();
});
function ding() {
  if (audio?.state !== "running") return;
  [[880, 0], [1318.5, 0.12]].forEach(([hz, espera]) => {
    const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + espera;
    o.frequency.value = hz;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.2, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
    o.connect(g).connect(audio.destination);
    o.start(t);
    o.stop(t + 1);
  });
}

function anunciar(texto) {
  let pila = $("#toasts");
  if (!pila) {
    pila = document.createElement("div");
    pila.id = "toasts";
    document.body.append(pila);
  }
  const a = document.createElement("div"), x = document.createElement("button");
  a.className = "toast";
  a.setAttribute("role", "status");
  a.append(texto, x);
  x.type = "button";
  x.textContent = "×";
  x.setAttribute("aria-label", "Cerrar aviso");
  x.addEventListener("click", () => a.remove());
  pila.append(a);
  ding();
  setTimeout(() => a.remove(), 5000);
}

$("#pendientes").addEventListener("click", async (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  const id = Number(b.dataset.id), nuevoEstado = b.dataset.estado || null, pagado = b.dataset.pagado ? true : null;
  b.disabled = true;
  if (real) {
    const { error } = await sb.rpc("cambiar_pedido", { p_id: id, p_estado: nuevoEstado, p_pagado: pagado });
    if (error) return alert("No se pudo guardar: " + error.message);
    return mostrar();
  }
  const p = datos.pendientes.find((x) => x.id === id);
  if (pagado) {
    p.pagado = true;
    datos.resumen.por_cobrar -= Number(p.total);
  }
  if (nuevoEstado) {
    datos.pendientes = datos.pendientes.filter((x) => x !== p);
    datos.resumen.pendientes--;
  }
  pintar();
});

$("#buscar").addEventListener("input", buscar);
$("#encontrados").addEventListener("click", async (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  const c = datos.clientes.find((x) => x.telefono === b.dataset.tel);
  if (!confirm(`¿Borrar a ${c.nombre} (${c.telefono}) y todos sus pedidos? No se puede deshacer.`)) return;
  b.disabled = true;
  if (real) {
    const { error } = await sb.rpc("borrar_cliente", { p_telefono: c.telefono });
    if (error) return alert("No se pudo borrar: " + error.message);
    return mostrar();
  }
  // En el demo sin base solo se quita de la pantalla.
  datos.clientes = datos.clientes.filter((x) => x !== c);
  datos.pendientes = datos.pendientes.filter((p) => p.telefono !== c.telefono);
  pintar();
});

$("#marca").textContent = C.marca;

// Salir borra la sesión de este navegador y recarga, así no quedan datos en pantalla.
$("#salir").addEventListener("click", async () => {
  if (real) await sb.auth.signOut({ scope: "local" });
  else sessionStorage.removeItem("entrada");
  location.reload();
});

// Saludo al entrar; el tablero se carga detrás mientras se ve.
function bienvenida() {
  const s = document.createElement("div");
  s.className = "saludo";
  s.setAttribute("role", "status");
  s.innerHTML = `<img src="logo.svg" alt=""><p>Bienvenido, <em>${esc(C.saludo || "")}</em></p>`;
  document.body.append(s);
  setTimeout(() => s.classList.add("fuera"), 2200);
  setTimeout(() => s.remove(), 2800);
  mostrar();
}
let espera;
addEventListener("resize", () => { clearTimeout(espera); espera = setTimeout(() => datos && grafica(datos.semanas), 150); });

// Entrada del demo: se compara un hash, la contraseña no está escrita en ningún archivo.
async function claveCorrecta(clave) {
  const bytes = (hex) => Uint8Array.from(hex.match(/../g), (h) => parseInt(h, 16));
  const llave = await crypto.subtle.importKey("raw", new TextEncoder().encode(clave), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: bytes(C.acceso.sal), iterations: 200000 }, llave, 256);
  return [...new Uint8Array(bits)].map((b) => b.toString(16).padStart(2, "0")).join("") === C.acceso.hash;
}

if (!real) {
  const f = $("#acceso");
  $("#rotulo-usuario").textContent = "Usuario";
  f.correo.type = "text";
  if (sessionStorage.getItem("entrada")) mostrar();
  else f.hidden = false;
  f.addEventListener("submit", async (e) => {
    e.preventDefault();
    $("#error").textContent = "";
    if (f.correo.value.trim().toLowerCase() === C.acceso.usuario && await claveCorrecta(f.clave.value)) {
      sessionStorage.setItem("entrada", "1");
      bienvenida();
    } else $("#error").textContent = "Usuario o contraseña incorrectos.";
  });
} else (async () => {
  const { createClient } = await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm");
  sb = createClient(C.supabaseUrl, C.supabaseAnonKey);
  const { data } = await sb.auth.getSession();
  if (data.session) mostrar();
  else $("#acceso").hidden = false;
  $("#rotulo-usuario").textContent = "Usuario";
  $("#acceso").correo.type = "text";
  $("#acceso").addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.target;
    const usuario = f.correo.value.trim().toLowerCase(), correo = usuario.includes("@") ? usuario : `${usuario}@${C.dominio}`;
    const { error } = await sb.auth.signInWithPassword({ email: correo, password: f.clave.value });
    if (error) $("#error").textContent = "Usuario o contraseña incorrectos.";
    else bienvenida();
  });
})();
