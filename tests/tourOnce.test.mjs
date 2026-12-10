import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { screenFlag, shouldAutoShowTour, TOURS, tourAdvanceLabel, tourBlockedLocally, tourForPath, tourSeenStorageKey, tourStepHint, withTourSeen } from "../src/lib/tours.js";

test("la bandera es de esa pantalla", () => {
  assert.equal(screenFlag("/pos"), "pantalla:/pos");
  assert.equal(screenFlag(""), "");
});

test("la guía sola sale solo si esa pantalla y ese recorrido están nuevos", () => {
  assert.equal(shouldAutoShowTour(false, false), true);
  assert.equal(shouldAutoShowTour(true, false), false);
  assert.equal(shouldAutoShowTour(false, true), false);
});

test("en este aparato una pantalla vista no vuelve a abrir la guía", () => {
  assert.equal(tourSeenStorageKey("user-1"), "wapifood-tours:user-1");
  assert.equal(tourBlockedLocally(null, ["pantalla:/pos", "venta"]), false);
  const saved = withTourSeen(null, ["pantalla:/pos", "venta"]);
  assert.equal(tourBlockedLocally(saved, ["pantalla:/pos"]), true);
  assert.equal(tourBlockedLocally(saved, ["venta"]), true);
  assert.equal(tourBlockedLocally(saved, ["pantalla:/cocina", "cocina"]), false);
  const again = withTourSeen(saved, ["pantalla:/cocina"]);
  assert.equal(tourBlockedLocally(again, ["venta"]), true);
  assert.equal(tourBlockedLocally(again, ["pantalla:/cocina"]), true);
});

test("el último paso dice Listo y los demás Siguiente", () => {
  assert.equal(tourAdvanceLabel(false), "Siguiente");
  assert.equal(tourAdvanceLabel(true), "Listo");
  assert.equal(tourStepHint("Cobra.", { last: false }), "Cobra. Toca Siguiente.");
  assert.equal(tourStepHint("Cobra.", { last: true }), "Cobra. Toca Listo.");
  assert.equal(
    tourStepHint("Cobra.", { interactive: true, last: true }),
    "Cobra. Toca lo iluminado para seguir, o Listo.",
  );
});

test("cada pantalla tiene un solo recorrido automático", () => {
  assert.equal(tourForPath("/pos", "piso"), "venta");
  assert.equal(tourForPath("/cocina", "cocina"), "cocina");
  assert.equal(tourForPath("/dashboard", "owner"), "bienvenida");
  assert.equal(tourForPath("/mesas", "owner"), "mesa-qr");
  assert.equal(tourForPath("/carta", "owner"), "productos");
  assert.equal(tourForPath("/carta", "admin"), "productos");
  assert.equal(tourForPath("/carta", "piso"), null);
  assert.equal(tourForPath("/carta", "cocina"), null);
  assert.equal(tourForPath("/config", "owner"), "perfil");
  assert.equal(tourForPath("/config", "admin"), "perfil");
  assert.equal(tourForPath("/config", "piso"), null);
  assert.equal(tourForPath("/empezar", "owner"), "negocio");
  assert.equal(tourForPath("/equipo", "owner"), "equipo");
  assert.equal(tourForPath("/equipo", "admin"), "equipo");
  assert.equal(tourForPath("/equipo", "piso"), null);
  assert.equal(tourForPath("/equipo", "cocina"), null);
  assert.equal(tourForPath("/insumos", "owner"), "inventario");
  assert.equal(tourForPath("/insumos", "admin"), "inventario");
  assert.equal(tourForPath("/insumos", "piso"), null);
  assert.equal(tourForPath("/insumos", "cocina"), null);
  assert.equal(tourForPath("/recetas", "owner"), "recetas");
  assert.equal(tourForPath("/recetas", "admin"), "recetas");
  assert.equal(tourForPath("/recetas", "piso"), null);
  assert.equal(tourForPath("/recetas", "cocina"), null);
  assert.equal(tourForPath("/compras", "owner"), "compras");
  assert.equal(tourForPath("/compras", "admin"), "compras");
  assert.equal(tourForPath("/compras", "piso"), null);
  assert.equal(tourForPath("/compras", "cocina"), null);
  assert.equal(tourForPath("/meseros", "owner"), "meseros");
  assert.equal(tourForPath("/meseros", "admin"), "meseros");
  assert.equal(tourForPath("/meseros", "piso"), null);
  assert.equal(tourForPath("/meseros", "cocina"), null);
  assert.equal(tourForPath("/menu", "owner"), null);
  assert.equal(tourForPath("/menu", "admin"), null);
  assert.equal(tourForPath("/menu", "piso"), null);
  assert.equal(tourForPath("/menu", "cocina"), null);
  assert.equal(tourForPath("/kiosko", "owner"), null);
  assert.equal(tourForPath("/pantallas", "owner"), null);
  assert.equal(tourForPath("/propinas", "owner"), "propinas");
  assert.equal(tourForPath("/propinas", "admin"), "propinas");
  assert.equal(tourForPath("/propinas", "piso"), "propinas");
  assert.equal(tourForPath("/propinas", "cocina"), null);
  assert.equal(tourForPath("/checador", "owner"), "checador");
  assert.equal(tourForPath("/checador", "admin"), "checador");
  assert.equal(tourForPath("/checador", "piso"), "checador");
  assert.equal(tourForPath("/checador", "cocina"), null);
});

test("la guía del perfil señala los datos del local", () => {
  const source = readFileSync(new URL("../src/components/ConfigPanel.jsx", import.meta.url), "utf8");
  assert.deepEqual(TOURS.perfil.paths, ["/config"]);
  assert.deepEqual(TOURS.negocio.paths, ["/empezar"]);
  assert.equal(TOURS.perfil.steps.length, 4);
  for (const step of TOURS.perfil.steps) {
    assert.match(source, new RegExp(`(?:data-tour|tour)="${step.tour}"`));
  }
});

test("la guía de equipo señala la invitación", () => {
  const source = readFileSync(new URL("../src/components/EquipoPanel.jsx", import.meta.url), "utf8");
  assert.deepEqual(TOURS.equipo.paths, ["/equipo"]);
  assert.equal(TOURS.equipo.steps.length, 4);
  for (const step of TOURS.equipo.steps) {
    assert.match(source, new RegExp(`data-tour="${step.tour}"`));
  }
  assert.doesNotMatch(source, /data-tour="equipo-acceso"/);
});

test("la guía de inventario señala el alta de insumo", () => {
  const source = readFileSync(new URL("../src/components/InsumosManager.jsx", import.meta.url), "utf8");
  assert.deepEqual(TOURS.inventario.paths, ["/insumos"]);
  assert.equal(TOURS.inventario.steps.length, 4);
  for (const step of TOURS.inventario.steps) {
    assert.match(source, new RegExp(`data-tour="${step.tour}"`));
  }
});

test("la guía de recetas señala el alta de una línea", () => {
  const source = readFileSync(new URL("../src/components/RecetasManager.jsx", import.meta.url), "utf8");
  assert.deepEqual(TOURS.recetas.paths, ["/recetas"]);
  assert.equal(TOURS.recetas.steps.length, 4);
  for (const step of TOURS.recetas.steps) {
    assert.match(source, new RegExp(`data-tour="${step.tour}"`));
  }
});

test("la guía de compras señala el alta que sube el stock", () => {
  const source = readFileSync(new URL("../src/components/ComprasPanel.jsx", import.meta.url), "utf8");
  assert.deepEqual(TOURS.compras.paths, ["/compras"]);
  assert.equal(TOURS.compras.steps.length, 4);
  for (const step of TOURS.compras.steps) {
    assert.match(source, new RegExp(`data-tour=(?:"${step.tour}"|\\{index === 0 \\? "${step.tour}")`));
  }
});

test("la guía de meseros señala el alta y las mesas", () => {
  const source = readFileSync(new URL("../src/components/WaitersPanel.jsx", import.meta.url), "utf8");
  assert.deepEqual(TOURS.meseros.paths, ["/meseros"]);
  assert.equal(TOURS.meseros.steps.length, 4);
  for (const step of TOURS.meseros.steps) {
    assert.match(source, new RegExp(`data-tour="${step.tour}"`));
  }
});

test("kiosko, menú y pantallas no abren la guía del sistema", () => {
  assert.equal(TOURS.menuQr, undefined);
  assert.equal(tourForPath("/menu", "piso"), null);
  assert.equal(tourForPath("/kiosko", "admin"), null);
  assert.equal(tourForPath("/pantallas", "cocina"), null);
});

test("la guía de propinas señala el día y el cierre", () => {
  const source = readFileSync(new URL("../src/components/PropinasPanel.jsx", import.meta.url), "utf8");
  assert.deepEqual(TOURS.propinas.paths, ["/propinas"]);
  assert.equal(TOURS.propinas.steps.length, 4);
  for (const step of TOURS.propinas.steps) {
    assert.match(source, new RegExp(`data-tour="${step.tour}"`));
  }
});

test("la guía del checador señala entrada y el día", () => {
  const source = readFileSync(new URL("../src/components/ChecadorPanel.jsx", import.meta.url), "utf8");
  assert.deepEqual(TOURS.checador.paths, ["/checador"]);
  assert.equal(TOURS.checador.steps.length, 3);
  for (const step of TOURS.checador.steps) {
    assert.match(source, new RegExp(`data-tour="${step.tour}"`));
  }
});

test("la guía de productos señala la carta", () => {
  const source = readFileSync(new URL("../src/components/CartaManager.jsx", import.meta.url), "utf8");
  assert.equal(TOURS.productos.paths[0], "/carta");
  assert.equal(TOURS.productos.steps.length, 4);
  for (const step of TOURS.productos.steps) {
    assert.match(source, new RegExp(`data-tour="${step.tour}"`));
  }
});
