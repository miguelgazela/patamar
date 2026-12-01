import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { papelDoUtilizador, resumoDoAdmin } from "@/lib/dados";
import { hojeEmLisboa } from "@/lib/datas";
import { criarClienteServidor } from "@/lib/supabase/server";
import { InicioAdmin } from "./inicio-admin";
import { PortalCondomino } from "./portal-condomino";
import { ShellAdmin } from "./shell-admin";

export const metadata = { title: "Início · Patamar" };

export default function Inicio() {
  return (
    <Suspense fallback={<main role="status" className="mx-auto w-full max-w-md px-4 py-12 text-muted">A carregar…</main>}>
      <ConteudoInicio />
    </Suspense>
  );
}

async function ConteudoInicio() {
  await connection(); // dados por pedido: depende da sessão e da data de hoje
  const hoje = hojeEmLisboa();
  const papel = await papelDoUtilizador(hoje);
  if (papel.tipo === "desconhecido") redirect("/bem-vindo");
  if (papel.tipo === "condomino") return <PortalCondomino condominioId={papel.condominioId} />;

  const supabase = await criarClienteServidor();
  const [r, pessoa] = await Promise.all([
    resumoDoAdmin(papel.condominioId, hoje),
    supabase.from("pessoas").select("nome").eq("id", papel.pessoaId).single(),
  ]);
  const primeiroNome = pessoa.data?.nome?.trim().split(/\s+/)[0];

  return (
    <ShellAdmin condominioId={papel.condominioId} pessoaId={papel.pessoaId}>
      <InicioAdmin r={r} primeiroNome={primeiroNome} />
    </ShellAdmin>
  );
}
