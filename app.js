const M = window.MARCA;
const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);
const dinero = (n) => "$" + n.toLocaleString("es-MX");
const carrito = new Map(); // id -> cantidad

const productos = [...M.jabones, M.estuche];
const buscar = (id) => productos.find((p) => p.id === id);
const boton = (p) => `<button class="btn" data-agregar="${p.id}">Agregar · ${dinero(p.precio)}</button>`;

function marca(el) {
  if (!M.logo) return void (el.textContent = M.nombre);
  const img = new Image();
  img.src = M.logo;
  img.alt = M.nombre;
  el.replaceChildren(img);
}

function pintarTienda() {
  document.title = `${M.nombre} · Jabón artesanal`;
  $(".marca").textContent = M.nombre; // en chico, solo el nombre
  marca($(".marca-pie"));
  $("#coleccion").innerHTML = M.jabones.map((j, i) => `
    <section class="pieza">
      <figure class="revelar"><img src="img/${j.id}.jpg" alt="Imagen de ambiente del jabón ${j.nombre}" loading="lazy"></figure>
      <div class="ficha revelar">
        <p class="rotulo">0${i + 1} — ${j.familia}</p>
        <h2>${j.nombre}</h2>
        <p class="texto">${j.texto}</p>
        <dl class="notas">${["Salida", "Corazón", "Fondo"].map((t, k) => `<div><dt>${t}</dt><dd>${j.notas[k]}</dd></div>`).join("")}</dl>
        <details><summary>Ingredientes</summary><p>${j.ingredientes}</p></details>
        <div class="compra">${boton(j)}<span>${j.peso}</span></div>
      </div>
    </section>`).join("");
  const e = M.estuche;
  $("#estuche").innerHTML = `<p class="rotulo">Para regalar</p><h2>${e.nombre}</h2><p class="texto">${e.texto}</p>${boton(e)}`;
}

function totales() {
  let subtotal = 0, piezas = 0;
  for (const [id, n] of carrito) {
    subtotal += buscar(id).precio * n;
    piezas += n;
  }
  const conEnvio = $("#form").entrega.value === "Envío";
  const envio = conEnvio && piezas ? M.envio : 0;
  return { subtotal, piezas, envio, total: subtotal + envio, conEnvio };
}

function pintarPedido() {
  const t = totales();
  $("#cuenta").textContent = t.piezas;
  $("#lineas").innerHTML = [...carrito].map(([id, n]) => {
    const j = buscar(id);
    return `<li><span>${j.nombre}</span>
      <span class="cantidad">
        <button type="button" data-cambiar="${id}" data-d="-1" aria-label="Quitar uno de ${j.nombre}">−</button>
        ${n}
        <button type="button" data-cambiar="${id}" data-d="1" aria-label="Agregar uno de ${j.nombre}">+</button>
      </span><span>${dinero(j.precio * n)}</span></li>`;
  }).join("");
  $("#vacio").hidden = t.piezas > 0;
  $("#subtotal").textContent = dinero(t.subtotal);
  $("#costo-envio").textContent = dinero(t.envio);
  $("#total").textContent = dinero(t.total);
  $("#confirmar").disabled = !t.piezas;
  $("#campo-dir").hidden = !t.conEnvio;
  $("#form").direccion.required = t.conEnvio;
}

function cambiar(id, d) {
  const n = (carrito.get(id) || 0) + d;
  if (n > 0) carrito.set(id, n);
  else carrito.delete(id);
  pintarPedido();
}

function abrir() {
  $("#form").hidden = false;
  $("#lineas").hidden = false;
  $("#listo").hidden = true;
  pintarPedido();
  $("#pedido").showModal();
}

document.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.agregar) {
    cambiar(b.dataset.agregar, 1);
    const antes = b.textContent;
    b.textContent = "Agregado";
    b.disabled = true;
    setTimeout(() => { b.textContent = antes; b.disabled = false; }, 1100);
  }
  if (b.dataset.cambiar) cambiar(b.dataset.cambiar, Number(b.dataset.d));
});

$("#abrir").addEventListener("click", abrir);
$("#cerrar").addEventListener("click", () => $("#pedido").close());
$("#regresar").addEventListener("click", () => $("#pedido").close());
$("#form").addEventListener("change", pintarPedido);
// Con Supabase configurado el pedido se guarda de verdad; el precio lo pone la base.
async function guardar(pedido) {
  const r = await fetch(`${M.supabaseUrl}/rest/v1/rpc/crear_pedido_web`, {
    method: "POST",
    headers: { apikey: M.supabaseAnonKey, Authorization: `Bearer ${M.supabaseAnonKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ p: pedido })
  });
  if (!r.ok) throw new Error((await r.json().catch(() => ({}))).message || "No se pudo enviar el pedido.");
  return r.json(); // número de pedido
}

$("#form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = e.target, t = totales();
  if (!t.piezas) return;
  let numero;
  if (M.supabaseUrl && M.supabaseAnonKey) {
    $("#confirmar").disabled = true;
    try {
      numero = await guardar({
        ...Object.fromEntries(["nombre", "telefono", "correo", "direccion"].map((k) => [k, f[k].value])),
        entrega: f.entrega.value, forma_pago: f.pago.value,
        items: [...carrito].map(([producto, cantidad]) => ({ producto, cantidad }))
      });
    } catch (error) {
      alert(error.message);
      $("#confirmar").disabled = false;
      return;
    }
  }
  const lineas = [...carrito].map(([id, n]) => `• ${n} × ${buscar(id).nombre}`);
  // textContent: lo que escribe el usuario nunca se interpreta como HTML.
  $("#resumen-pedido").textContent = [
    numero ? `Pedido #${numero}` : "Pedido",
    `A nombre de ${f.nombre.value}`,
    ...lineas,
    `Entrega: ${f.entrega.value}${t.conEnvio ? " — " + f.direccion.value : ""}`,
    `Pago: ${f.pago.value}`,
    ...(t.envio ? [`Envío: ${dinero(t.envio)}`] : []),
    `Total: ${dinero(t.total)}`
  ].join("\n");
  carrito.clear();
  f.reset();
  pintarPedido();
  f.hidden = true;
  $("#lineas").hidden = true;
  $("#vacio").hidden = true;
  $("#listo").hidden = false;
});

$("#simulado").hidden = Boolean(M.supabaseUrl && M.supabaseAnonKey);
pintarTienda();
pintarPedido();

// Aparición suave al hacer scroll; sin IntersectionObserver todo se ve igual.
if ("IntersectionObserver" in window) {
  document.documentElement.classList.add("animar");
  const ojo = new IntersectionObserver((es) => es.forEach((x) => {
    if (x.isIntersecting) { x.target.classList.add("visto"); ojo.unobserve(x.target); }
  }), { threshold: 0.15 });
  $$(".revelar").forEach((el) => ojo.observe(el));
}
addEventListener("scroll", () => $("#barra").classList.toggle("solida", scrollY > 40), { passive: true });
