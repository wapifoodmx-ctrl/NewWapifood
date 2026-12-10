/** Accesos de aparato: kiosko, menú de mesa y pantalla. No entran al menú del sistema. */

export const DEVICE_COOKIE = "wf_device";

const PATHS = {
  kiosko: "/kiosko",
  menu: "/menu",
  pantallas: "/pantallas",
};

export function devicePath(value) {
  return PATHS[value] || "";
}

export function writeDeviceCookie(mode) {
  if (!devicePath(mode) || typeof document === "undefined") return;
  document.cookie = `${DEVICE_COOKIE}=${mode}; Path=/; Max-Age=31536000; SameSite=Lax`;
}

export function clearDeviceCookie() {
  if (typeof document === "undefined") return;
  document.cookie = `${DEVICE_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax`;
}

export function mesaStorageKey(restaurantId) {
  return `wf-mesa:${restaurantId || ""}`;
}

/** Mesas donde se sienta el cliente. Caja y kiosko no son mesa de salón. */
export function floorTables(tables) {
  return (tables || [])
    .filter((table) => table && table.channel_type !== "kiosko" && table.channel_type !== "caja")
    .slice()
    .sort((a, b) => Number(a.number) - Number(b.number));
}

/** Solo las mesas 1..tope del paquete. Un número más alto no se puede elegir. */
export function choosableTables(tables, limit) {
  const cap = Number(limit);
  if (!Number.isInteger(cap) || cap < 1) return [];
  return floorTables(tables).filter((table) => table.active !== false && Number(table.number) >= 1 && Number(table.number) <= cap);
}

export function rememberedTable(tables, savedId) {
  if (!savedId) return null;
  return floorTables(tables).find((table) => table.id === savedId && table.state !== "no_disponible") || null;
}

/** Productos del loop. Si hay listas, respetan su orden. Si no, sale toda la carta activa. */
export function screenProducts({ products, categories, lists }) {
  const nameById = new Map((categories || []).map((category) => [category.id, category.name]));
  const catalog = new Map((products || []).filter((product) => product.active !== false).map((product) => [product.id, product]));
  const orderedIds = [];
  const listNames = [];
  for (const list of lists || []) {
    if (list?.name) listNames.push(list.name);
    const items = [...(list?.product_list_items || [])].sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
    for (const item of items) {
      if (catalog.has(item.product_id) && !orderedIds.includes(item.product_id)) orderedIds.push(item.product_id);
    }
  }
  const chosen = (orderedIds.length ? orderedIds.map((id) => catalog.get(id)) : [...catalog.values()]).filter(Boolean);
  return {
    listName: orderedIds.length && listNames.length === 1 ? listNames[0] : "Carta",
    products: chosen.map((product) => ({
      id: product.id,
      name: product.name,
      description: product.description,
      price: product.price,
      image_url: product.image_url,
      active: product.active,
      category: nameById.get(product.category_id) || "",
    })),
  };
}
