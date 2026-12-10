export const dynamic = "force-dynamic";

import { AppShell } from "@/components/AppShell";
import { MesasManager } from "@/components/MesasManager";
import { requireTenantSetup } from "@/lib/auth";
import { ensurePaidChannels } from "@/lib/channelTables";
import { planMeta } from "@/lib/plans";

export default async function MesasPage() {
  const { supabase, membership, operational, setupOnly, plan } = await requireTenantSetup();
  if (!membership?.restaurant_id) {
    return <AppShell title="Mesas" operational={operational} setupOnly={setupOnly}><p>Sin restaurante.</p></AppShell>;
  }
  if (operational) await ensurePaidChannels(supabase, membership.restaurant_id);
  const [{ data: tables }, { data: restaurant }] = await Promise.all([
    supabase
    .from("dining_tables")
    .select("*")
    .eq("restaurant_id", membership.restaurant_id)
    .order("number"),
    supabase.from("restaurants").select("slug").eq("id", membership.restaurant_id).maybeSingle(),
  ]);

  return (
    <AppShell title="Mesas" restaurantName={membership.restaurants?.name} role={membership.role} operational={operational} setupOnly={setupOnly}>
      <p className="mb-4 text-base text-[var(--ink-soft)]">
        Verde y una palomita es libre. Ámbar y personas es ocupada. Gris y el círculo es no disponible. El color siempre va con la palabra.
      </p>
      <MesasManager
        restaurantId={membership.restaurant_id}
        initialTables={tables || []}
        tableLimit={plan?.plan ? planMeta(plan.plan).mesas : null}
        slug={restaurant?.slug || ""}
        restaurantName={membership.restaurants?.name || ""}
      />
    </AppShell>
  );
}
