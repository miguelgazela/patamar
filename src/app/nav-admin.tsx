"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icone, Logo, type NomeIcone } from "./icones";

type Item = { href: string; rotulo: string; icone: NomeIcone };

// As quatro tarefas do mês: barra inferior no telemóvel, topo da lateral no desktop.
const PRINCIPAIS: Item[] = [
  { href: "/", rotulo: "Início", icone: "home" },
  { href: "/despesas/nova", rotulo: "Despesa", icone: "cam" },
  { href: "/quotas", rotulo: "Quotas", icone: "coins" },
  { href: "/extrato", rotulo: "Extrato", icone: "bank" },
];

export const SECUNDARIOS: Item[] = [
  { href: "/lembretes", rotulo: "Lembretes de atraso", icone: "mail" },
  { href: "/documentos", rotulo: "Documentos", icone: "file" },
  { href: "/fracoes", rotulo: "Frações", icone: "door" },
  { href: "/condominos", rotulo: "Condóminos", icone: "users" },
  { href: "/definicoes", rotulo: "Definições", icone: "gear" },
  { href: "/conta", rotulo: "Privacidade e dados", icone: "shield" },
];

function ativo(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/");
}

export function NavAdmin({ sair }: { sair: React.ReactNode }) {
  const pathname = usePathname();
  const emSecundario = pathname === "/mais" || SECUNDARIOS.some((i) => ativo(pathname, i.href));

  const base = "relative flex flex-1 flex-col items-center justify-center gap-0.5 min-h-[var(--nav-h)] text-xs font-medium text-muted no-underline md:flex-none md:flex-row md:justify-start md:gap-3 md:min-h-11 md:rounded-md md:px-3 md:text-base";
  const on = "text-brand font-semibold before:absolute before:top-0 before:left-1/4 before:right-1/4 before:h-[3px] before:rounded-b before:bg-brand md:bg-brand-soft md:before:hidden";

  return (
    <nav
      aria-label="Principal"
      data-nav-admin
      className="fixed inset-x-0 bottom-0 z-30 flex border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:sticky md:top-0 md:h-dvh md:w-[248px] md:flex-none md:flex-col md:gap-1 md:border-t-0 md:border-r md:px-3 md:py-6"
    >
      <Link href="/" className="hidden items-center gap-2 px-3 pb-6 font-display text-[22px] font-bold text-blue-700 no-underline md:flex">
        <Logo /> Patamar
      </Link>
      {PRINCIPAIS.map((i) => {
        const a = ativo(pathname, i.href);
        return (
          <Link key={i.href} href={i.href} aria-current={a ? "page" : undefined} className={`${base} ${a ? on : "hover:text-ink md:hover:bg-surface-2"}`}>
            <Icone nome={i.icone} />
            {i.rotulo}
          </Link>
        );
      })}
      <Link href="/mais" aria-current={emSecundario ? "page" : undefined} className={`${base} md:hidden ${emSecundario ? on : ""}`}>
        <Icone nome="menu" />
        Mais
      </Link>

      <hr className="my-3 hidden border-line md:block" />
      {SECUNDARIOS.map((i) => {
        const a = ativo(pathname, i.href);
        return (
          <Link key={i.href} href={i.href} aria-current={a ? "page" : undefined} className={`hidden min-h-11 items-center gap-3 rounded-md px-3 text-[15px] no-underline md:flex ${a ? "bg-brand-soft font-semibold text-brand" : "text-muted hover:bg-surface-2 hover:text-ink"}`}>
            <Icone nome={i.icone} className="size-5" />
            {i.rotulo}
          </Link>
        );
      })}
      <div className="mt-auto hidden md:block">{sair}</div>
    </nav>
  );
}
