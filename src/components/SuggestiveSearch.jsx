"use client";

import { useEffect, useState } from "react";

/** Pantallas que el buscador abre. */
export const SEARCH_HINTS = [
  "Punto de venta",
  "Cocina",
  "Productos",
  "Mesas",
  "Tickets",
  "Inventario",
  "Reportes",
  "Pantallas",
];

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduced(media.matches);
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);
  return reduced;
}

/** Escribe y borra una sugerencia. Sin movimiento, deja la primera quieta. */
export function SuggestiveText({ suggestions, cursor = true }) {
  const reduced = useReducedMotion();
  const list = suggestions.length ? suggestions : ["Buscar"];
  const [index, setIndex] = useState(0);
  const [count, setCount] = useState(0);
  const [phase, setPhase] = useState("type");
  const text = list[index % list.length];

  useEffect(() => {
    if (reduced) return undefined;
    let delay = 42;
    let tick = () => setCount((value) => value + 1);
    if (phase === "type" && count >= text.length) {
      if (list.length < 2) return undefined;
      delay = 1400;
      tick = () => setPhase("delete");
    } else if (phase === "delete" && count > 0) {
      delay = 24;
      tick = () => setCount((value) => value - 1);
    } else if (phase === "delete") {
      delay = 24;
      tick = () => {
        setIndex((value) => (value + 1) % list.length);
        setPhase("type");
      };
    }
    const timer = window.setTimeout(tick, delay);
    return () => window.clearTimeout(timer);
  }, [phase, count, text, reduced, list.length]);

  const shown = reduced ? list[0] : text.slice(0, count);
  return (
    <span className="suggest-text">
      {shown}
      {cursor && !reduced ? <span className="suggest-caret" /> : null}
    </span>
  );
}
