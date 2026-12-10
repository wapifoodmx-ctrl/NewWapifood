"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";

const ENTRIES = [
  { href: "/login", icon: "register", title: "Sistema", text: "Caja, cocina, carta y el día del local." },
  { href: "/kiosko", icon: "tablet", title: "Kiosko", text: "El cliente pide en el local, sin ver el resto." },
  { href: "/menu", icon: "qr", title: "Menú para clientes", text: "Piden en su mesa. Cocina recibe el número." },
  { href: "/pantallas", icon: "screen", title: "Pantallas", text: "Tus productos en bucle, para la televisión." },
];

export function EntryMenu() {
  const [open, setOpen] = useState(false);
  const [box, setBox] = useState(null);
  const rootRef = useRef(null);
  const panelId = useId();

  function place() {
    const header = rootRef.current?.closest("header");
    const rect = header?.getBoundingClientRect();
    if (!rect) return;
    const width = Math.min(352, rect.width);
    setBox({ top: rect.bottom + 8, left: rect.right - width, width });
  }

  useEffect(() => {
    if (!open) return undefined;
    place();
    function onPointer(event) {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    }
    function onKey(event) {
      if (event.key === "Escape") setOpen(false);
    }
    function onScroll() {
      setOpen(false);
    }
    window.addEventListener("resize", place);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="entry-menu" ref={rootRef}>
      <button
        type="button"
        className="btn btn-ghost inline-flex items-center justify-center"
        aria-expanded={open}
        aria-haspopup="menu"
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
      >
        Entrar
      </button>
      {open ? (
        <div
          id={panelId}
          className="entry-menu-panel"
          role="menu"
          aria-label="Entradas"
          style={box ? { top: box.top, left: box.left, width: box.width } : undefined}
        >
          {ENTRIES.map((entry) => (
            <Link
              key={entry.href}
              href={entry.href}
              role="menuitem"
              className="entry-menu-item"
              onClick={() => setOpen(false)}
            >
              <span className="entry-menu-icon">
                <Icon name={entry.icon} size={22} />
              </span>
              <span>
                <strong>{entry.title}</strong>
                <small>{entry.text}</small>
              </span>
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  );
}
