"use client";

import { useEffect, useState } from "react";
import { DeviceExit } from "@/components/device/DeviceExit";
import { DeviceLock } from "@/components/device/DeviceLock";
import { DeviceLoginModal } from "@/components/device/DeviceLogin";
import { DeviceNotice } from "@/components/device/DeviceNotice";
import { DigitalMenu } from "@/components/DigitalMenu";
import { choosableTables, mesaStorageKey } from "@/lib/device";
import { createClient } from "@/lib/supabase/client";

export function MenuDevice({ phase, restaurantName, restaurantId, tables = [], tableLimit = null, menu = null }) {
  const [hall, setHall] = useState(() => choosableTables(tables, tableLimit));
  const [tableId, setTableId] = useState("");
  const [picking, setPicking] = useState(true);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    let saved = "";
    try {
      saved = localStorage.getItem(mesaStorageKey(restaurantId)) || "";
    } catch {
      saved = "";
    }
    const found = choosableTables(tables, tableLimit).find((table) => table.id === saved);
    if (found) {
      setTableId(found.id);
      setPicking(false);
    }
    setSeen(true);
  }, [restaurantId, tables, tableLimit]);

  useEffect(() => {
    if (phase !== "ready" || !restaurantId) return undefined;
    let cancel = false;
    const supabase = createClient();
    supabase
      .from("dining_tables")
      .select("id,number,seats,channel_type,state,active")
      .eq("restaurant_id", restaurantId)
      .order("number")
      .then(({ data, error }) => {
        if (cancel) return;
        const source = error ? tables : data || [];
        const live = choosableTables(source, tableLimit);
        setHall(live.length ? live : choosableTables(tables, tableLimit));
      })
      .catch(() => {
        if (!cancel) setHall(choosableTables(tables, tableLimit));
      });
    return () => {
      cancel = true;
    };
  }, [phase, restaurantId, tables, tableLimit]);

  useEffect(() => {
    if (!hall.length || tableId) return;
    let saved = "";
    try {
      saved = localStorage.getItem(mesaStorageKey(restaurantId)) || "";
    } catch {
      saved = "";
    }
    const found = hall.find((table) => table.id === saved);
    if (!found) return;
    setTableId(found.id);
    setPicking(false);
  }, [hall, restaurantId, tableId]);

  if (phase === "login") {
    return (
      <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)]">
        <DeviceLoginModal
          mode="menu"
          title="Entra al menú"
          lead="Usa la cuenta del local. Después eliges la mesa y el cliente pide desde ahí."
        />
      </div>
    );
  }

  if (phase === "empty") {
    return (
      <DeviceNotice
        mode="menu"
        title="Sin local"
        text="Esta cuenta todavía no tiene un restaurante. Entra al sistema, crea el local y vuelve aquí."
      />
    );
  }

  if (phase === "missing") {
    return <DeviceNotice mode="menu" title="Menú no encontrado" text="No pudimos abrir la carta de este local." />;
  }

  if (phase === "inactive") {
    return (
      <DeviceNotice
        mode="menu"
        title={restaurantName || "Menú"}
        text="Este menú todavía no está disponible. El local necesita un plan activo para recibir pedidos."
      />
    );
  }

  if (!seen || !menu) {
    return (
      <div className="grid min-h-screen place-items-center bg-[var(--bg)] text-[var(--ink)]">
        <DeviceLock mode="menu" />
        <p className="text-lg">Cargando el menú…</p>
      </div>
    );
  }

  const current = hall.find((table) => table.id === tableId) || null;

  function choose(table) {
    setHall((list) => (
      list.some((item) => item.id === table.id)
        ? list
        : [...list, table].sort((a, b) => Number(a.number) - Number(b.number))
    ));
    try {
      localStorage.setItem(mesaStorageKey(restaurantId), table.id);
    } catch {
      /* el número sigue en esta visita */
    }
    setTableId(table.id);
    setPicking(false);
  }

  return (
    <div className="device-menu bg-[var(--bg)] text-[var(--ink)]">
      <DeviceLock mode="menu" />
      <div className="device-mesa-bar">
        <p className="min-w-0 truncate text-lg font-extrabold">{current ? `Mesa ${current.number}` : "Elige la mesa"}</p>
        <div className="flex shrink-0 gap-2">
          {current ? (
            <button type="button" className="btn-ghost px-3" onClick={() => setPicking(true)}>
              Cambiar
            </button>
          ) : null}
          <DeviceExit />
        </div>
      </div>
      {current ? (
        <DigitalMenu
          key={tableId}
          restaurant={menu.restaurant}
          theme={menu.theme}
          products={menu.products}
          categories={menu.categories}
          tables={menu.tables}
          mode="client"
          requireConfirmCode={false}
          deliveryEnabled={false}
          orderSource="web_menu"
          fixedTableId={tableId}
          productExtras={menu.productExtras}
          modifierGroups={menu.modifierGroups}
          modifierLinks={menu.modifierLinks}
          removableLines={menu.removableLines}
          schedule={menu.schedule}
        />
      ) : null}
      {picking || !current ? (
        <TableModal
          tables={hall}
          tableLimit={tableLimit}
          currentId={tableId}
          canCancel={Boolean(current)}
          onChoose={choose}
          onClose={() => setPicking(false)}
        />
      ) : null}
    </div>
  );
}

function TableModal({ tables, tableLimit, currentId, canCancel, onChoose, onClose }) {
  const cap = Number(tableLimit);
  return (
    <div className="fixed inset-0 z-[1600] flex items-center justify-center bg-black/45 p-3 sm:p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="mesa-modal-title"
        className="card max-h-[min(44rem,calc(100svh-1.5rem))] w-full max-w-lg overflow-y-auto p-6 sm:p-8"
        style={{ position: "relative", zIndex: 1 }}
      >
        <h2 id="mesa-modal-title" className="text-3xl">¿De qué mesa piden?</h2>
        <p className="mt-2 text-lg text-[var(--ink-soft)]">
          {Number.isInteger(cap) && cap > 0
            ? `Tu plan incluye ${cap} mesas. Toca un número del 1 al ${cap}.`
            : "Toca la mesa. Cocina recibe la comanda con ese número."}
        </p>
        {tables.length ? (
          <div className="mt-5 grid grid-cols-3 gap-2 sm:grid-cols-5">
            {tables.map((table) => {
              const on = currentId === table.id;
              return (
                <button
                  key={table.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => onChoose(table)}
                  className={`${on ? "btn-primary" : "btn-ghost"} mesa-pick`}
                >
                  <span className="text-2xl">{table.number}</span>
                </button>
              );
            })}
          </div>
        ) : (
          <p className="mt-5 text-lg" role="status">
            Este plan todavía no tiene mesas de salón.
          </p>
        )}
        <div className="mt-6 flex flex-wrap justify-end gap-2">
          {canCancel ? (
            <button type="button" className="btn-ghost px-4" onClick={onClose}>
              Cancelar
            </button>
          ) : (
            <DeviceExit className="btn-ghost px-4" />
          )}
        </div>
      </div>
    </div>
  );
}
