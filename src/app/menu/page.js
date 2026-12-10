export const dynamic = "force-dynamic";

import { MenuDevice } from "@/components/device/MenuDevice";
import { readSession } from "@/lib/auth";
import { ensurePaidChannels } from "@/lib/channelTables";
import { choosableTables } from "@/lib/device";
import { loadPublicMenu } from "@/lib/publicMenu";

export default async function MenuIndexPage() {
  const session = await readSession();
  if (!session.user) return <MenuDevice phase="login" />;

  const rid = session.membership?.restaurant_id;
  if (!rid) return <MenuDevice phase="empty" />;

  const data = await loadPublicMenu(rid);
  if (!data) return <MenuDevice phase="missing" />;
  if (!data.canOperate) {
    return <MenuDevice phase="inactive" restaurantName={data.restaurant?.name} />;
  }

  const limit = await ensurePaidChannels(session.supabase, rid);
  const { data: liveTables } = await session.supabase
    .from("dining_tables")
    .select("id,number,seats,channel_type,state,active")
    .eq("restaurant_id", rid)
    .order("number");
  const source = liveTables || data.tables || [];

  return (
    <MenuDevice
      phase="ready"
      restaurantId={rid}
      restaurantName={data.restaurant?.name}
      tableLimit={limit}
      tables={choosableTables(source, limit)}
      menu={{
        restaurant: data.restaurant,
        theme: data.theme,
        products: data.products,
        categories: data.categories,
        tables: source,
        productExtras: data.extras || [],
        modifierGroups: data.modifierGroups || [],
        modifierLinks: data.modifierLinks || [],
        removableLines: data.removableLines || [],
        schedule: data.profile?.schedule || "",
      }}
    />
  );
}
