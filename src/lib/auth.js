import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { DEVICE_COOKIE, devicePath } from "@/lib/device";
import { ensureRestaurant } from "@/lib/onboarding";
import { isOperationalPlan, isSetupPlan } from "@/lib/planMode";

async function redirectDeviceLocked() {
  let home = "";
  try {
    const { cookies } = await import("next/headers");
    const store = await cookies();
    home = devicePath(store.get(DEVICE_COOKIE)?.value);
  } catch {
    home = "";
  }
  if (home) redirect(home);
}

export async function requireUser() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data?.user) redirect("/login");
  await redirectDeviceLocked();
  return { supabase, user: data.user };
}

/** Sesión del aparato. No redirige y no crea un local. */
export async function readSession() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data?.user) {
    return { supabase, user: null, membership: null, operational: false };
  }
  const memberships = await getMemberships(supabase, data.user.id);
  let membership = memberships[0] || null;
  try {
    const { cookies } = await import("next/headers");
    const store = await cookies();
    const activeId = store.get("active_restaurant_id")?.value;
    if (activeId) {
      const found = memberships.find((item) => item.restaurant_id === activeId);
      if (found) membership = found;
    }
  } catch {
    /* cookies no disponibles */
  }
  const plan = membership?.restaurant_id ? await getCurrentPlan(supabase, membership.restaurant_id) : null;
  return {
    supabase,
    user: data.user,
    membership,
    operational: isOperationalPlan(plan),
  };
}

export async function getMemberships(supabase, userId) {
  const { data } = await supabase
    .from("memberships")
    .select("restaurant_id, role, restaurants(id, name)")
    .eq("user_id", userId);
  return data || [];
}

export async function getMembership(supabase, userId) {
  const list = await getMemberships(supabase, userId);
  return list[0] || null;
}

/** Última suscripción relevante (active o trialing vigente). */
export async function getCurrentPlan(supabase, restaurantId) {
  if (!restaurantId) return null;
  const { data } = await supabase
    .from("subscriptions")
    .select("*")
    .eq("restaurant_id", restaurantId)
    .in("status", ["active", "trialing"])
    .order("created_at", { ascending: false })
    .limit(5);
  const list = data || [];
  const active = list.find((p) => isOperationalPlan(p));
  if (active) return active;
  const trial = list.find((p) => isSetupPlan(p));
  return trial || null;
}

export async function getActivePlan(supabase, restaurantId) {
  const plan = await getCurrentPlan(supabase, restaurantId);
  return isOperationalPlan(plan) ? plan : null;
}

/** Usuario + restaurante (sin inventar datos de negocio). */
export async function requireTenant() {
  const { supabase, user } = await requireUser();
  const memberships = await getMemberships(supabase, user.id);
  let membership = memberships[0] || null;
  // Restaurante activo seleccionado por el usuario (cookie).
  try {
    const { cookies } = await import("next/headers");
    const store = await cookies();
    const activeId = store.get("active_restaurant_id")?.value;
    if (activeId) {
      const found = memberships.find((m) => m.restaurant_id === activeId);
      if (found) membership = found;
    }
  } catch {
    /* cookies no disponibles (build estático) */
  }
  if (!membership?.restaurant_id) {
    try {
      await ensureRestaurant(supabase, "Mi restaurante");
      const refreshed = await getMemberships(supabase, user.id);
      membership = refreshed[0] || null;
      memberships.splice(0, memberships.length, ...refreshed);
    } catch {
      /* RPC ausente */
    }
  }
  const plan = membership?.restaurant_id
    ? await getCurrentPlan(supabase, membership.restaurant_id)
    : null;
  return {
    supabase,
    user,
    membership,
    memberships,
    plan,
    operational: isOperationalPlan(plan),
    setupOnly: !isOperationalPlan(plan),
  };
}

/** Panel de configuración (trial OK). */
export async function requireTenantSetup() {
  return requireTenant();
}

/**
 * Operación real (POS, cocina con ventas, tickets…).
 * Trial → redirige a pagos con mensaje claro.
 */
export async function requireTenantOperational() {
  const ctx = await requireTenant();
  if (!ctx.operational) redirect("/pagos?motivo=operacion");
  return ctx;
}

/** @deprecated usar requireTenantOperational o requireTenantSetup */
export async function requireTenantWithPlan() {
  return requireTenantOperational();
}
