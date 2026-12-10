import assert from "node:assert/strict";
import test from "node:test";
import { MODULES, modulesInGroup, navModel } from "../src/lib/modules.js";

test("el dueño ve cada pantalla una sola vez", () => {
  const model = navModel("owner");
  const ids = model.sections.flatMap((section) => section.items.map((item) => item.id));
  const panel = MODULES.filter((item) => item.surface !== "device").map((item) => item.id);
  assert.deepEqual(ids.slice().sort(), panel.sort());
  for (const id of ["kiosko", "menu-cliente", "pantallas"]) {
    assert.equal(ids.includes(id), false);
  }
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(model.pins.length, 0);
  assert.equal(model.more.length, 0);
  assert.ok(ids.includes("reportes"));
  assert.ok(ids.includes("clientes"));
});

test("el teléfono usa los mismos cuatro grupos", () => {
  const model = navModel("owner");
  assert.deepEqual(model.sections.map((section) => section.id), ["vender", "piso", "carta", "cuenta"]);
  for (const section of model.sections) {
    assert.deepEqual(
      modulesInGroup("owner", section.id).map((item) => item.id),
      section.items.map((item) => item.id),
    );
  }
});
