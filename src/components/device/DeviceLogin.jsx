"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import ThemeToggle from "@/components/ThemeToggle";
import { friendlyAuthError } from "@/lib/brand";
import { clearDeviceCookie, writeDeviceCookie } from "@/lib/device";
import { createClient } from "@/lib/supabase/client";

export function DeviceLoginForm({ mode, title, lead, id = "device-login-title" }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);
    const supabase = createClient();
    try {
      const { error: err } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (err) throw err;
      writeDeviceCookie(mode);
      router.refresh();
    } catch (err) {
      setError(friendlyAuthError(err.message));
    } finally {
      setLoading(false);
    }
  }

  function goHome(event) {
    event.preventDefault();
    clearDeviceCookie();
    router.push("/");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit}>
      <div className="flex items-center justify-between gap-3">
        <p className="brand text-3xl">Wapifood</p>
        <ThemeToggle />
      </div>
      <h1 id={id} className="mt-4 text-4xl">{title}</h1>
      <p className="mt-2 text-lg text-[var(--ink-soft)]">{lead}</p>
      <label className="mt-5 block text-base font-bold">
        Correo
        <input
          type="email"
          required
          autoComplete="email"
          inputMode="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="mt-1 w-full"
          placeholder="tunombre@correo.com"
        />
      </label>
      <label className="mt-4 block text-base font-bold">
        Contraseña
        <input
          type={showPassword ? "text" : "password"}
          required
          minLength={6}
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="mt-1 w-full"
        />
      </label>
      <label className="mt-2 flex min-h-12 items-center gap-2 text-base">
        <input type="checkbox" checked={showPassword} onChange={(event) => setShowPassword(event.target.checked)} />
        Mostrar contraseña
      </label>
      <div className="mt-2 text-right">
        <Link href="/recuperar" className="text-base font-bold text-[var(--primary)] underline">
          Olvidé mi contraseña
        </Link>
      </div>
      {error ? (
        <p className="mt-3 rounded-2xl bg-[var(--chip-bad-bg)] px-3 py-2 text-base text-[var(--chip-bad-fg)]" role="alert">
          {error}
        </p>
      ) : null}
      <button type="submit" disabled={loading} className="btn-lg btn-primary mt-5 w-full">
        {loading ? "Espera un momento…" : "Entrar"}
      </button>
      <button type="button" onClick={goHome} className="mt-4 block w-full text-center text-base text-[var(--ink-soft)]">
        Volver al inicio
      </button>
    </form>
  );
}

export function DeviceLoginScreen({ mode, title, lead }) {
  return (
    <div className="grid min-h-screen place-items-center bg-[var(--bg)] px-4 py-8 text-[var(--ink)]">
      <div className="card w-full max-w-md p-6 sm:p-8">
        <DeviceLoginForm mode={mode} title={title} lead={lead} />
      </div>
    </div>
  );
}

export function DeviceLoginModal({ mode, title, lead }) {
  return (
    <div className="fixed inset-0 z-[1600] flex items-center justify-center bg-black/45 p-3 backdrop-blur-[1px] sm:p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="menu-login-title"
        className="card max-h-[min(40rem,calc(100svh-1.5rem))] w-full max-w-md overflow-y-auto p-6 sm:p-8"
      >
        <DeviceLoginForm mode={mode} title={title} lead={lead} id="menu-login-title" />
      </div>
    </div>
  );
}
