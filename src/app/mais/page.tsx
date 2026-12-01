import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { redirect } from "next/navigation";
import { papelDoUtilizador } from "@/lib/dados";
import { hojeEmLisboa } from "@/lib/datas";
import { sair } from "../entrar/actions";
import { Icone } from "../icones";
import { SECUNDARIOS } from "../nav-admin";
import { ShellAdmin } from "../shell-admin";

export const metadata = { title: "Mais · Patamar" };

export default function Mais() {
  return (
    <Suspense fallback={<main role="status" className="mx-auto w-full max-w-md px-4 py-12 text-muted">A carregar…</main>}>
      <Conteudo />
    </Suspense>
  );
}

async function Conteudo() {
  await connection();
  const papel = await papelDoUtilizador(hojeEmLisboa());
  if (papel.tipo !== "administrador") redirect("/");

  return (
    <ShellAdmin condominioId={papel.condominioId} pessoaId={papel.pessoaId}>
      <main className="mx-auto flex w-full max-w-lg flex-1 flex-col gap-4 px-4 pt-4 pb-8">
        <h1 className="font-display text-[28px] font-semibold">Mais</h1>
        <ul className="divide-y divide-line rounded-[20px] border border-line bg-surface px-4 shadow-[var(--shadow-1)]">
          {SECUNDARIOS.map((i) => (
            <li key={i.href}>
              <Link href={i.href} className="flex min-h-14 items-center gap-3 text-ink no-underline">
                <span className="grid size-10 flex-none place-items-center rounded-sm bg-brand-soft text-blue-700"><Icone nome={i.icone} /></span>
                <span className="flex-1 font-medium">{i.rotulo}</span>
                <Icone nome="chev" className="size-5 text-muted" />
              </Link>
            </li>
          ))}
        </ul>
        <form action={sair}>
          <button className="flex min-h-11 w-full items-center justify-center gap-2 rounded-md border border-line-strong bg-surface font-semibold text-ink hover:bg-surface-2">
            <Icone nome="out" className="size-5" /> Sair
          </button>
        </form>
      </main>
    </ShellAdmin>
  );
}
