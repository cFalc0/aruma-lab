// Todo lo específico de la marca vive aquí. Datos PROVISIONALES de demo.
window.MARCA = {
  nombre: "ARUMA LAB",
  logo: "img/logo-completo.svg", // logo completo para el pie; vacío = solo el nombre
  envio: 99, // MXN
  supabaseUrl: "https://zqaeebamsedropnsoscd.supabase.co", supabaseAnonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpxYWVlYmFtc2Vkcm9wbnNvc2NkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTg2NzY1ODUsImV4cCI6MjExNDI1MjU4NX0.r6PxGyxIrK7HAvmi8IEb_uco1dvL6z54mtF_zQdxF9k", // llave anon, pública por diseño; vacíos = el pedido solo se simula
  jabones: [
    { id: "obsidiana", nombre: "Obsidiana", precio: 190, peso: "120 g",
      familia: "Mineral · fresco", texto: "Carbón activado, romero y lavanda. Para quitarse el día de encima.",
      notas: ["Romero", "Lavanda", "Carbón"], ingredientes: "Aceites de oliva, coco y ricino, carbón activado, aceites esenciales de romero y lavanda" },
    { id: "tabaco", nombre: "Tabaco", precio: 190, peso: "120 g",
      familia: "Cálido · especiado", texto: "Hoja de tabaco y miel. Denso, cálido, de noche.",
      notas: ["Clavo", "Hoja de tabaco", "Miel"], ingredientes: "Aceites de oliva y coco, karité, miel, fragancia de hoja de tabaco, clavo" },
    { id: "cedro", nombre: "Cedro", precio: 180, peso: "120 g",
      familia: "Amaderado · seco", texto: "Cedro y vetiver. Madera recién trabajada.",
      notas: ["Bergamota", "Cedro", "Vetiver"], ingredientes: "Aceites de oliva y coco, karité, aceites esenciales de bergamota, cedro y vetiver" },
    { id: "arcilla", nombre: "Arcilla", precio: 180, peso: "120 g",
      familia: "Terroso · limpio", texto: "Arcilla roja y naranja. Textura con carácter.",
      notas: ["Naranja", "Patchulí", "Arcilla roja"], ingredientes: "Aceites de oliva y coco, ricino, arcilla roja, aceites esenciales de naranja y patchulí" },
    { id: "jade", nombre: "Jade", precio: 180, peso: "120 g",
      familia: "Herbal · fresco", texto: "Menta. Fría al primer contacto, limpia al salir.",
      notas: ["Menta", "Hierbabuena", "Karité"], ingredientes: "Aceites de oliva y coco, karité, aceites esenciales de menta y hierbabuena" }
  ],
  estuche: { id: "estuche", nombre: "Estuche completo", precio: 800, texto: "Las cinco barras en una caja. Para regalar, o para no tener que escoger." }
};
