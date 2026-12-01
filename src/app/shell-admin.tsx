import Link from "next/link";
import { criarClienteServidor } from "@/lib/supabase/server";
import { sair } from "./entrar/actions";
import { Icone, Logo } from "./icones";
import { NavAdmin } from "./nav-admin";

/**
 * Moldura das páginas do administrador (design "Azulejo"):
 * telemóvel = barra de topo + navegação inferior; desktop (≥ md) = navegação lateral.
 */
export async function ShellAdmin({ condominioId, pessoaId, children }: { condominioId: string; pessoaId: string; children: React.ReactNode }) {
  const supabase = await criarClienteServidor();
  const [cond, pessoa] = await Promise.all([
    supabase.from("condominios").select("nome").eq("id", condominioId).single(),
    supabase.from("pessoas").select("nome").eq("id", pessoaId).single(),
  ]);
  return <MolduraAdmin condominio={cond.data?.nome ?? ""} administrador={pessoa.data?.nome}>{children}</MolduraAdmin>;
}

/** A moldura em si, sem acesso a dados. */
export function MolduraAdmin({ condominio, administrador, children }: { condominio: string; administrador?: string; children: React.ReactNode }) {
  const botaoSair = (
    <form action={sair}>
      <button className="flex min-h-11 w-full items-center gap-3 rounded-md px-3 text-[15px] text-muted hover:bg-surface-2 hover:text-ink">
        <Icone nome="out" className="size-5" /> Sair
      </button>
    </form>
  );

  return (
    <div className="flex w-full flex-1 flex-col md:flex-row">
      <NavAdmin sair={botaoSair} />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-line bg-paper/95 px-4 py-3 backdrop-blur md:static md:border-b-0 md:bg-transparent md:px-8 md:pt-6 md:pb-0">
          <Link href="/" className="flex items-center gap-2 font-display text-lg font-bold text-blue-700 no-underline md:hidden">
            <Logo className="size-[26px]" /> Patamar
          </Link>
          <div className="ml-auto text-right text-xs leading-tight text-muted">
            <b className="block text-[13px] font-semibold text-ink">{condominio}</b>
            Administrador{administrador ? ` · ${administrador}` : ""}
          </div>
        </header>
        {children}
      </div>
    </div>
  );
}
