// Todo lo específico de la marca vive aquí. Datos PROVISIONALES de demo.
window.MARCA = {
  nombre: "ARUMA LAB",
  logo: "img/logo-completo.svg", // logo completo para el pie; vacío = solo el nombre
  envio: 99, // MXN
  supabaseUrl: "", supabaseAnonKey: "", // vacíos = el pedido solo se simula
  jabones: [
    { id: "obsidiana", nombre: "Obsidiana", precio: 190, peso: "120 g",
      familia: "Mineral · fresco", texto: "Carbón activado y eucalipto. Para quitarse el día de encima.",
      notas: ["Eucalipto", "Menta", "Carbón"], ingredientes: "Aceites de oliva, coco y ricino, carbón activado, aceites esenciales de eucalipto y menta" },
    { id: "tabaco", nombre: "Tabaco", precio: 190, peso: "120 g",
      familia: "Cálido · especiado", texto: "Hoja de tabaco y miel. Denso, cálido, de noche.",
      notas: ["Clavo", "Hoja de tabaco", "Miel"], ingredientes: "Aceites de oliva y coco, karité, miel, fragancia de hoja de tabaco, clavo" },
    { id: "cedro", nombre: "Cedro", precio: 180, peso: "120 g",
      familia: "Amaderado · seco", texto: "Cedro y vetiver. Madera recién trabajada.",
      notas: ["Bergamota", "Cedro", "Vetiver"], ingredientes: "Aceites de oliva y coco, karité, aceites esenciales de bergamota, cedro y vetiver" },
    { id: "arcilla", nombre: "Arcilla", precio: 180, peso: "120 g",
      familia: "Terroso · limpio", texto: "Arcilla roja y romero. Textura con carácter.",
      notas: ["Romero", "Lavandín", "Arcilla roja"], ingredientes: "Aceites de oliva y coco, ricino, arcilla roja, aceites esenciales de romero y lavandín" }
  ],
  estuche: { id: "estuche", nombre: "Estuche completo", precio: 650, texto: "Las cuatro barras en una caja. Para regalar, o para no tener que escoger." }
};
