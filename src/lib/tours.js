/** Guías cortas. Cada paso apunta a data-tour, no a una clase que pueda cambiar. */

export const TOURS = {
  bienvenida: {
    title: "Bienvenida",
    roles: ["owner", "admin", "piso", "cocina"],
    paths: ["/dashboard", "/pos", "/cocina"],
    steps: [
      { tour: "menu", title: "Este es el menú", text: "Aquí están las pantallas de tu trabajo." },
      { tour: "local", title: "Tu local", text: "Arriba ves el nombre del restaurante y tu puesto." },
      { tour: "buscar", title: "Buscar", text: "Toca la lupa. En la computadora también sirve Control + K." },
      { tour: "ayuda", title: "Ayuda", text: "Si te atoras, toca Ayuda. Alguien te explica con palabras simples." },
    ],
  },
  venta: {
    title: "Primera venta",
    roles: ["owner", "admin", "piso"],
    paths: ["/pos"],
    steps: [
      { tour: "pos-mesas", title: "El mostrador ya está abierto", text: "Punto de venta es el mostrador. Toca una mesa solo si el pedido es de salón.", interactive: true },
      { tour: "pos-platillos", title: "Agrega un producto", text: "Un toque en el producto lo pone en la cuenta.", interactive: true },
      { tour: "pos-cocina", title: "A cocina", text: "Cuando esté listo el pedido, tócalo para enviarlo.", interactive: true },
      { tour: "pos-cobrar", title: "Cobrar", text: "Toca Cobrar. Elige efectivo, tarjeta u otro tipo de pago.", interactive: true },
    ],
  },
  cocina: {
    title: "Cocina",
    roles: ["owner", "admin", "piso", "cocina"],
    paths: ["/cocina"],
    steps: [
      { tour: "cocina-listas", title: "Las listas", text: "Por preparar, domicilio o ya listos. Toca una para ver solo eso." },
      { tour: "cocina-comandas", title: "La comanda", text: "Aquí ves la mesa y los platillos, en grande." },
      { tour: "cocina-listo", title: "Marcar listo", text: "Cuando el platillo salga, toca Listo." },
    ],
  },
  turno: {
    title: "Turno y corte",
    roles: ["owner", "admin", "piso"],
    paths: ["/turno"],
    steps: [
      { tour: "turno-abrir", title: "Abrir la caja", text: "Escribe el dinero con el que empiezas. Luego toca Abrir caja." },
      { tour: "turno-parcial", title: "Corte parcial", text: "Cuenta el cajón sin cerrar. Sirve a media tarde." },
      { tour: "turno-dia", title: "Corte del día", text: "Este sí cierra la caja. Revisa la diferencia antes de confirmar." },
    ],
  },
  "que-paso": {
    title: "¿Qué pasó?",
    roles: ["owner", "admin", "piso"],
    paths: ["/pos", "/tickets"],
    steps: [
      { tour: "que-paso", title: "Si algo salió mal", text: "Toca ¿Qué pasó? No hace falta adivinar botones.", interactive: true },
      { tour: "que-paso-opciones", title: "Elige qué pasó", text: "Puedes cancelar la cuenta, quitar platillos o devolver dinero. Si hay dinero: nada, una parte o todo. En efectivo sale del cajón.", wait: true },
    ],
  },
  "mesa-qr": {
    title: "Abrir mesa y QR",
    roles: ["owner", "admin", "piso"],
    paths: ["/mesas"],
    steps: [
      { tour: "qr-abrir", title: "Abre la mesa", text: "El QR impreso no pide solo. Caja abre la sesión. El pedido del celular llega como «Por aceptar». Al cobrar, el token se apaga." },
      { tour: "qr-imprimir", title: "Imprime el QR", text: "Una hoja por mesa: nombre, número y «Escanea para pedir». El impreso no cambia y no lleva el token." },
    ],
  },
  productos: {
    title: "Productos",
    roles: ["owner", "admin"],
    paths: ["/carta"],
    steps: [
      { tour: "carta-pestanas", title: "El grupo y el producto", text: "En Categorías crea una, por ejemplo Tacos. En Productos das de alta lo que cobras." },
      { tour: "carta-nombre", title: "El nombre", text: "Escríbelo como lo verá la caja. Ejemplo: Taco de pastor." },
      { tour: "carta-precio", title: "El precio", text: "Ese número es lo que se cobra. La foto puede esperar." },
      { tour: "carta-crear", title: "Crear", text: "Toca Crear. El producto entra al punto de venta y al menú." },
    ],
  },
  perfil: {
    title: "Datos del local",
    roles: ["owner", "admin"],
    paths: ["/config"],
    steps: [
      { tour: "perfil-telefono", title: "El teléfono", text: "Diez dígitos. Sale en el menú para que te encuentren." },
      { tour: "perfil-direccion", title: "La dirección", text: "La calle del local. El horario va abajo, por ejemplo Lun–Dom 9:00–22:00." },
      { tour: "perfil-logo", title: "El logo", text: "Opcional. Se guarda al subirlo y sale en el menú." },
      { tour: "perfil-guardar", title: "Guardar", text: "Toca Guardar cambios. Con teléfono o dirección, Primeros pasos da este paso por hecho." },
    ],
  },
  equipo: {
    title: "Equipo",
    roles: ["owner", "admin"],
    paths: ["/equipo"],
    steps: [
      { tour: "equipo-lista", title: "Quién ya entra", text: "Aquí ves el correo y el puesto. Los meseros de piso no van en esta lista: entran con su código." },
      { tour: "equipo-correo", title: "El correo", text: "Escribe el correo de quien va a cobrar, cocinar o administrar." },
      { tour: "equipo-rol", title: "El rol", text: "Caja y piso cobra. Cocina ve las comandas. Administración arma el local." },
      { tour: "equipo-invitar", title: "Invitar", text: "Toca Guardar invitación. La persona queda en Pendientes hasta que entre." },
    ],
  },
  inventario: {
    title: "Inventario",
    roles: ["owner", "admin"],
    paths: ["/insumos"],
    steps: [
      { tour: "insumo-nombre", title: "El nombre", text: "Un insumo es lo que consumes al preparar. Ejemplo: tortilla." },
      { tour: "insumo-unidad", title: "La unidad", text: "Kilos, litros, piezas o gramos. Así se cuenta en la bodega." },
      { tour: "insumo-stock", title: "Cuánto hay", text: "Escribe el stock de ahora. El mínimo, al lado, avisa cuando ya queda poco." },
      { tour: "insumo-crear", title: "Crear", text: "Toca Crear. Queda en la bodega. La receta del platillo lo usa al vender." },
    ],
  },
  recetas: {
    title: "Recetas",
    roles: ["owner", "admin"],
    paths: ["/recetas"],
    steps: [
      { tour: "receta-producto", title: "El platillo", text: "Elige el producto que vendes. Ejemplo: taco de pastor." },
      { tour: "receta-insumo", title: "El insumo", text: "Elige lo que lleva. Primero créalo en Inventario." },
      { tour: "receta-cantidad", title: "Por porción", text: "Cuánto usa una venta. Ejemplo: 30 g de tortilla." },
      { tour: "receta-guardar", title: "Guardar", text: "Toca Guardar línea. Al cobrar se descuenta. «Se puede quitar» y el adicional son aparte." },
    ],
  },
  compras: {
    title: "Compras",
    roles: ["owner", "admin"],
    paths: ["/compras"],
    steps: [
      { tour: "compra-proveedor", title: "El proveedor", text: "Escribe el nombre y toca Guardar proveedor. El teléfono puede esperar." },
      { tour: "compra-insumo", title: "El insumo", text: "Elige lo que compraste. Primero créalo en Inventario." },
      { tour: "compra-cantidad", title: "Cantidad y costo", text: "La cantidad entra a la bodega. El costo por unidad, al lado, actualiza el promedio." },
      { tour: "compra-guardar", title: "Guardar", text: "Toca Guardar compra y subir stock. «Otro insumo» y la nota son aparte. Abajo quedan las últimas compras." },
    ],
  },
  meseros: {
    title: "Meseros",
    roles: ["owner", "admin"],
    paths: ["/meseros"],
    steps: [
      { tour: "mesero-nombre", title: "El nombre", text: "El mesero de piso no entra por Equipo. Entra con este nombre y un código." },
      { tour: "mesero-codigo", title: "El código", text: "De 4 a 8 dígitos. Es lo que escribe en el menú de mesero." },
      { tour: "mesero-guardar", title: "Guardar", text: "Toca Guardar. Queda en la lista. Pausar, eliminar y sus tickets están ahí." },
      { tour: "mesero-mesas", title: "Las mesas", text: "Toca al mesero en la lista y luego sus mesas. Sin eso no ve el salón." },
    ],
  },
  propinas: {
    title: "Propinas",
    roles: ["owner", "admin", "piso"],
    paths: ["/propinas"],
    steps: [
      { tour: "propina-fechas", title: "El día", text: "Hoy ya está puesto. Cambia desde y hasta si el reparto es de otro día." },
      { tour: "propina-ver", title: "Ver propinas", text: "Toca Ver propinas. Abajo sale el total y lo de cada mesero." },
      { tour: "propina-modo", title: "Cómo se reparte", text: "Cada quien la suya es la forma normal. Partes iguales, porcentaje y por horas son el bote. Por horas usa el checador." },
      { tour: "propina-cerrar", title: "Cerrar", text: "Toca Cerrar reparto e imprimir. Se guarda el día y sale la hoja." },
    ],
  },
  checador: {
    title: "Checador",
    roles: ["owner", "admin", "piso"],
    paths: ["/checador"],
    steps: [
      { tour: "checador-quien", title: "Quién entra", text: "Son los meseros activos de Meseros. Si la lista está vacía, dalos de alta allá." },
      { tour: "checador-entrada", title: "Entrada y salida", text: "Toca Entrada cuando llega. El mismo botón dice Salida cuando ya está adentro. Si no hay meseros, no hay botón." },
      { tour: "checador-hoy", title: "Hoy", text: "Aquí queda la hora. El reparto por horas en Propinas lee este registro." },
    ],
  },
  negocio: {
    title: "Configura el local",
    roles: ["owner", "admin"],
    paths: ["/empezar"],
    steps: [
      { tour: "nav-carta", title: "Los productos", text: "Aquí pones lo que vendes y su precio." },
      { tour: "nav-mesas", title: "Las mesas", text: "Arma el salón antes de vender." },
      { tour: "nav-equipo", title: "El equipo", text: "Invita a quien cobra, cocina o administra." },
      { tour: "nav-insumos", title: "El inventario", text: "Anota lo que hay en bodega. Así no se acaba sin aviso." },
    ],
  },
};

/** Una fila por ruta. Sirve en el teléfono y en la computadora del mismo usuario. */
export function screenFlag(pathname) {
  return pathname ? `pantalla:${pathname}` : "";
}

/** La guía sola sale la primera vez que entran a esa pantalla. */
export function shouldAutoShowTour(screenSeen, tourSeen) {
  return !screenSeen && !tourSeen;
}

/** En este aparato, por persona. Así no se repite si la base tarda o falla. */
export function tourSeenStorageKey(userId) {
  return `wapifood-tours:${userId}`;
}

export function readSeenTours(raw) {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id) => typeof id === "string" && id);
  } catch {
    return [];
  }
}

export function tourBlockedLocally(raw, ids) {
  const seen = new Set(readSeenTours(raw));
  return ids.some((id) => id && seen.has(id));
}

export function withTourSeen(raw, ids) {
  const seen = new Set(readSeenTours(raw));
  for (const id of ids) {
    if (id) seen.add(id);
  }
  return JSON.stringify([...seen]);
}

/** En el último paso el botón dice Listo, así que el texto también. */
export function tourAdvanceLabel(last) {
  return last ? "Listo" : "Siguiente";
}

export function tourStepHint(text, { interactive = false, last = false } = {}) {
  const label = tourAdvanceLabel(last);
  if (interactive) return `${text} Toca lo iluminado para seguir, o ${label}.`;
  return `${text} Toca ${label}.`;
}

export function homeTour(pathname, role) {
  const key = role || "owner";
  const home = key === "cocina" ? "/cocina" : key === "piso" ? "/pos" : "/dashboard";
  return pathname === home && TOURS.bienvenida.roles.includes(key) ? "bienvenida" : null;
}

export function tourForPath(pathname, role) {
  const key = role || "owner";
  return Object.entries(TOURS).find(([id, tour]) => {
    if (id === "bienvenida" || !tour.roles.includes(key)) return false;
    return tour.paths.some((path) => pathname === path);
  })?.[0] || homeTour(pathname, key);
}

export function toursForRole(role) {
  const key = role || "owner";
  return Object.entries(TOURS)
    .filter(([, tour]) => tour.roles.includes(key))
    .map(([id, tour]) => ({ id, title: tour.title }));
}
