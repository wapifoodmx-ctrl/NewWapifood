"use client";

import { useEffect, useState } from "react";
import { AIChatCard } from "@/components/AIChatCard";
import { startTour } from "@/components/tours/TourGuide";
import { HELP_SUGGESTIONS, answerHelp } from "@/lib/helpAnswers";

export function HelpChat({ lift = "" }) {
  const [open, setOpen] = useState(false);
  const [tools, setTools] = useState(false);

  useEffect(() => {
    function openHelp() {
      setTools(true);
      setOpen(true);
    }
    function onTools(event) {
      const next = Boolean(event.detail?.open);
      setTools(next);
      if (!next && window.matchMedia("(max-width: 767px)").matches) setOpen(false);
    }
    window.addEventListener("wapifood-open-help", openHelp);
    window.addEventListener("wapifood-help-tools", onTools);
    return () => {
      window.removeEventListener("wapifood-open-help", openHelp);
      window.removeEventListener("wapifood-help-tools", onTools);
    };
  }, []);

  function toggleTools() {
    setTools((value) => !value);
    setOpen(false);
  }

  return (
    <div className={`help-dock fixed ${lift === "high" ? "help-dock-high" : ""}`}>
      {open ? (
        <div className="mb-2 h-[420px] w-[min(100vw-2rem,22rem)]">
          <AIChatCard
            title="Ayuda"
            subtitle="Reglas de la caja, la cocina, la carta y el plan."
            greeting="¿En qué te ayudo?"
            prompt={HELP_SUGGESTIONS[0]}
            prompts={HELP_SUGGESTIONS}
            autoType
            placeholder="Escribe tu pregunta…"
            onSend={(q) => answerHelp(q)}
            onReset={() => setOpen(false)}
          />
        </div>
      ) : null}
      <div className="flex items-center justify-end gap-2">
        <div className={tools ? "flex gap-2" : "hidden gap-2 md:flex"}>
          <button
            type="button"
            data-tour="ayuda"
            className="h-12 rounded-[3px] bg-[var(--color-onyx-warm)] px-4 text-xs font-semibold uppercase text-[var(--color-parchment)]"
            onClick={() => setOpen((v) => !v)}
          >
            Ayuda
          </button>
          <button
            type="button"
            className="h-12 rounded-[3px] border border-[var(--border)] bg-[var(--surface)] px-4 text-sm font-bold text-[var(--ink)]"
            onClick={() => startTour(undefined, { force: true })}
          >
            Ver guía
          </button>
        </div>
        <button
          type="button"
          data-tour={tools ? undefined : "ayuda"}
          className="icon-btn inline-flex shrink-0 items-center justify-center border border-[var(--color-line)] bg-[var(--color-paper)] text-[1.35rem] leading-none text-[var(--ink)] md:hidden"
          aria-label={tools ? "Ocultar ayuda y guía" : "Ayuda y guía"}
          aria-expanded={tools}
          onClick={toggleTools}
        >
          ?
        </button>
      </div>
    </div>
  );
}
