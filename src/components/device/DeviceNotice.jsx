"use client";

import { DeviceExit } from "@/components/device/DeviceExit";
import { DeviceLock } from "@/components/device/DeviceLock";

export function DeviceNotice({ mode, title, text }) {
  return (
    <div className="grid min-h-screen place-items-center bg-[var(--bg)] px-4 text-[var(--ink)]">
      {mode ? <DeviceLock mode={mode} /> : null}
      <div className="card w-full max-w-md p-8 text-center">
        <p className="brand text-3xl">Wapifood</p>
        <h1 className="mt-4 text-3xl">{title}</h1>
        <p className="mt-3 text-lg text-[var(--ink-soft)]">{text}</p>
        <div className="mt-6 flex justify-center">
          <DeviceExit className="btn-ghost px-4" />
        </div>
      </div>
    </div>
  );
}
