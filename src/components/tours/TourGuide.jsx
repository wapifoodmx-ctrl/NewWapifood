"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { driver } from "driver.js";
import "driver.js/dist/driver.css";
import { createClient } from "@/lib/supabase/client";
import { TOURS, screenFlag, shouldAutoShowTour, tourAdvanceLabel, tourBlockedLocally, tourForPath, tourSeenStorageKey, tourStepHint, withTourSeen } from "@/lib/tours";
import { fitTourPopover, pickTourElement, popoverSide } from "@/lib/tourTarget";

const sessionSeen = new Set();

function browserStorage() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

async function currentUserId() {
  const supabase = createClient();
  const { data } = await supabase.auth.getUser();
  return data.user?.id || "";
}

function blockedOnDevice(userId, ids) {
  if (!userId) return false;
  if (ids.some((id) => id && sessionSeen.has(`${userId}:${id}`))) return true;
  const storage = browserStorage();
  if (!storage) return false;
  try {
    return tourBlockedLocally(storage.getItem(tourSeenStorageKey(userId)), ids);
  } catch {
    return false;
  }
}

function markSeen(userId, ids) {
  for (const id of ids) {
    if (!id || !userId) continue;
    sessionSeen.add(`${userId}:${id}`);
  }
  const storage = browserStorage();
  if (!storage || !userId) return;
  const key = tourSeenStorageKey(userId);
  try {
    storage.setItem(key, withTourSeen(storage.getItem(key), ids));
  } catch {
    // Modo privado: la base sigue siendo el respaldo.
  }
}

function remember(userId, tourId) {
  if (!userId || !tourId) return;
  createClient().from("user_tour_seen").upsert(
    { user_id: userId, tour_id: tourId, seen_at: new Date().toISOString() },
    { onConflict: "user_id,tour_id" },
  );
}

async function seenIds(userId, ids) {
  if (!userId || !ids.length) return new Set();
  const { data, error } = await createClient()
    .from("user_tour_seen")
    .select("tour_id")
    .eq("user_id", userId)
    .in("tour_id", ids);
  if (error) return new Set();
  return new Set((data || []).map((row) => row.tour_id));
}

function placeCard(popover) {
  const card = popover?.wrapper;
  if (!card) return;
  const viewport = window.visualViewport;
  const width = viewport?.width || window.innerWidth;
  const height = viewport?.height || window.innerHeight;
  card.style.maxWidth = `${Math.max(160, width - 16)}px`;
  const placed = fitTourPopover(card, {
    width,
    height,
    bottomReserve: width < 1024 ? 88 : 0,
  });
  card.style.left = `${placed.left}px`;
  card.style.top = `${placed.top}px`;
  card.style.right = "auto";
  card.style.bottom = "auto";
}

export function startTour(tourId, { force = false } = {}) {
  window.dispatchEvent(new CustomEvent("wapifood-tour", { detail: { tourId, force } }));
}

export function TourGuide({ role }) {
  const pathname = usePathname();

  useEffect(() => {
    let active = null;
    let cancelled = false;
    let unlisten = () => {};

    async function run(tourId, force) {
      const tour = TOURS[tourId];
      if (!tour || !tour.roles.includes(role || "owner")) return;
      const flag = screenFlag(pathname);
      const ids = [flag, tourId].filter(Boolean);
      let userId = "";
      if (!force) {
        userId = await currentUserId();
        if (cancelled || !userId) return;
        if (blockedOnDevice(userId, ids)) return;
        const seen = await seenIds(userId, ids);
        if (cancelled || blockedOnDevice(userId, ids)) return;
        const screenSeen = flag ? seen.has(flag) : false;
        const tourSeen = seen.has(tourId);
        if (!shouldAutoShowTour(screenSeen, tourSeen)) {
          markSeen(userId, ids);
          return;
        }
      }
      if (cancelled) return;

      const steps = tour.steps.map((step, index) => {
        const element = () => pickTourElement(step.tour);
        const sample = element();
        const last = index === tour.steps.length - 1;
        return {
          element,
          // Sin `instruction`: en driver 1.14 eso bloquea Siguiente hasta que
          // el toque cae en el hueco, y en varios teléfonos ese toque no cae.
          // La espera global hacía lo mismo: apagaba Atrás y Siguiente mientras
          // buscaba el blanco. En el teléfono el menú no está y el paso se quedaba así.
          disableActiveInteraction: !step.interactive,
          advanceOn: step.interactive ? "click" : undefined,
          waitForElement: step.wait ? 1200 : 0,
          waitForRemovedElement: 0,
          popover: {
            title: step.title,
            description: tourStepHint(step.text, { interactive: step.interactive, last }),
            side: sample ? popoverSide(sample.getBoundingClientRect(), {
              width: window.innerWidth,
              height: window.visualViewport?.height || window.innerHeight,
            }) : "bottom",
            align: "center",
          },
        };
      });

      active?.destroy();
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const guide = driver({
        animate: !reduce,
        smoothScroll: false,
        overlayOpacity: 0.45,
        stagePadding: 10,
        stageRadius: 16,
        popoverOffset: 12,
        showProgress: true,
        progressText: "Paso {{current}} de {{total}}",
        nextBtnText: "Siguiente",
        prevBtnText: "Atrás",
        doneBtnText: "Listo",
        closeBtnLabel: "Saltar",
        allowClose: true,
        // Un toque en lo oscuro no cierra: en el teléfono se iba y quedaba marcada como vista.
        overlayClickBehavior: "none",
        popoverClass: "wf-tour",
        onDestroyed: () => {
          if (tour.steps.some((step) => step.tour === "ayuda")) {
            window.dispatchEvent(new CustomEvent("wapifood-help-tools", { detail: { open: false } }));
          }
        },
        onInteraction: (_element, step, opts) => {
          if (opts.event?.type !== "click" || opts.region === "popover") return;
          if (opts.region === "element" && step?.advanceOn) return;
          const label = tourAdvanceLabel(Boolean(opts.driver.isLastStep()));
          opts.driver.nudge(
            opts.region === "element"
              ? `Toca ${label} para seguir.`
              : `Toca la zona iluminada, o ${label}.`,
          );
          return false;
        },
        onPopoverPositioned: (popover) => {
          placeCard(popover);
        },
        steps,
      });
      active = guide;
      const refresh = () => {
        if (guide.isActive()) guide.refresh();
      };
      window.visualViewport?.addEventListener("resize", refresh);
      window.visualViewport?.addEventListener("scroll", refresh);
      window.addEventListener("orientationchange", refresh);
      unlisten = () => {
        window.visualViewport?.removeEventListener("resize", refresh);
        window.visualViewport?.removeEventListener("scroll", refresh);
        window.removeEventListener("orientationchange", refresh);
      };
      if (tour.steps.some((step) => step.tour === "ayuda")) {
        window.dispatchEvent(new CustomEvent("wapifood-help-tools", { detail: { open: true } }));
        await new Promise((resolve) => {
          window.requestAnimationFrame(() => window.requestAnimationFrame(resolve));
        });
        if (cancelled) return;
      }
      if (!userId) userId = await currentUserId();
      if (cancelled) return;
      markSeen(userId, ids);
      for (const id of ids) remember(userId, id);
      guide.drive();
    }

    function onAsk(event) {
      const tourId = event.detail?.tourId || tourForPath(pathname, role);
      if (tourId) run(tourId, Boolean(event.detail?.force));
    }

    const timer = window.setTimeout(() => {
      const tourId = tourForPath(pathname, role);
      if (tourId) run(tourId, false);
    }, 700);

    window.addEventListener("wapifood-tour", onAsk);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      window.removeEventListener("wapifood-tour", onAsk);
      unlisten();
      active?.destroy();
    };
  }, [pathname, role]);

  return null;
}
