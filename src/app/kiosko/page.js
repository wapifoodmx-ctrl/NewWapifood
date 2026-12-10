export const dynamic = "force-dynamic";

import { DeviceExit } from "@/components/device/DeviceExit";
import { DeviceLock } from "@/components/device/DeviceLock";
import { DeviceLoginScreen } from "@/components/device/DeviceLogin";
import { DeviceNotice } from "@/components/device/DeviceNotice";
import { DigitalMenu } from "@/components/DigitalMenu";
import { readSession } from "@/lib/auth";
import { ensurePaidChannels } from "@/lib/channelTables";
import { loadPublicMenu } from "@/lib/publicMenu";
import { createClient } from "@/lib/supabase/server";

export default async function KioskoIndexPage() {
  const session = await readSession();
  if (!session.user) {
    return (
      <DeviceLoginScreen
        mode="kiosko"
        title="Entra al kiosko"
        lead="Usa la cuenta del local. El cliente pide aquí, sin ver el resto del sistema."
      />
    );
  }

  const rid = session.membership?.restaurant_id;
  if (!rid) {
    return (
      <DeviceNotice
        mode="kiosko"
        title="Sin local"
        text="Esta cuenta todavía no tiene un restaurante. Entra al sistema, crea el local y vuelve aquí."
      />
    );
  }

  const data = await loadPublicMenu(rid);
  if (!data) {
    return <DeviceNotice mode="kiosko" title="Kiosko no disponible" text="No pudimos abrir la carta de este local." />;
  }
  if (!data.canOperate) {
    return (
      <DeviceNotice
        mode="kiosko"
        title="Kiosko inactivo"
        text="Se necesita un plan activo para recibir pedidos en el kiosko."
      />
    );
  }

  const supabase = await createClient();
  await ensurePaidChannels(supabase, rid);
  let kioskTable = data.tables.find((table) => table.channel_type === "kiosko") || null;
  if (!kioskTable) {
    const { data: created } = await supabase
      .from("dining_tables")
      .select("id,number,channel_type")
      .eq("restaurant_id", rid)
      .eq("channel_type", "kiosko")
      .eq("active", true)
      .limit(1)
      .maybeSingle();
    if (created) kioskTable = created;
  }
  if (!kioskTable) {
    const { data: kid } = await supabase.rpc("ensure_kiosk_table", { p_restaurant: rid });
    if (kid) kioskTable = { id: kid, number: 99, channel_type: "kiosko" };
  }

  return (
    <>
      <DeviceLock mode="kiosko" />
      <DigitalMenu
        restaurant={data.restaurant}
        theme={data.theme}
        products={data.products}
        categories={data.categories}
        tables={data.tables}
        mode="kiosk"
        requireConfirmCode={false}
        deliveryEnabled={!!data.profile?.delivery_enabled}
        orderSource="kiosko"
        fixedTableId={kioskTable?.id || null}
        productExtras={data.extras || []}
        modifierGroups={data.modifierGroups || []}
        modifierLinks={data.modifierLinks || []}
        removableLines={data.removableLines || []}
        toolbar={<DeviceExit />}
      />
    </>
  );
}
