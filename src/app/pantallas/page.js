export const dynamic = "force-dynamic";

import { DeviceLock } from "@/components/device/DeviceLock";
import { DeviceLoginScreen } from "@/components/device/DeviceLogin";
import { DeviceExit } from "@/components/device/DeviceExit";
import { DeviceNotice } from "@/components/device/DeviceNotice";
import { ProductScreen } from "@/components/ProductScreen";
import { readSession } from "@/lib/auth";
import { screenProducts } from "@/lib/device";
import { isMissingRelation } from "@/lib/schema";

export default async function PantallasPage() {
  const session = await readSession();
  if (!session.user) {
    return (
      <DeviceLoginScreen
        mode="pantallas"
        title="Entra a pantallas"
        lead="Usa la cuenta del local. Aquí solo corre el loop de tus productos."
      />
    );
  }

  const rid = session.membership?.restaurant_id;
  const name = session.membership?.restaurants?.name || "Tu local";
  if (!rid) {
    return (
      <DeviceNotice
        mode="pantallas"
        title="Sin local"
        text="Esta cuenta todavía no tiene un restaurante. Entra al sistema, crea el local y vuelve aquí."
      />
    );
  }

  const { supabase } = session;
  const [{ data: products }, { data: categories }, listsResult] = await Promise.all([
    supabase
      .from("products")
      .select("id,name,description,price,category_id,image_url,active")
      .eq("restaurant_id", rid)
      .eq("active", true)
      .order("name"),
    supabase.from("categories").select("id,name").eq("restaurant_id", rid),
    supabase
      .from("product_lists")
      .select("id,name,product_list_items(product_id,sort_order)")
      .eq("restaurant_id", rid)
      .order("created_at"),
  ]);

  const lists = listsResult.error && !isMissingRelation(listsResult.error) ? [] : listsResult.data || [];
  const screen = screenProducts({ products: products || [], categories: categories || [], lists });

  return (
    <>
      <DeviceLock mode="pantallas" />
      <ProductScreen
        restaurant={name}
        listName={screen.listName}
        products={screen.products}
        toolbar={<DeviceExit />}
      />
    </>
  );
}
