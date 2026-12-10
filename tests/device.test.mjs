import assert from "node:assert/strict";
import test from "node:test";
import { choosableTables, devicePath, floorTables, rememberedTable, screenProducts } from "../src/lib/device.js";

test("el acceso del aparato solo abre su propia vista", () => {
  assert.equal(devicePath("kiosko"), "/kiosko");
  assert.equal(devicePath("menu"), "/menu");
  assert.equal(devicePath("pantallas"), "/pantallas");
  assert.equal(devicePath("pos"), "");
  assert.equal(devicePath(""), "");
});

test("la mesa del cliente no es caja ni kiosko", () => {
  const tables = floorTables([
    { id: "caja", number: 1, channel_type: "caja", active: true },
    { id: "k", number: 99, channel_type: "kiosko", active: true },
    { id: "b", number: 4, channel_type: "piso", active: true },
    { id: "a", number: 2, channel_type: "piso", active: true },
    { id: "off", number: 3, channel_type: "piso", active: false },
  ]);
  assert.deepEqual(tables.map((table) => table.id), ["a", "off", "b"]);
});

test("el cliente solo elige del 1 al tope del plan", () => {
  const tables = choosableTables([
    { id: "1", number: 1, channel_type: "piso", active: true },
    { id: "25", number: 25, channel_type: "piso", active: true },
    { id: "50", number: 50, channel_type: "piso", active: true },
    { id: "off", number: 3, channel_type: "piso", active: false },
    { id: "caja", number: 26, channel_type: "caja", active: true },
  ], 25);
  assert.deepEqual(tables.map((table) => table.id), ["1", "25"]);
});

test("la mesa guardada se queda si sigue en el salón", () => {
  const tables = [
    { id: "a", number: 2, channel_type: "piso", active: true, state: "libre" },
    { id: "b", number: 4, channel_type: "piso", active: true, state: "no_disponible" },
  ];
  assert.equal(rememberedTable(tables, "a")?.number, 2);
  assert.equal(rememberedTable(tables, "b"), null);
  assert.equal(rememberedTable(tables, "missing"), null);
});

test("el loop usa el orden de la lista", () => {
  const screen = screenProducts({
    products: [
      { id: "p2", name: "Agua", price: 20, category_id: "c1", active: true },
      { id: "p1", name: "Taco", price: 30, category_id: "c1", active: true },
      { id: "p3", name: "Oculto", price: 10, category_id: "c1", active: false },
    ],
    categories: [{ id: "c1", name: "Tacos" }],
    lists: [{ name: "Entrada", product_list_items: [{ product_id: "p1", sort_order: 1 }, { product_id: "p2", sort_order: 0 }, { product_id: "p3", sort_order: 2 }] }],
  });
  assert.equal(screen.listName, "Entrada");
  assert.deepEqual(screen.products.map((product) => product.name), ["Agua", "Taco"]);
  assert.equal(screen.products[0].category, "Tacos");
});
