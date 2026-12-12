"use client";

import { Link, usePathname } from "@/i18n/navigation";

// Enlace del menú: marca la página en la que estás (subrayado y aria-current para lectores de pantalla).
// Mide al menos 44 px de alto (Tarea 14.2). En el menú del móvil ocupa todo el ancho.
export function NavLink({ href, children, inMenu = false }: { href: string; children: React.ReactNode; inMenu?: boolean }) {
  const pathname = usePathname();
  // «Badulakes» sigue marcado dentro de un badulake (pero no en «Crear un badulake», que tiene el suyo).
  const current =
    pathname === href ||
    (href === "/badulakes" && pathname.startsWith("/badulakes/") && pathname !== "/badulakes/nuevo");
  return (
    <Link href={href} aria-current={current ? "page" : undefined} className={`${cls(inMenu)} ${current ? (inMenu ? "bg-lima" : "underline decoration-lima decoration-[3px]") : ""}`}>
      {children}
    </Link>
  );
}

// El mismo enlace sin marcar la página actual. Se enseña un instante mientras se prepara la página
// en las que dependen de la dirección (p. ej. cada badulake), que no se pueden preparar de antemano.
export function PlainNavLink({ href, children, inMenu = false }: { href: string; children: React.ReactNode; inMenu?: boolean }) {
  return <Link href={href} className={cls(inMenu)}>{children}</Link>;
}

const cls = (inMenu: boolean) =>
  inMenu
    ? "flex min-h-11 items-center rounded-xl px-3 hover:bg-lima"
    : "flex min-h-11 items-center rounded px-2 underline-offset-4 hover:underline hover:decoration-lima hover:decoration-2";
