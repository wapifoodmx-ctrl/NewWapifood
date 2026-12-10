/** Cada pantalla entra en un solo grupo. El teléfono y el escritorio usan el mismo. */
export const MODULES = [
  { id: "dashboard", title: "Inicio", href: "/dashboard", group: "ops", icon: "home", hint: "Cómo va el día", alias: "dashboard ventas" },
  { id: "pos", title: "Punto de venta", short: "Venta", href: "/pos", group: "ops", icon: "register", hint: "Cobrar en mostrador", alias: "caja pos cobrar vender" },
  { id: "tickets", title: "Tickets", href: "/tickets", group: "ops", icon: "receipt", hint: "Cuentas e impresión", alias: "cuentas ticket" },
  { id: "turno", title: "Turno de caja", href: "/turno", group: "ops", icon: "cash", hint: "Fondo, corte y diferencia" },
  { id: "propinas", title: "Propinas", href: "/propinas", group: "ops", icon: "cash", hint: "Reparto del día" },
  { id: "kitchen", title: "Cocina", href: "/cocina", group: "ops", icon: "flame", hint: "Comandas en vivo" },
  { id: "mesas", title: "Mesas", href: "/mesas", group: "setup", icon: "table", hint: "Mapa del salón" },
  { id: "meseros", title: "Meseros", href: "/meseros", group: "setup", icon: "users", hint: "Códigos y mesas" },
  { id: "kiosko", title: "Kiosko", href: "/kiosko", group: "ops", icon: "tablet", hint: "Pedido en el local", surface: "device" },
  { id: "menu-cliente", title: "Menú para clientes", href: "/menu", group: "ops", icon: "qr", hint: "Pedido en la mesa", surface: "device" },
  { id: "pantallas", title: "Pantallas", href: "/pantallas", group: "ops", icon: "screen", hint: "Productos en bucle", surface: "device" },
  { id: "checador", title: "Checador", href: "/checador", group: "ops", icon: "clock", hint: "Entrada y salida" },
  { id: "carta", title: "Productos", href: "/carta", group: "setup", icon: "dish", hint: "La carta: precios y fotos", alias: "platillos carta menu" },
  { id: "insumos", title: "Inventario", href: "/insumos", group: "setup", icon: "box", hint: "Insumos y piezas", alias: "insumos bodega" },
  { id: "compras", title: "Compras", href: "/compras", group: "setup", icon: "cart", hint: "Proveedores y costo" },
  { id: "recetas", title: "Recetas", href: "/recetas", group: "setup", icon: "book", hint: "Qué lleva cada platillo" },
  { id: "listas", title: "Listas", href: "/listas", group: "setup", icon: "list", hint: "Grupos de productos" },
  { id: "importar", title: "Importar", href: "/importar", group: "setup", icon: "upload", hint: "Subir un archivo" },
  { id: "reportes", title: "Reportes", href: "/reportes", group: "ops", icon: "chart", hint: "Ventas del periodo" },
  { id: "empezar", title: "Primeros pasos", href: "/empezar", group: "setup", icon: "steps", hint: "Hasta la primera venta" },
  { id: "config", title: "Mi perfil", href: "/config", group: "setup", icon: "store", hint: "Datos del local, logo y horario", alias: "restaurante config perfil" },
  { id: "equipo", title: "Equipo", href: "/equipo", group: "setup", icon: "team", hint: "Quién puede entrar" },
  { id: "clientes", title: "Clientes", href: "/clientes", group: "setup", icon: "users", hint: "Teléfono y domicilio" },
  { id: "pagos", title: "Opciones de pago", href: "/pagos", group: "setup", icon: "card", hint: "Plan y Mercado Pago", alias: "plan pagos suscripcion" },
  { id: "masa", title: "Masa", href: "/masa", group: "ops", icon: "bread", hint: "Producción de masa" },
];

export const NAV_GROUPS = [
  { id: "vender", label: "Vender", icon: "register" },
  { id: "piso", label: "Cocina", icon: "flame" },
  { id: "carta", label: "Carta", icon: "dish" },
  { id: "cuenta", label: "Negocio", icon: "store" },
];

/** Escritorio y teléfono leen esta misma lista. Cada id aparece una vez. */
export const NAV_SECTIONS = [
  { id: "vender", label: "Vender", icon: "register", items: ["pos", "tickets", "turno", "propinas"] },
  { id: "piso", label: "Cocina y piso", icon: "flame", items: ["kitchen", "mesas", "meseros", "checador"] },
  { id: "carta", label: "Carta e inventario", icon: "dish", items: ["carta", "insumos", "compras", "recetas", "listas", "importar"] },
  { id: "cuenta", label: "Tu negocio", icon: "store", items: ["dashboard", "reportes", "empezar", "config", "equipo", "clientes", "pagos", "masa"] },
];

const PINS = {
  owner: [],
  admin: [],
  piso: [],
  cocina: [],
};

/** Lo que el rol ve en las secciones. El resto sigue en Más y en la búsqueda. */
const ROLE_MAIN = {
  owner: null,
  admin: null,
  piso: ["dashboard", "pos", "kitchen", "tickets", "mesas", "meseros"],
  cocina: ["dashboard", "kitchen", "tickets"],
};

const MORE = {};

function moduleById(id) {
  const item = MODULES.find((entry) => entry.id === id);
  return item && item.surface !== "device" ? item : undefined;
}

function roleKey(role) {
  return PINS[role] ? role : "owner";
}

export function navModel(role) {
  const key = roleKey(role);
  const pins = PINS[key].map(moduleById).filter(Boolean);
  const pinIds = new Set(pins.map((item) => item.id));
  const mainIds = ROLE_MAIN[key] ? new Set(ROLE_MAIN[key]) : null;
  const explicitMore = MORE[key];
  const moreIds = new Set(
    explicitMore ||
      MODULES.map((item) => item.id).filter((id) => mainIds && !mainIds.has(id) && !pinIds.has(id)),
  );
  const sections = NAV_SECTIONS.map((section) => ({
    id: section.id,
    label: section.label,
    icon: section.icon,
    items: section.items
      .map(moduleById)
      .filter((item) => item && !pinIds.has(item.id) && !moreIds.has(item.id) && (!mainIds || mainIds.has(item.id))),
  })).filter((section) => section.items.length);
  const more = MODULES.filter((item) => item.surface !== "device" && moreIds.has(item.id));
  return { pins, sections, more };
}

export function sectionForPath(role, pathname) {
  const model = navModel(role);
  const groups = [
    ...model.sections,
    ...(model.more.length ? [{ id: "mas", items: model.more }] : []),
  ];
  return groups.find((section) =>
    section.items.some((item) => pathname === item.href || (item.href !== "/" && pathname.startsWith(`${item.href}/`))),
  )?.id;
}

const TILES = {
  owner: ["pos", "kitchen", "mesas", "tickets", "carta", "empezar"],
  admin: ["pos", "kitchen", "mesas", "tickets", "carta", "equipo"],
  piso: ["pos", "mesas", "kitchen", "tickets"],
  cocina: ["kitchen", "tickets", "dashboard"],
};

export function modulesForMode() {
  return MODULES;
}

export function tilesForRole(role) {
  const ids = TILES[role] || TILES.owner;
  return ids.map((id) => MODULES.find((m) => m.id === id)).filter(Boolean);
}

export function primaryModules(role) {
  const ids =
    role === "cocina"
      ? ["kitchen", "tickets", "dashboard"]
      : role === "piso"
        ? ["pos", "mesas", "kitchen", "tickets"]
        : ["pos", "kitchen", "mesas", "dashboard"];
  return ids.map((id) => MODULES.find((m) => m.id === id)).filter(Boolean);
}

/** Teléfono: las mismas pantallas que el grupo del escritorio. */
export function modulesInGroup(role, navId) {
  return navModel(role).sections.find((section) => section.id === navId)?.items || [];
}

/** Después de entrar, cada rol cae en su pantalla de trabajo. */
export function homePath(role) {
  if (role === "cocina") return "/cocina";
  if (role === "piso") return "/pos";
  return "/dashboard";
}

export function roleLabel(role) {
  return (
    {
      owner: "Dueño",
      admin: "Administración",
      piso: "Punto de venta y piso",
      cocina: "Cocina",
    }[role] || ""
  );
}
