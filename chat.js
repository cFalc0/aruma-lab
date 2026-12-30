// Asistente de menú: sin IA, respuestas fijas. Usa el carrito y el formulario de app.js.
(() => {
  const boton = document.createElement("button");
  boton.id = "burbuja";
  boton.type = "button";
  boton.textContent = "¿Te ayudo?";
  boton.setAttribute("aria-expanded", "false");

  const panel = document.createElement("section");
  panel.id = "chat";
  panel.hidden = true;
  panel.setAttribute("aria-label", "Asistente");
  panel.innerHTML = `<div class="cabecera"><span></span><button type="button" aria-label="Cerrar">×</button></div>
    <div class="mensajes" aria-live="polite"></div><div class="opciones"></div>`;
  panel.querySelector("span").textContent = M.nombre;
  const mensajes = panel.querySelector(".mensajes");
  const opciones = panel.querySelector(".opciones");
  document.body.append(panel, boton);

  function decir(texto, quien = "bot") {
    const p = document.createElement("p");
    p.className = quien;
    p.textContent = texto;
    mensajes.append(p);
    mensajes.scrollTop = mensajes.scrollHeight;
  }

  // lista: [etiqueta, acción]. Lo que se toca queda escrito en la conversación.
  function ofrecer(lista) {
    opciones.replaceChildren(...lista.map(([etiqueta, accion]) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = etiqueta;
      b.addEventListener("click", () => {
        decir(etiqueta, "yo");
        accion();
        mensajes.scrollTop = mensajes.scrollHeight;
        opciones.querySelector("button")?.focus();
      });
      return b;
    }));
  }

  const volver = ["Menú principal", () => inicio("¿Algo más?")];
  const responder = (texto, extra = []) => () => { decir(texto); ofrecer([...extra, volver]); };

  function inicio(saludo) {
    decir(saludo);
    ofrecer([
      ["Hacer un pedido", pedir],
      ["Ayúdame a escoger", escoger],
      ["Paquetes para eventos", eventos],
      ["Envíos y pago", responder(`Puedes recoger sin costo o pedir envío a domicilio por ${dinero(M.envio)}. Aceptamos transferencia, Mercado Pago o efectivo al recibir. Confirmamos por WhatsApp.`)],
      ["¿Cómo se hacen?", responder("Son jabones en frío: se mezclan, se cortan a mano y se curan seis semanas antes de salir del taller.")],
      ["Hablar con alguien", responder("En la versión final este botón abre WhatsApp. En este demo todavía no hay número.")]
    ]);
  }

  function pedir() {
    decir("¿Qué te agrego?");
    const lista = [...M.jabones, M.estuche].map((p) => [`${p.nombre} · ${dinero(p.precio)}`, () => cuantos(p)]);
    ofrecer([...lista, volver]);
  }

  function cuantos(p) {
    decir("¿Cuántos?");
    ofrecer([1, 2, 3, 4].map((n) => [String(n), () => agregar(p, n)]));
  }

  function agregar(p, n) {
    cambiar(p.id, n);
    const t = totales();
    decir(`Listo: ${n} × ${p.nombre}. Llevas ${t.piezas} en tu pedido, ${dinero(t.subtotal)} sin envío.`);
    ofrecer([["Terminar mi pedido", () => { cerrar(); abrir(); }], ["Agregar otro", pedir], volver]);
  }

  function escoger() {
    decir("¿Qué aroma te gusta más?");
    const lista = M.jabones.map((j) => [j.familia, () => {
      decir(`${j.nombre}. ${j.texto} Notas: ${j.notas.join(", ").toLowerCase()}.`);
      ofrecer([[`Lo quiero · ${dinero(j.precio)}`, () => cuantos(j)], ["Ver otro aroma", escoger], volver]);
    }]);
    ofrecer([...lista, volver]);
  }

  function eventos() {
    decir("¿Qué van a celebrar?");
    ofrecer([...["Boda", "Baby shower", "Despedida", "Evento de empresa", "Otro"].map((e) => [e, () => piezas(e)]), volver]);
  }

  function piezas(evento) {
    decir("¿Cuántas piezas, más o menos?");
    ofrecer([...["10 a 25", "26 a 50", "51 a 100", "Más de 100"].map((n) => [n, () => {
      decir(`Anotado: ${evento.toLowerCase()}, ${n.toLowerCase()} piezas. En la versión final esto llega al taller y te respondemos por WhatsApp. En este demo no se envía.`);
      ofrecer([volver]);
    }]), volver]);
  }

  function cerrar() {
    panel.hidden = true;
    boton.hidden = false;
    boton.setAttribute("aria-expanded", "false");
  }

  function mostrar() {
    panel.hidden = false;
    boton.hidden = true;
    boton.setAttribute("aria-expanded", "true");
  }

  // El botón de la sección de eventos abre la conversación directo en ese tema.
  document.querySelector("[data-eventos]")?.addEventListener("click", () => {
    mostrar();
    eventos();
    opciones.querySelector("button")?.focus();
  });

  boton.addEventListener("click", () => {
    mostrar();
    if (!mensajes.children.length) inicio("Hola. ¿Qué quieres hacer?");
    opciones.querySelector("button")?.focus();
  });
  panel.querySelector(".cabecera button").addEventListener("click", () => { cerrar(); boton.focus(); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !panel.hidden) { cerrar(); boton.focus(); } });
})();
