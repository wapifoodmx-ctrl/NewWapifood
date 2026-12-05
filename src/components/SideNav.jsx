"use client";

import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { navModel, roleLabel } from "@/lib/modules";
import { Icon } from "@/components/ui/Icon";
import ThemeToggle from "@/components/ThemeToggle";
import { RestaurantSwitcher } from "@/components/RestaurantSwitcher";

const RAIL_KEY = "wapifood-nav-rail";
const OPEN_KEY = "wapifood-nav-open";
const EMPTY = [];
const NAV_EVENT = "wapifood-nav";

let openCache = { raw: null, value: EMPTY };
// Each page mounts its own shell, so the menu would jump to the top.
let sideScrollTop = 0;

function placeSideScroll(node) {
  if (node.clientHeight < 8) return;
  node.scrollTop = sideScrollTop;
  const active = node.querySelector('.side-sub [aria-current="page"]');
  if (!active) {
    sideScrollTop = node.scrollTop;
    return;
  }
  const box = node.getBoundingClientRect();
  const item = active.getBoundingClientRect();
  if (item.top < box.top) node.scrollTop -= box.top - item.top;
  else if (item.bottom > box.bottom) node.scrollTop += item.bottom - box.bottom;
  sideScrollTop = node.scrollTop;
}

function subscribe(onChange) {
  window.addEventListener("storage", onChange);
  window.addEventListener(NAV_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(NAV_EVENT, onChange);
  };
}

function readRail() {
  try {
    return localStorage.getItem(RAIL_KEY) === "1";
  } catch {
    return false;
  }
}

function readOpen() {
  let raw = "[]";
  try {
    raw = localStorage.getItem(OPEN_KEY) || "[]";
  } catch {
    raw = "[]";
  }
  if (openCache.raw === raw) return openCache.value;
  let value = EMPTY;
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) value = parsed.filter((id) => typeof id === "string");
  } catch {
    value = EMPTY;
  }
  openCache = { raw, value };
  return value;
}

function writeOpen(ids) {
  const raw = JSON.stringify(ids);
  try {
    localStorage.setItem(OPEN_KEY, raw);
  } catch {
    /* storage bloqueado */
  }
  openCache = { raw, value: ids };
  window.dispatchEvent(new Event(NAV_EVENT));
}

function writeRail(on) {
  try {
    localStorage.setItem(RAIL_KEY, on ? "1" : "0");
  } catch {
    /* storage bloqueado */
  }
  window.dispatchEvent(new Event(NAV_EVENT));
}

export function useNavPrefs() {
  const rail = useSyncExternalStore(subscribe, readRail, () => false);
  const open = useSyncExternalStore(subscribe, readOpen, () => EMPTY);
  const toggleRail = useCallback(() => writeRail(!readRail()), []);
  const toggleSection = useCallback((id) => {
    const current = readOpen();
    writeOpen(current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  }, []);
  const ensureSection = useCallback((id) => {
    if (!id) return;
    const current = readOpen();
    if (current.includes(id)) return;
    writeOpen([...current, id]);
  }, []);
  return { rail, open, toggleRail, toggleSection, ensureSection };
}

// Width animates only after the saved rail state has painted, so a reload
// does not play the drawer. `compact` waits until the panel reaches its
// target width so flyouts are not clipped mid-flight. The labeled markup
// stays mounted either way; the drawer itself is a CSS width and opacity.
export function useRailMotion(rail, toggleRail) {
  const slotRef = useRef(null);
  const [live, setLive] = useState(false);
  const [hold, setHold] = useState(false);
  const holdRef = useRef(false);
  const stopRef = useRef(() => {});
  const [, bump] = useState(0);

  useEffect(() => {
    let second = 0;
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => setLive(true));
    });
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
    };
  }, []);

  const release = useCallback(() => {
    holdRef.current = false;
    setHold(false);
    bump((value) => value + 1);
  }, []);

  const toggle = useCallback((event) => {
    stopRef.current();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const slot = event.currentTarget?.closest(".app-side-slot") || slotRef.current;
    if (reduce || !slot) {
      holdRef.current = false;
      setHold(false);
      toggleRail();
      return;
    }
    holdRef.current = true;
    setHold(true);
    const target = readRail() ? 248 : 128;
    const started = performance.now();
    let frame = 0;
    const step = () => {
      const width = slot.getBoundingClientRect().width;
      const elapsed = performance.now() - started;
      const arrived = Math.abs(width - target) <= 1.5;
      if ((arrived && elapsed >= 240) || elapsed >= 700) {
        stopRef.current = () => {};
        release();
        return;
      }
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    stopRef.current = () => cancelAnimationFrame(frame);
    toggleRail();
  }, [release, toggleRail]);

  useEffect(() => () => stopRef.current(), []);

  const moving = holdRef.current || hold;
  return {
    slotRef,
    live,
    settled: !moving,
    compact: moving ? false : rail,
    toggle,
  };
}

export function SideNav({
  role,
  restaurantName,
  pathname,
  rail = false,
  openSections,
  onToggleSection,
  onSearch,
  onSignOut,
  onNavigate,
  homeHref = "/dashboard",
  variant = "dock",
}) {
  const model = navModel(role);
  const scrollRef = useRef(null);
  const activeOpen = [...model.sections, ...(model.more.length ? [{ id: "mas", items: model.more }] : [])].some(
    (section) =>
      openSections.includes(section.id) &&
      section.items.some((item) => pathname === item.href || (item.href !== "/" && pathname.startsWith(`${item.href}/`))),
  );
  const [account, setAccount] = useState(false);
  const [fly, setFly] = useState(null);
  const closeTimer = useRef(null);
  const shortcut = useSyncExternalStore(
    () => () => {},
    () => (/Mac|iPhone|iPad/i.test(navigator.platform || navigator.userAgent) ? "⌘K" : "Ctrl K"),
    () => "Ctrl K",
  );
  const compact = variant === "dock" && rail;
  const initial = (restaurantName || "W").trim().slice(0, 1).toUpperCase();

  useEffect(() => {
    setAccount(false);
    setFly(null);
  }, [rail]);

  useLayoutEffect(() => {
    const node = scrollRef.current;
    if (!node || variant === "sheet" || rail) return undefined;
    if (node.clientHeight < 8) {
      const frame = requestAnimationFrame(() => placeSideScroll(node));
      return () => cancelAnimationFrame(frame);
    }
    placeSideScroll(node);
    return undefined;
  }, [pathname, activeOpen, rail, variant]);

  useEffect(() => {
    const node = scrollRef.current;
    if (!node) return undefined;
    function sync() {
      if (variant !== "sheet" && !rail && node.clientHeight >= 8) sideScrollTop = node.scrollTop;
      const overflow = node.scrollHeight - node.clientHeight > 8;
      const top = node.scrollTop > 6;
      const bottom = node.scrollTop + node.clientHeight < node.scrollHeight - 6;
      let fade = "none";
      if (overflow && top && bottom) fade = "both";
      else if (overflow && top) fade = "top";
      else if (overflow && bottom) fade = "bottom";
      else if (overflow) fade = "bottom";
      node.dataset.fade = fade;
    }
    sync();
    node.addEventListener("scroll", sync, { passive: true });
    const observer = new ResizeObserver(sync);
    observer.observe(node);
    return () => {
      if (variant !== "sheet" && !rail && node.scrollTop > 0) sideScrollTop = node.scrollTop;
      node.removeEventListener("scroll", sync);
      observer.disconnect();
    };
  }, [rail, role, variant]);

  useEffect(() => {
    if (!account && !fly) return undefined;
    function onKey(event) {
      if (event.key === "Escape") {
        setAccount(false);
        setFly(null);
      }
    }
    function onPointer(event) {
      if (!event.target.closest?.(".side-pop, .side-account, .side-fly-btn")) {
        setAccount(false);
        setFly(null);
      }
    }
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, [account, fly]);

  function current(href) {
    return pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
  }

  function openFly(id, node) {
    clearTimeout(closeTimer.current);
    const rect = node.getBoundingClientRect();
    setFly({ id, top: Math.min(rect.top, window.innerHeight - 220), left: rect.right + 8 });
  }

  function scheduleFlyClose() {
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setFly(null), 180);
  }

  function link(item) {
    const on = current(item.href);
    return (
      <Link
        key={`${item.id}-${item.title}`}
        href={item.href}
        aria-current={on ? "page" : undefined}
        data-tour={`nav-${item.id}`}
        className="side-link"
        onClick={() => {
          setFly(null);
          onNavigate?.();
        }}
      >
        <Icon name={item.icon} size={22} />
        <span className="side-label">{item.title}</span>
        <span className="side-tip">{item.title}</span>
      </Link>
    );
  }

  const groups = [
    ...model.sections,
    ...(model.more.length ? [{ id: "mas", label: "Más", icon: "list", items: model.more }] : []),
  ];

  return (
    <div className={`side-frame ${compact ? "is-rail" : ""} ${variant === "sheet" ? "is-sheet" : ""}`}>
      <div className="side-head">
        <Link href={homeHref} className="side-brand" aria-label="Inicio" onClick={onNavigate}>
          <span className="side-mark">
            <img src="/logo2.png" alt="" />
          </span>
          <span className="brand">Wapifood</span>
        </Link>
      </div>

      <button type="button" className="side-link side-search" onClick={onSearch} aria-keyshortcuts="Control+K">
        <Icon name="search" size={22} />
        <span className="side-label">Buscar</span>
        <kbd>{shortcut}</kbd>
        <span className="side-tip">Buscar</span>
      </button>

        {model.pins.length ? (
          <div className="side-pins" aria-label="Lo más usado">
            {model.pins.map((item) => link(item))}
          </div>
        ) : null}

      <div ref={scrollRef} className="side-scroll" data-fade="none">
        {groups.map((section) => {
          const expanded = openSections.includes(section.id);
          const childOn = section.items.some((item) => current(item.href));
          return (
            <div key={section.id} className="side-group">
              <button
                type="button"
                className={`side-link side-section ${childOn ? "has-child" : ""}`}
                aria-expanded={rail ? fly?.id === section.id : expanded}
                aria-haspopup={rail ? "true" : undefined}
                onMouseEnter={rail ? (event) => openFly(section.id, event.currentTarget) : undefined}
                onMouseLeave={rail ? scheduleFlyClose : undefined}
                onFocus={rail ? (event) => openFly(section.id, event.currentTarget) : undefined}
                onClick={rail
                  ? (event) => openFly(section.id, event.currentTarget)
                  : () => onToggleSection(section.id)}
              >
                <Icon name={section.icon} size={22} />
                <span className="side-label">{section.label}</span>
                <Icon name="chevron" size={16} />
                <span className="side-tip">{section.label}</span>
              </button>
              {expanded ? <div className="side-sub">{section.items.map((item) => link(item))}</div> : null}
            </div>
          );
        })}
      </div>

      {compact && fly ? (
        <div
          className="side-pop"
          style={{ top: fly.top, left: fly.left }}
          role="region"
          aria-label={groups.find((section) => section.id === fly.id)?.label}
          onMouseEnter={() => clearTimeout(closeTimer.current)}
          onMouseLeave={scheduleFlyClose}
        >
          <p className="side-pop-title">{groups.find((section) => section.id === fly.id)?.label}</p>
          {groups
            .find((section) => section.id === fly.id)
            ?.items.map((item) => link(item))}
        </div>
      ) : null}

      <div className="side-foot">
        <RestaurantSwitcher className="side-switcher" />
        <div className="side-foot-row">
        <button
          type="button"
          className="side-account"
          data-tour="local"
          aria-expanded={account}
          aria-haspopup="menu"
          aria-label={`${restaurantName || "Tu restaurante"}. Abrir cuenta`}
          onClick={() => setAccount((value) => !value)}
        >
          <span className="side-avatar" aria-hidden="true">
            {initial}
          </span>
          <span className="side-account-text">
            <strong>{restaurantName || "Tu restaurante"}</strong>
            <small>{role ? roleLabel(role) : "Tu cuenta"}</small>
          </span>
        </button>
        <ThemeToggle />
        </div>
        {account ? (
          <div className="side-pop side-account-pop" role="menu" aria-label="Cuenta">
            <p className="side-pop-title">Estás en {restaurantName || "tu restaurante"}</p>
            {compact ? <RestaurantSwitcher /> : null}
            <button type="button" role="menuitem" className="side-link" onClick={onSignOut}>
              <Icon name="close" size={22} />
              <span className="side-label">Salir</span>
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
