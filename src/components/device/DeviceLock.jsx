"use client";

import { useEffect } from "react";
import { writeDeviceCookie } from "@/lib/device";

/** Este navegador se queda en el acceso. No abre caja, cocina ni el resto. */
export function DeviceLock({ mode }) {
  useEffect(() => {
    writeDeviceCookie(mode);
  }, [mode]);
  return null;
}
