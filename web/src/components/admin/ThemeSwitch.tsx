"use client";

// The Admin Portal's theme switch in the top bar: Light, Dark or System
// (follow the device). The choice is remembered in this browser.
import { Check, Monitor, Moon, Sun, type LucideIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { AdminTheme } from "@/lib/adminTheme";
import { useAdminTheme } from "./useAdminTheme";

const OPTIONS: { value: AdminTheme; label: string; icon: LucideIcon }[] = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
];

export function ThemeSwitch() {
  const { theme, setTheme } = useAdminTheme();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const current = OPTIONS.find((o) => o.value === theme) ?? OPTIONS[2]!;

  // Close on a click outside or Escape
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={box} className="relative">
      <button
        type="button"
        aria-label={`Theme: ${current.label}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full bg-surface text-ink shadow-[inset_0_0_0_1px_var(--color-line)] hover:bg-soft"
      >
        <current.icon aria-hidden className="size-[18px]" strokeWidth={1.8} />
      </button>
      {open ? (
        <div
          role="menu"
          aria-label="Theme"
          className="absolute top-[calc(100%+8px)] right-0 z-40 w-44 rounded-2xl bg-surface p-1.5 shadow-[0_12px_32px_rgba(16,35,11,0.18),inset_0_0_0_1px_var(--color-line)]"
        >
          {OPTIONS.map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              type="button"
              role="menuitemradio"
              aria-checked={theme === value}
              onClick={() => {
                setTheme(value);
                setOpen(false);
              }}
              className="flex min-h-10 w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 text-left text-[13.5px] text-ink hover:bg-soft"
            >
              <Icon aria-hidden className="size-4 text-muted" strokeWidth={1.9} />
              <span className="flex-1">{label}</span>
              {theme === value ? <Check aria-hidden className="size-4 text-forest" strokeWidth={2.25} /> : null}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
