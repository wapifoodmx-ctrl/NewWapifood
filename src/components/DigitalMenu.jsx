"use client";

import { useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { money } from "@/lib/format";
import { extraPayload, extrasCharge, extrasForProduct } from "@/lib/extras";
import { isOpenNow } from "@/lib/hours";
import { toast } from "@/components/ui/Toast";
import { LoadingOverlay } from "@/components/ui/LoadingOverlay";
import { ExtrasLines, ExtrasPicker, ModifierGroups, OmitPicker } from "@/components/ExtrasPicker";
import { groupsForProduct, modifierError, toggleModifier } from "@/lib/modifiers";
import { composeLineNote, needsCustomize, removableForProduct } from "@/lib/removable";
import { friendlyError } from "@/lib/brand";

/**
 * Menú digital / kiosko — paridad Menucliente (ProductDetailModal, CartModal, etc.)
 */
export function DigitalMenu({
  restaurant,
  theme,
  products,
  categories,
  tables,
  mode = "client",
  requireConfirmCode = false,
  deliveryEnabled = false,
  orderSource = "web_menu",
  fixedTableId = null,
  productExtras = [],
  modifierGroups = [],
  modifierLinks = [],
  removableLines = [],
  schedule = "",
  toolbar = null,
}) {
  const primary = theme?.primary_color || "var(--color-saffron-glow)";
  const [cat, setCat] = useState("");
  const [cart, setCart] = useState([]);
  const [tableId, setTableId] = useState(fixedTableId || "");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [orderType, setOrderType] = useState("mesa");
  const [confirmCode, setConfirmCode] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const [doneId, setDoneId] = useState(null);

  // Modales
  const [detail, setDetail] = useState(null); // product
  const [detailQty, setDetailQty] = useState(1);
  const [detailNote, setDetailNote] = useState("");
  const [detailExtras, setDetailExtras] = useState([]);
  const [detailModifiers, setDetailModifiers] = useState([]);
  const [detailOmit, setDetailOmit] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const openNow = orderSource !== "web_menu" || isOpenNow(schedule);

  const list = useMemo(
    () => products.filter((p) => p.active !== false && (!cat || p.category_id === cat)),
    [products, cat],
  );
  const total = cart.reduce((s, i) => s + (i.price + extrasCharge(i.extras)) * i.qty, 0);
  const count = cart.reduce((s, i) => s + i.qty, 0);

  function openDetail(p) {
    setDetail(p);
    setDetailQty(1);
    setDetailNote("");
    setDetailExtras([]);
    setDetailModifiers([]);
    setDetailOmit([]);
  }

  function toggleDetailExtra(extra) {
    setDetailExtras((list) =>
      list.some((item) => item.ingredient_id === extra.ingredient_id)
        ? list.filter((item) => item.ingredient_id !== extra.ingredient_id)
        : [...list, extra],
    );
  }

  function addFromDetail() {
    if (!detail) return;
    const groupError = modifierError(groupsForProduct(modifierGroups, modifierLinks, detail.id), detailModifiers);
    if (groupError) {
      toast.error(groupError);
      return;
    }
    const note = composeLineNote(detailNote, detailOmit);
    setCart((c) => {
      const key = detail.id;
      const extraKey = extraPayload(detailExtras).map((e) => e.ingredient_id).sort().join(",");
      const modKey = (detailModifiers || []).map((item) => item.option_id).sort().join(",");
      const f = c.find((x) => x.product_id === key && (x.note || "") === note && extraPayload(x.extras).map((e) => e.ingredient_id).sort().join(",") === extraKey && (x.modifiers || []).map((item) => item.option_id).sort().join(",") === modKey);
      if (f) {
        return c.map((x) =>
          x === f ? { ...x, qty: x.qty + detailQty } : x,
        );
      }
      return [
        ...c,
        {
          product_id: detail.id,
          name: detail.name,
          price: Number(detail.price),
          qty: detailQty,
          note,
          extras: detailExtras,
          modifiers: detailModifiers,
        },
      ];
    });
    toast.success(`${detail.name} agregado`);
    setDetail(null);
  }

  function addQuick(p) {
    if (needsCustomize(p.id, extrasForProduct(productExtras, p.id), groupsForProduct(modifierGroups, modifierLinks, p.id), removableLines)) {
      openDetail(p);
      return;
    }
    setCart((c) => {
      const f = c.find((x) => x.product_id === p.id && !x.note);
      if (f) return c.map((x) => (x === f ? { ...x, qty: x.qty + 1 } : x));
      return [...c, { product_id: p.id, name: p.name, price: Number(p.price), qty: 1, note: "" }];
    });
  }

  function dec(idx) {
    setCart((c) =>
      c
        .map((x, i) => (i === idx ? { ...x, qty: x.qty - 1 } : x))
        .filter((x) => x.qty > 0),
    );
  }

  function inc(idx) {
    setCart((c) => c.map((x, i) => (i === idx ? { ...x, qty: x.qty + 1 } : x)));
  }

  async function submit() {
    setStatus("");
    if (!openNow) {
      setStatus("El restaurante está fuera de horario.");
      toast.warning("Fuera de horario");
      return;
    }
    if (!cart.length) {
      setStatus("Agrega productos al carrito.");
      toast.warning("Carrito vacío");
      return;
    }
    if (orderType === "mesa" && !tableId && !fixedTableId) {
      setStatus("Elige una mesa.");
      toast.warning("Elige una mesa");
      return;
    }
    if (orderType === "domicilio") {
      if (!deliveryEnabled) {
        setStatus("Domicilio no disponible.");
        return;
      }
      if (!address.trim() || address.trim().length < 5) {
        setStatus("Escribe la dirección de entrega.");
        return;
      }
      if (!phone.trim()) {
        setStatus("Indica un teléfono de contacto.");
        return;
      }
    }
    if (orderType === "mesa" && requireConfirmCode && !confirmCode.trim()) {
      setStatus("Pide el código de confirmación al mesero o caja.");
      return;
    }

    setLoading(true);
    const supabase = createClient();
    const notesCombined = cart
      .filter((i) => i.note)
      .map((i) => `${i.name}: ${i.note}`)
      .join(" · ");

    try {
      const { data, error } = await supabase.rpc("place_public_order", {
        p_restaurant: restaurant.id,
        p_table:
          orderType === "mesa" ? tableId || fixedTableId : tableId || fixedTableId || null,
        p_items: cart.map((i) => ({
          product_id: i.product_id,
          qty: i.qty,
          notes: [i.note, (i.modifiers || []).map((item) => item.name).join(", ")].filter(Boolean).join(" · ") || null,
          extras: extraPayload(i.extras),
        })),
        p_customer_name: name || null,
        p_notes: notesCombined || null,
        p_confirm_code:
          orderType === "mesa" && requireConfirmCode ? confirmCode.trim() : null,
        p_source: orderSource,
        p_order_type: orderType,
        p_customer_phone: phone || null,
        p_delivery_address: orderType === "domicilio" ? address.trim() : null,
      });
      if (error) throw error;
      for (const item of cart) {
        if (!item.modifiers?.length) continue;
        const note = [item.note, item.modifiers.map((mod) => mod.name).join(", ")].filter(Boolean).join(" · ");
        const saved = await supabase.rpc("save_line_modifiers", {
          p_order: data,
          p_product: item.product_id,
          p_notes: note,
          p_options: item.modifiers.map((mod) => ({ option_id: mod.option_id })),
        });
        if (saved.error) throw saved.error;
      }
      setDoneId(data);
      setCart([]);
      setCheckoutOpen(false);
      setCartOpen(false);
      setStatus("ok");
      toast.success("Pedido enviado");
    } catch (e) {
      const msg = friendlyError(e.message || "No se pudo enviar el pedido");
      setStatus(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }

  if (status === "ok" && doneId) {
    return (
      <div className="grid min-h-screen place-items-center bg-[var(--color-parchment)] px-4">
        {toolbar ? <div className="fixed right-3 top-3 z-20">{toolbar}</div> : null}
        <div className="max-w-md border border-[var(--color-warm-stone)] bg-[var(--color-paper)] p-8 text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-[var(--color-saffron-glow)]">
            {restaurant.name}
          </p>
          <h1 className="mt-2 text-3xl font-normal">¡Pedido recibido!</h1>
          <p className="mt-3 text-[var(--color-espresso)]">
            {orderType === "domicilio"
              ? "Tu encargo a domicilio quedará pendiente hasta que el restaurante lo confirme."
              : orderSource === "web_menu"
                ? "Si requiere confirmación, el local lo pasará a cocina."
                : "Tu comanda ya está en preparación."}
          </p>
          <a
            href={`/t/${doneId}`}
            className="mt-6 inline-flex h-12 items-center rounded-[3px] bg-[var(--color-onyx-warm)] px-6 text-sm font-semibold uppercase tracking-wide text-[var(--color-parchment)]"
          >
            Seguir mi pedido
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--color-parchment)] text-[var(--color-onyx-warm)]">
      <LoadingOverlay visible={loading} message="Enviando pedido…" />

      {!openNow ? (
        <p className="bg-[var(--chip-warn-bg)] px-4 py-3 text-center text-base font-bold text-[var(--chip-warn-fg)]" role="status">
          Fuera de horario. Puedes ver la carta, no enviar el pedido.
        </p>
      ) : null}
      <header className="sticky z-10 border-b border-[var(--border)] bg-[color-mix(in_srgb,var(--bg)_92%,transparent)] px-4 py-3 backdrop-blur-md" style={{ top: "var(--device-offset, 0px)" }}>
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            {restaurant.logo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={restaurant.logo_url} alt="" className="h-14 w-14 rounded-2xl object-cover" />
            ) : (
              <span className="grid h-14 w-14 place-items-center rounded-2xl text-2xl font-extrabold text-white" style={{ background: primary }}>
                {(restaurant.name || "W").slice(0, 1)}
              </span>
            )}
            <div className="min-w-0">
              <p className="text-base font-bold" style={{ color: primary }}>
                {mode === "kiosk" ? "Pide aquí" : "Menú"}
              </p>
              <h1 className="truncate text-2xl sm:text-3xl">{restaurant.name}</h1>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {toolbar}
            <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="btn-primary shrink-0 px-4"
            style={{ background: primary }}
          >
            Carrito ({count})
          </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6 pb-28">
        <div className="cat-row mb-4" aria-label="Categorías">
          <button type="button" onClick={() => setCat("")} className={`cat-chip ${!cat ? "is-on" : ""}`}>
            Todos
          </button>
          {categories.map((c) => (
            <button key={c.id} type="button" onClick={() => setCat(c.id)} className={`cat-chip ${cat === c.id ? "is-on" : ""}`}>
              {c.name}
            </button>
          ))}
        </div>

        {!list.length ? (
          <p className="border border-[var(--color-warm-stone)] bg-[var(--color-paper)] p-4 text-sm" role="status">
            Este menú todavía no tiene productos activos.
          </p>
        ) : null}
        <div className="menu-grid">
          {list.map((p) => (
            <article key={p.id} className="menu-card">
              <button type="button" onClick={() => openDetail(p)} className="block w-full text-left">
                <span className="menu-photo">
                  {p.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.image_url} alt="" />
                  ) : (
                    <span>{(p.name || "?").slice(0, 1)}</span>
                  )}
                </span>
                <span className="block px-3 pb-2 pt-3">
                  <span className="block text-lg font-extrabold leading-tight">{p.name}</span>
                  <span className="mt-1 block text-base font-bold text-[var(--ink-soft)]">{money(p.price)}</span>
                </span>
              </button>
              <button type="button" onClick={() => addQuick(p)} className="btn-primary mx-3 mb-3 w-[calc(100%-1.5rem)]">
                Agregar
              </button>
            </article>
          ))}
        </div>
        {count > 0 ? (
          <div className="menu-dock">
            <div>
              <p className="text-sm font-bold opacity-80">{count} {count === 1 ? "platillo" : "platillos"}</p>
              <p className="text-2xl font-extrabold">{money(total)}</p>
            </div>
            <button type="button" onClick={() => setCartOpen(true)} className="btn-primary px-5" style={{ background: primary, color: "#fff" }}>
              Ver pedido
            </button>
          </div>
        ) : null}
      </main>

      {/* Modal detalle producto */}
      {detail ? (
        <div className="fixed inset-0 z-[1600] flex items-end justify-center bg-black/45 p-0 sm:items-center sm:p-4">
          <div className="max-h-[92vh] w-full max-w-md overflow-y-auto border border-[var(--color-warm-stone)] bg-[var(--color-paper)] shadow-2xl">
            {detail.image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={detail.image_url} alt="" className="dish-frame" />
            ) : null}
            <div className="p-5">
              <h2 className="text-2xl font-normal">{detail.name}</h2>
              <p className="mt-1 text-lg font-semibold">{money(detail.price)}</p>
              {detail.description ? (
                <p className="mt-2 text-sm text-[var(--color-espresso)]">{detail.description}</p>
              ) : null}
              <label className="mt-4 block text-xs font-semibold uppercase">
                Cantidad
                <div className="mt-1 flex items-center gap-3">
                  <button type="button" className="h-10 w-10 border border-[var(--color-warm-stone)] font-bold" onClick={() => setDetailQty((q) => Math.max(1, q - 1))}>−</button>
                  <span className="text-lg font-semibold">{detailQty}</span>
                  <button type="button" className="h-10 w-10 border border-[var(--color-warm-stone)] font-bold" onClick={() => setDetailQty((q) => q + 1)}>+</button>
                </div>
              </label>
              <OmitPicker
                options={removableForProduct(removableLines, detail.id)}
                selected={detailOmit}
                onToggle={(row) =>
                  setDetailOmit((list) =>
                    list.some((item) => item.ingredient_id === row.ingredient_id)
                      ? list.filter((item) => item.ingredient_id !== row.ingredient_id)
                      : [...list, row],
                  )
                }
              />
              <ExtrasPicker
                extras={extrasForProduct(productExtras, detail.id)}
                selected={detailExtras}
                onToggle={toggleDetailExtra}
              />
              <ModifierGroups
                groups={groupsForProduct(modifierGroups, modifierLinks, detail.id)}
                selected={detailModifiers}
                onToggle={(option) => setDetailModifiers((list) => toggleModifier(groupsForProduct(modifierGroups, modifierLinks, detail.id), list, option))}
              />
              <p className="mt-3 text-sm font-semibold">
                {money((Number(detail.price) + extrasCharge(detailExtras) + extrasCharge(detailModifiers)) * detailQty)}
              </p>
              <label className="mt-3 block text-xs font-semibold uppercase">
                Nota (opcional)
                <input
                  value={detailNote}
                  onChange={(e) => setDetailNote(e.target.value)}
                  placeholder="Sin cebolla, extra salsa…"
                  className="mt-1 h-11 w-full border border-[var(--color-warm-stone)] bg-[var(--color-parchment)] px-3 font-normal normal-case"
                />
              </label>
              <div className="mt-5 flex gap-2">
                <button type="button" onClick={() => setDetail(null)} className="h-12 flex-1 border border-[var(--color-warm-stone)] text-xs font-semibold uppercase">
                  Cerrar
                </button>
                <button
                  type="button"
                  onClick={addFromDetail}
                  className="h-12 flex-1 text-xs font-semibold uppercase text-[var(--color-parchment)]"
                  style={{ background: primary }}
                >
                  Agregar
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* Modal carrito */}
      {cartOpen ? (
        <div className="fixed inset-0 z-[1600] flex items-end justify-center bg-black/45 p-4 sm:items-center">
          <div className="max-h-[90vh] w-full max-w-md overflow-y-auto border border-[var(--color-warm-stone)] bg-[var(--color-paper)]">
            <div className="sticky top-0 flex items-center justify-between border-b border-[var(--color-warm-stone)] bg-[var(--color-paper)] px-4 py-3">
              <h2 className="text-xl font-normal">Tu carrito</h2>
              <button type="button" onClick={() => setCartOpen(false)} className="text-xs font-semibold uppercase">
                Cerrar
              </button>
            </div>
            <ul className="space-y-2 p-4">
              {cart.map((i, idx) => (
                <li key={`${i.product_id}-${idx}`} className="flex items-start justify-between gap-2 border-b border-[var(--color-warm-stone)] pb-2">
                  <div>
                    <p className="font-semibold">{i.name}</p>
                    {i.note ? <p className="text-xs text-[var(--color-saffron-glow)]">{i.note}</p> : null}
                    <ExtrasLines extras={i.extras} />
                    <p className="text-sm text-[var(--color-espresso)]">{money((i.price + extrasCharge(i.extras)) * i.qty)}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button type="button" onClick={() => dec(idx)} className="h-8 w-8 border border-[var(--color-warm-stone)]">−</button>
                    <span className="w-6 text-center text-sm font-semibold">{i.qty}</span>
                    <button type="button" onClick={() => inc(idx)} className="h-8 w-8 border border-[var(--color-warm-stone)]">+</button>
                  </div>
                </li>
              ))}
              {!cart.length ? <p className="text-[var(--color-walnut)]">Vacío</p> : null}
            </ul>
            <div className="border-t border-[var(--color-warm-stone)] p-4">
              <p className="mb-3 flex justify-between text-lg font-semibold">
                <span>Total</span>
                <span>{money(total)}</span>
              </p>
              <button
                type="button"
                disabled={!cart.length}
                onClick={() => {
                  setCartOpen(false);
                  setCheckoutOpen(true);
                }}
                className="h-12 w-full text-xs font-semibold uppercase text-[var(--color-parchment)] disabled:opacity-50"
                style={{ background: primary }}
              >
                Continuar pedido
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Checkout: mesa / domicilio / código */}
      {checkoutOpen ? (
        <div className="fixed inset-0 z-[1700] flex items-end justify-center bg-black/50 p-4 sm:items-center">
          <div className="max-h-[90vh] w-full max-w-md overflow-y-auto border border-[var(--color-warm-stone)] bg-[var(--color-paper)] p-5">
            <h2 className="text-2xl font-normal">Confirmar pedido</h2>
            <p className="text-sm text-[var(--color-espresso)]">Total {money(total)}</p>

            {deliveryEnabled && orderSource === "web_menu" ? (
              <div className="mt-3 flex gap-1">
                <button
                  type="button"
                  onClick={() => setOrderType("mesa")}
                  className={`h-10 flex-1 rounded-[3px] text-xs font-semibold uppercase ${
                    orderType === "mesa" ? "bg-[var(--color-onyx-warm)] text-[var(--color-parchment)]" : "bg-[var(--color-parchment)]"
                  }`}
                >
                  En mesa
                </button>
                <button
                  type="button"
                  onClick={() => setOrderType("domicilio")}
                  className={`h-10 flex-1 rounded-[3px] text-xs font-semibold uppercase ${
                    orderType === "domicilio" ? "bg-[var(--color-onyx-warm)] text-[var(--color-parchment)]" : "bg-[var(--color-parchment)]"
                  }`}
                >
                  Domicilio
                </button>
              </div>
            ) : null}

            {orderType === "mesa" && !fixedTableId ? (
              <label className="mt-3 block text-xs font-semibold uppercase">
                Mesa
                <select
                  className="mt-1 h-11 w-full border border-[var(--color-warm-stone)] bg-[var(--color-parchment)] px-2 font-normal normal-case"
                  value={tableId}
                  onChange={(e) => setTableId(e.target.value)}
                >
                  <option value="">Selecciona</option>
                  {tables.filter((t) => t.state !== "no_disponible" && t.active !== false).map((t) => (
                    <option key={t.id} value={t.id}>
                      Mesa {t.number}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}

            {orderType === "domicilio" ? (
              <>
                <label className="mt-3 block text-xs font-semibold uppercase">
                  Teléfono
                  <input
                    className="mt-1 h-11 w-full border border-[var(--color-warm-stone)] bg-[var(--color-parchment)] px-3 font-normal normal-case"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </label>
                <label className="mt-2 block text-xs font-semibold uppercase">
                  Dirección
                  <input
                    className="mt-1 h-11 w-full border border-[var(--color-warm-stone)] bg-[var(--color-parchment)] px-3 font-normal normal-case"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Calle, colonia, refs."
                  />
                </label>
              </>
            ) : null}

            <label className="mt-2 block text-xs font-semibold uppercase">
              Nombre (opcional)
              <input
                className="mt-1 h-11 w-full border border-[var(--color-warm-stone)] bg-[var(--color-parchment)] px-3 font-normal normal-case"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>

            {orderType === "mesa" && requireConfirmCode ? (
              <label className="mt-2 block text-xs font-semibold uppercase">
                Código de confirmación
                <input
                  className="mt-1 h-11 w-full border border-[var(--color-warm-stone)] bg-[var(--color-parchment)] px-3 tracking-[0.2em] font-normal normal-case"
                  value={confirmCode}
                  onChange={(e) => setConfirmCode(e.target.value)}
                />
              </label>
            ) : null}

            {status && status !== "ok" ? (
              <p className="mt-2 text-sm text-[var(--color-wine)]">{status}</p>
            ) : null}

            <div className="mt-5 flex gap-2">
              <button type="button" onClick={() => setCheckoutOpen(false)} className="h-12 flex-1 border border-[var(--color-warm-stone)] text-xs font-semibold uppercase">
                Volver
              </button>
              <button
                type="button"
                onClick={submit}
                disabled={loading}
                className="h-12 flex-1 text-xs font-semibold uppercase text-[var(--color-parchment)] disabled:opacity-60"
                style={{ background: primary }}
              >
                {loading ? "Enviando…" : "Enviar pedido"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
