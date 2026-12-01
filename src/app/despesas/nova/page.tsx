import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { papelDoUtilizador } from "@/lib/dados";
import { hojeEmLisboa } from "@/lib/datas";
import { ShellAdmin } from "../../shell-admin";
import { Formulario } from "./formulario";

export const metadata = { title: "Nova despesa · Patamar" };

export default function NovaDespesa() {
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
      <main className="mx-auto flex w-full max-w-lg flex-1 flex-col gap-5 px-4 pt-4 pb-8 md:px-8">
        <header>
          <h1 className="font-display text-2xl font-semibold">Nova despesa</h1>
        </header>
        <Formulario />
      </main>
    </ShellAdmin>
  );
}
