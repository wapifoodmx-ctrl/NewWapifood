import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { DEVICE_COOKIE, devicePath } from "@/lib/device";

/** Un aparato de kiosko, menú o pantalla no entra al sistema por esta puerta. */
export default async function LoginLayout({ children }) {
  const store = await cookies();
  const home = devicePath(store.get(DEVICE_COOKIE)?.value);
  if (home) redirect(home);
  return children;
}
