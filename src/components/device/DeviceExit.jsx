"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { clearDeviceCookie } from "@/lib/device";

export function DeviceExit({ className = "btn-ghost px-3" }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function salir() {
    if (pending) return;
    setPending(true);
    clearDeviceCookie();
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <button type="button" className={className} onClick={salir} disabled={pending}>
      {pending ? "Saliendo…" : "Salir"}
    </button>
  );
}
