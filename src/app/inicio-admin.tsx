import Link from "next/link";
import type { ResumoAdmin } from "@/lib/dados";
import { formatarData, nomeDoMes } from "@/lib/datas";
import { formatarEuros } from "@/lib/money";
import { Icone, type NomeIcone } from "./icones";

const CATEGORIAS: Record<string, { nome: string; icone: NomeIcone }> = {
  luz: { nome: "Luz", icone: "bolt" },
  agua: { nome: "Água", icone: "drop" },
  limpeza: { nome: "Limpeza", icone: "broom" },
  elevador: { nome: "Elevador", icone: "receipt" },
  seguro: { nome: "Seguro", icone: "shield" },
  manutencao: { nome: "Manutenção", icone: "gear" },
  administracao: { nome: "Administração", icone: "file" },
  outro: { nome: "Outro", icone: "receipt" },
};

const cartao = "rounded-[20px] border border-line bg-surface p-4 shadow-[var(--shadow-1)] md:p-5";
const eyebrow = "text-[11px] font-semibold uppercase tracking-[.06em] text-muted";
const btnS = "inline-flex min-h-9 items-center justify-center rounded-md border px-3 text-[13px] font-semibold no-underline";
const btnPrim = `${btnS} border-brand bg-brand text-on-brand hover:bg-brand-hover`;
const btnSec = `${btnS} border-line-strong bg-surface text-ink hover:bg-surface-2`;

function saudacao(agora = new Date()) {
  const h = Number(new Intl.DateTimeFormat("pt-PT", { timeZone: "Europe/Lisbon", hour: "numeric", hourCycle: "h23" }).format(agora));
  return h < 6 ? "Boa noite" : h < 13 ? "Bom dia" : h < 20 ? "Boa tarde" : "Boa noite";
}

function diaDeHoje(agora = new Date()) {
  return new Intl.DateTimeFormat("pt-PT", { timeZone: "Europe/Lisbon", day: "numeric", month: "long" }).format(agora);
}

/** Início do administrador (design "Azulejo"): só apresentação, sem acesso a dados. */
export function InicioAdmin({ r, primeiroNome }: { r: ResumoAdmin; primeiroNome?: string }) {
  const passos = [
    { feito: !!(r.condominio.nif && r.condominio.iban), titulo: "Dados do condomínio", detalhe: "Nome, morada, NIF e IBAN", href: "/definicoes" },
    { feito: r.fracoesTotal > 0, titulo: "Adicionar as frações", detalhe: "Identificação, tipo e permilagem", href: "/fracoes" },
    { feito: r.condominio.valor_quota_cent > 0, titulo: "Definir a quota", detalhe: "Igual para todos ou pela permilagem", href: "/definicoes" },
    { feito: r.condominosTotal > 0, titulo: "Convidar os condóminos", detalhe: "Entram com um código por email, sem password", href: "/condominos" },
  ];
  const emConfiguracao = passos.some((p) => !p.feito);
  const predioVazio = r.fracoesTotal === 0;

  return (
    <main className="mx-auto flex w-full max-w-[var(--content-max)] flex-1 flex-col gap-4 px-4 pt-4 pb-8 md:gap-6 md:px-8 md:pt-2">
      <div>
        <p className={eyebrow}>{diaDeHoje()}</p>
        <h1 className="font-display text-[28px] font-semibold leading-tight tracking-tight md:text-[30px]">
          {predioVazio ? `Olá${primeiroNome ? `, ${primeiroNome}` : ""}` : `${saudacao()}${primeiroNome ? `, ${primeiroNome}` : ""}`}
        </h1>
        {predioVazio && <p className="mt-1 text-muted">Vamos pôr o prédio a funcionar. São 4 passos e demora cerca de 15 minutos.</p>}
      </div>

      {emConfiguracao && <Configuracao passos={passos} />}

      {!predioVazio && (
        <div className="grid gap-4 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] md:gap-5">
          <div className="flex flex-col gap-4">
            <Saldo r={r} />
            <div className="md:hidden">
              <AlertaAtraso r={r} />
            </div>
            <ParaFazer r={r} />
            <div className="md:hidden">
              <QuotasDoMes r={r} />
            </div>
            <UltimasDespesas r={r} />
          </div>
          <div className="hidden flex-col gap-4 md:flex">
            <QuotasDoMes r={r} />
            <AlertaAtraso r={r} />
            <FundoReserva r={r} />
          </div>
        </div>
      )}
    </main>
  );
}

function Configuracao({ passos }: { passos: { feito: boolean; titulo: string; detalhe: string; href: string }[] }) {
  const feitos = passos.filter((p) => p.feito).length;
  const seguinte = passos.findIndex((p) => !p.feito);
  return (
    <section aria-labelledby="config-titulo" className={cartao}>
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="config-titulo" className="font-display text-xl font-semibold">
          Configurar o prédio
        </h2>
        <span className="text-[13px] text-muted">
          {feitos} de {passos.length}
        </span>
      </div>
      <div
        className="mt-3 h-2.5 overflow-hidden rounded-full border border-line bg-surface-2"
        role="progressbar"
        aria-label="Configuração do prédio"
        aria-valuenow={feitos}
        aria-valuemin={0}
        aria-valuemax={passos.length}
      >
        <div className="h-full bg-brand" style={{ width: `${(feitos / passos.length) * 100}%` }} />
      </div>
      <ol className="mt-2 divide-y divide-line">
        {passos.map((p, i) => (
          <li key={p.titulo} className="flex min-h-14 items-center gap-3 py-2.5">
            <span className={`grid size-10 flex-none place-items-center rounded-sm font-bold ${p.feito ? "bg-ok-bg text-ok-ink" : "bg-brand-soft text-blue-700"}`}>
              {p.feito ? <Icone nome="check" /> : i + 1}
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-medium">{p.titulo}</p>
              <p className="text-[13px] text-muted">{p.detalhe}</p>
            </div>
            {p.feito ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-ok-bg py-0.5 pr-2.5 pl-2 text-xs font-semibold text-ok-ink">
                <span className="size-2 rounded-full bg-current" />
                Feito
              </span>
            ) : (
              <Link href={p.href} className={i === seguinte ? btnPrim : btnSec}>
                {i === seguinte ? "Começar" : "Abrir"}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}

function Saldo({ r }: { r: ResumoAdmin }) {
  return (
    <section
      aria-label="Saldo do condomínio"
      className="rounded-[20px] bg-blue-600 p-4 text-white md:p-5"
      style={{ backgroundImage: "radial-gradient(circle at 100% 0,rgba(255,255,255,.12) 0 90px,transparent 91px),radial-gradient(circle at 100% 0,rgba(255,255,255,.07) 0 150px,transparent 151px)" }}
    >
      <p className="text-[11px] font-semibold uppercase tracking-[.06em] text-blue-100">Saldo do condomínio</p>
      <p className="mt-2 font-display text-[36px] font-semibold leading-none tracking-tight tabular-nums md:text-[44px]">{formatarEuros(r.contas.saldoCent)}</p>
      <dl className="mt-4 flex gap-4 border-t border-white/25 pt-3">
        <div className="flex-1">
          <dt className="text-[13px] text-blue-100">Conta corrente</dt>
          <dd className="font-semibold tabular-nums">{formatarEuros(r.contas.saldoCorrenteCent)}</dd>
        </div>
        <div className="flex-1">
          <dt className="text-[13px] text-blue-100">Fundo de reserva</dt>
          <dd className="font-semibold tabular-nums">{formatarEuros(r.contas.fundoReservaCent)}</dd>
        </div>
      </dl>
    </section>
  );
}

function AlertaAtraso({ r }: { r: ResumoAdmin }) {
  const a = r.atrasos[0];
  if (!a) return null;
  const excedido = a.diasParaPrazo < 0;
  const outros = r.atrasos.length - 1;
  return (
    <Link href="/lembretes" className={`flex gap-3 rounded-md border p-3.5 text-sm no-underline ${excedido ? "border-[#EDB9AF] bg-bad-bg text-bad-ink" : "border-[#E9CD9B] bg-warn-bg text-warn-ink"}`}>
      <Icone nome="alert" />
      <div>
        <b className="block">
          {a.identificacao}: {a.diasEmAtraso} {a.diasEmAtraso === 1 ? "dia" : "dias"} em incumprimento
        </b>
        <span className="text-[13px]">
          {excedido ? "Passou o prazo de 90 dias para a cobrança judicial." : `Faltam ${a.diasParaPrazo} ${a.diasParaPrazo === 1 ? "dia" : "dias"} para o prazo de cobrança judicial (90 dias).`} Em
          dívida: {formatarEuros(a.emDividaCent)}.{outros > 0 && ` E mais ${outros} ${outros === 1 ? "fração" : "frações"} em atraso.`}
        </span>
      </div>
    </Link>
  );
}

function ParaFazer({ r }: { r: ResumoAdmin }) {
  const mes = nomeDoMes(r.mes).split(" ")[0];
  const porPagar = r.mesAtual.fracoesTotal - r.mesAtual.fracoesPagas;
  const tarefas: { icone: NomeIcone; titulo: string; detalhe: string; href: string; acao: string }[] = [];
  if (r.mesAtual.fracoesTotal === 0)
    tarefas.push({ icone: "coins", titulo: `Gerar as quotas de ${mes}`, detalhe: `${r.fracoesTotal} ${r.fracoesTotal === 1 ? "fração" : "frações"}`, href: "/quotas", acao: "Gerar" });
  if (porPagar > 0)
    tarefas.push({
      icone: "bank",
      titulo: "Importar o extrato do banco",
      detalhe: `${porPagar} ${porPagar === 1 ? "fração ainda não pagou" : "frações ainda não pagaram"} ${mes}`,
      href: "/extrato",
      acao: "Importar",
    });
  if (r.atrasos.length > 0)
    tarefas.push({
      icone: "mail",
      titulo: "Enviar lembretes de atraso",
      detalhe: `${r.atrasos.length} ${r.atrasos.length === 1 ? "fração com quotas" : "frações com quotas"} em atraso`,
      href: "/lembretes",
      acao: "Enviar",
    });

  return (
    <section aria-labelledby="fazer-titulo" className={cartao}>
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="fazer-titulo" className="font-display text-xl font-semibold">
          Para fazer
        </h2>
        {tarefas.length > 0 && (
          <span className="text-[13px] text-muted">
            {tarefas.length} {tarefas.length === 1 ? "tarefa" : "tarefas"}
          </span>
        )}
      </div>
      {tarefas.length === 0 ? (
        <div className="flex min-h-14 items-center gap-3 pt-2.5">
          <span className="grid size-10 flex-none place-items-center rounded-sm bg-ok-bg text-ok-ink">
            <Icone nome="check" />
          </span>
          <p className="text-muted">Está tudo em dia.</p>
        </div>
      ) : (
        <ul className="divide-y divide-line">
          {tarefas.map((t, i) => (
            <li key={t.titulo} className="flex min-h-14 items-center gap-3 py-2.5">
              <span className="grid size-10 flex-none place-items-center rounded-sm bg-brand-soft text-blue-700">
                <Icone nome={t.icone} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-medium">{t.titulo}</p>
                <p className="text-[13px] text-muted">{t.detalhe}</p>
              </div>
              <Link href={t.href} className={i === 0 ? btnPrim : btnSec}>
                {t.acao}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function QuotasDoMes({ r }: { r: ResumoAdmin }) {
  const { emitidoCent, pagoCent, fracoesPagas, fracoesTotal } = r.mesAtual;
  const pct = emitidoCent ? Math.round((pagoCent / emitidoCent) * 100) : 0;
  return (
    <Link href="/quotas" className={`${cartao} block text-ink no-underline hover:border-line-strong`}>
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-display text-xl font-semibold">Quotas de {nomeDoMes(r.mes).split(" ")[0]}</h2>
        {fracoesTotal > 0 && (
          <span className="text-[13px] font-semibold tabular-nums whitespace-nowrap">
            {formatarEuros(pagoCent)} / {formatarEuros(emitidoCent)}
          </span>
        )}
      </div>
      {fracoesTotal === 0 ? (
        <p className="mt-2 text-[13px] text-muted">Ainda não foram geradas.</p>
      ) : (
        <>
          <div
            className="mt-2.5 mb-1.5 h-2.5 overflow-hidden rounded-full border border-line bg-surface-2"
            role="progressbar"
            aria-label="Quotas do mês recebidas"
            aria-valuenow={pct}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div className="h-full bg-ok" style={{ width: `${pct}%` }} />
          </div>
          <p className="text-[13px] text-muted">
            {fracoesPagas} de {fracoesTotal} {fracoesTotal === 1 ? "fração pagou" : "frações pagaram"}
          </p>
        </>
      )}
    </Link>
  );
}

function FundoReserva({ r }: { r: ResumoAdmin }) {
  return (
    <section className="rounded-[20px] border border-line bg-surface-2 p-4 md:p-5">
      <h2 className="font-display text-lg font-semibold">Fundo de reserva</h2>
      <p className="mt-1 text-[13px] text-muted">{Number(r.condominio.fundo_reserva_pct).toLocaleString("pt-PT")}% de cada quota, separado das despesas correntes.</p>
      <p className="mt-2 font-display text-2xl font-semibold tabular-nums">{formatarEuros(r.contas.fundoReservaCent)}</p>
    </section>
  );
}

function UltimasDespesas({ r }: { r: ResumoAdmin }) {
  return (
    <section aria-labelledby="despesas-titulo" className={cartao}>
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="despesas-titulo" className="font-display text-xl font-semibold">
          Últimas despesas
        </h2>
        <Link href="/despesas/nova" className="text-[13px] font-semibold text-brand">
          Nova despesa
        </Link>
      </div>
      {r.despesasRecentes.length === 0 ? (
        <div className="flex min-h-14 items-center gap-3 pt-2.5">
          <span className="grid size-10 flex-none place-items-center rounded-sm bg-brand-soft text-blue-700">
            <Icone nome="cam" />
          </span>
          <p className="flex-1 text-[13px] text-muted">Ainda não há despesas. Tire uma fotografia à primeira fatura e a app lê o resto.</p>
          <Link href="/despesas/nova" className={btnPrim}>
            Fotografar
          </Link>
        </div>
      ) : (
        <ul className="divide-y divide-line">
          {r.despesasRecentes.map((d) => {
            const c = CATEGORIAS[d.categoria] ?? { nome: d.categoria, icone: "receipt" as const };
            return (
              <li key={d.id} className="flex min-h-14 items-center gap-3 py-2.5">
                <span className="grid size-10 flex-none place-items-center rounded-sm bg-brand-soft text-blue-700">
                  <Icone nome={c.icone} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">
                    {c.nome}
                    {d.fornecedor ? ` · ${d.fornecedor}` : ""}
                  </p>
                  <p className="text-[13px] text-muted">
                    {formatarData(d.data)}
                    {d.pagaPeloFundo && " · Fundo de reserva"}
                  </p>
                </div>
                <p className="font-semibold tabular-nums whitespace-nowrap">{formatarEuros(d.valorCent)}</p>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
