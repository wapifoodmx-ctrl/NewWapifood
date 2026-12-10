import assert from "node:assert/strict";
import test from "node:test";
import { missingChannelRows, planFloorPlan } from "../src/lib/channelTables.js";

test("un local sin mesas recibe caja y kiosko sin ocupar el salón", () => {
  const missing = missingChannelRows([]);
  assert.deepEqual(
    missing.map((row) => row.channel_type),
    ["caja", "kiosko"],
  );
  assert.deepEqual(
    missing.map((row) => row.number),
    [1, 2],
  );
});

test("las mesas de piso que ya existen no se convierten en caja", () => {
  const missing = missingChannelRows([
    { id: "a", number: 1, channel_type: "piso" },
    { id: "b", number: 2, channel_type: "tablet" },
  ]);
  assert.deepEqual(
    missing.map((row) => ({ channel_type: row.channel_type, number: row.number })),
    [
      { channel_type: "caja", number: 3 },
      { channel_type: "kiosko", number: 4 },
    ],
  );
});

test("brasa crea 5 mesas y deja caja y kiosko después", () => {
  const plan = planFloorPlan([], 5);
  assert.deepEqual(
    plan.inserts.map((row) => [row.number, row.channel_type]),
    [[1, "piso"], [2, "piso"], [3, "piso"], [4, "piso"], [5, "piso"], [6, "caja"], [7, "kiosko"]],
  );
});

test("fogón arma del 1 al 25 y deja fuera la mesa 50", () => {
  const plan = planFloorPlan([
    { id: "caja", number: 1, channel_type: "caja", active: true },
    { id: "k", number: 2, channel_type: "kiosko", active: true },
    { id: "extra", number: 50, channel_type: "piso", active: true },
  ], 25);
  assert.deepEqual(plan.updates, [
    { id: "extra", active: false },
    { id: "caja", number: 26 },
    { id: "k", number: 27 },
  ]);
  assert.deepEqual(plan.inserts.map((row) => row.number), Array.from({ length: 25 }, (_, index) => index + 1));
  assert.ok(plan.inserts.every((row) => row.channel_type === "piso"));
});

test("si caja y kiosko ya están, no se crea nada", () => {
  assert.deepEqual(
    missingChannelRows([
      { number: 1, channel_type: "caja" },
      { number: 8, channel_type: "kiosko" },
      { number: 3, channel_type: "piso" },
    ]),
    [],
  );
});
