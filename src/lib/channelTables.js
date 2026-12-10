/** Caja, kiosko y las mesas 1..tope del paquete. */

function isSalon(row) {
  return row && row.channel_type !== "caja" && row.channel_type !== "kiosko";
}

export function missingChannelRows(tables) {
  const rows = tables || [];
  const numbers = new Set(rows.map((row) => Number(row.number)));
  const nextNumber = () => {
    let number = 1;
    while (numbers.has(number)) number += 1;
    numbers.add(number);
    return number;
  };
  const missing = [];
  if (!rows.some((row) => row.channel_type === "caja")) {
    missing.push({ channel_type: "caja", number: nextNumber(), seats: 1, state: "libre", active: true });
  }
  if (!rows.some((row) => row.channel_type === "kiosko")) {
    missing.push({ channel_type: "kiosko", number: nextNumber(), seats: 1, state: "libre", active: true });
  }
  return missing;
}

/** Deja el salón en 1..tope. Caja y kiosko quedan después de ese tope. */
export function planFloorPlan(tables, limit) {
  const cap = Number(limit);
  if (!Number.isInteger(cap) || cap < 1) {
    return { updates: [], inserts: missingChannelRows(tables) };
  }
  const rows = (tables || []).map((row) => ({ ...row, number: Number(row.number) }));
  const updates = [];
  const occupied = new Set(rows.map((row) => row.number));
  const release = (number) => occupied.delete(number);
  const claim = (number) => occupied.add(number);
  const freeFrom = (start) => {
    let number = start;
    while (occupied.has(number)) number += 1;
    claim(number);
    return number;
  };

  for (const row of rows) {
    if (isSalon(row) && row.active !== false && (row.number < 1 || row.number > cap)) {
      updates.push({ id: row.id, active: false });
      row.active = false;
    }
  }

  for (const channel of ["caja", "kiosko"]) {
    const row = rows.find((item) => item.channel_type === channel);
    if (!row || row.number < 1 || row.number > cap) continue;
    release(row.number);
    const number = freeFrom(cap + 1);
    updates.push({ id: row.id, number });
    row.number = number;
  }

  const inserts = [];
  for (let number = 1; number <= cap; number += 1) {
    if (rows.some((row) => row.number === number)) continue;
    claim(number);
    inserts.push({
      number,
      seats: number % 3 === 0 ? 4 : 2,
      state: "libre",
      active: true,
      channel_type: "piso",
    });
  }
  for (const channel of ["caja", "kiosko"]) {
    if (rows.some((row) => row.channel_type === channel)) continue;
    inserts.push({
      number: freeFrom(cap + 1),
      seats: 1,
      state: "libre",
      active: true,
      channel_type: channel,
    });
  }
  return { updates, inserts };
}

export async function readTableLimit(supabase, restaurantId) {
  const { data } = await supabase.rpc("restaurant_caps", { p_restaurant: restaurantId });
  const row = Array.isArray(data) ? data[0] : data;
  const limit = Number(row?.max_mesas);
  return Number.isInteger(limit) && limit > 0 ? limit : null;
}

export async function ensurePaidChannels(supabase, restaurantId, tableLimit) {
  if (!restaurantId) return null;
  let limit = Number(tableLimit);
  if (!Number.isInteger(limit) || limit < 1) limit = await readTableLimit(supabase, restaurantId);
  const { data, error } = await supabase
    .from("dining_tables")
    .select("id,number,channel_type,active")
    .eq("restaurant_id", restaurantId);
  if (error) return limit;
  const plan = planFloorPlan(data || [], limit);
  for (const update of plan.updates) {
    if (update.active === false) {
      const { count } = await supabase
        .from("orders")
        .select("id", { count: "exact", head: true })
        .eq("table_id", update.id);
      if (!count) {
        const removed = await supabase.from("dining_tables").delete().eq("id", update.id);
        if (!removed.error) continue;
      }
    }
    const patch = {};
    if (update.number != null) patch.number = update.number;
    if (update.active != null) patch.active = update.active;
    if (Object.keys(patch).length) {
      await supabase.from("dining_tables").update(patch).eq("id", update.id);
    }
  }
  for (const row of plan.inserts) {
    await supabase.from("dining_tables").insert({
      restaurant_id: restaurantId,
      number: row.number,
      seats: row.seats,
      state: row.state,
      active: true,
      channel_type: row.channel_type,
    });
  }
  return limit;
}
