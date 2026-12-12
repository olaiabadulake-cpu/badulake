"use client";

import { useEffect, useRef } from "react";

// Menú del móvil (Tarea 14.2, D-056): un botón «Menú» que despliega los mismos enlaces que en el ordenador.
// Es un <details> (funciona aunque falle JavaScript); se cierra al elegir un enlace, con Escape o al pulsar fuera.
export function MobileMenu({ label, navLabel, children }: { label: string; navLabel: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && el.open) {
        el.open = false;
        el.querySelector("summary")?.focus();
      }
    };
    // Se cierra al pulsar fuera o al elegir un enlace (la página cambia sin recargar).
    const onClick = (e: MouseEvent) => {
      const target = e.target as Element;
      if (el.open && (!el.contains(target) || target.closest("nav a"))) el.open = false;
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
    };
  }, []);

  return (
    <details ref={ref} className="menu-movil relative sm:hidden">
      <summary className="boton-2 !min-h-11 !px-4 !text-base list-none [&::-webkit-details-marker]:hidden">
        <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
        <span className="ml-2">{label}</span>
      </summary>
      <nav aria-label={navLabel} className="absolute right-0 z-20 mt-2 w-64 max-w-[calc(100vw-2rem)] sobre-papel rounded-2xl border-4 border-white bg-papel p-2 shadow-lg">
        <ul className="flex flex-col font-semibold">{children}</ul>
      </nav>
    </details>
  );
}
