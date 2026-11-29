"use client";

import { useQuery } from "convex/react";
import { ArrowRight, CalendarCheck, Clapperboard, Clock, MessageCircleMore, MessageSquareWarning, Sparkles } from "lucide-react";
import Link from "next/link";
import { ActivityFeed } from "@/components/app/agent-office";
import { OfficeSection } from "@/components/app/office-section";
import { WorkSaved } from "@/components/app/work-saved";
import { AppShell } from "@/components/app/app-shell";
import { KindBadge, Section, Stat } from "@/components/app/ui-bits";
import { api } from "@/convex/_generated/api";
import type { Doc } from "@/convex/_generated/dataModel";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDateTime, formatDecimal, SOURCE_LABEL } from "@/lib/agents";
import { cn } from "@/lib/utils";

export default function DashboardPage() {
  return (
    <AppShell title="Painel" subtitle="Tudo o que falam do seu negócio, o que está em alta e o que fazer agora — num lugar só.">
      {(business) => <Dashboard business={business} />}
    </AppShell>
  );
}

function Dashboard({ business }: { business: Doc<"businesses"> }) {
  const stats = useQuery(api.signals.stats, { businessId: business._id });
  const insights = useQuery(api.insights.list, { businessId: business._id });
  const trends = useQuery(api.trends.list, { businessId: business._id });
  const competitors = useQuery(api.competitors.list, { businessId: business._id });
  const best = competitors?.filter((c) => c.rating > 0)[0];
  const analyzed = stats ? stats.sentiment.positivo + stats.sentiment.neutro + stats.sentiment.negativo : 0;
  const rated = stats?.bySource.filter((s) => s.averageRating !== null) ?? [];
  const mainRating = rated.find((s) => s.source === "ifood") ?? rated[0];
  const otherRatings = rated.filter((s) => s !== mainRating);

  return (
    <div className="space-y-6">
      <DashboardHero businessName={business.name} />
      <TodayCards business={business} />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <Stat label="Score de reputação" value={stats ? `${stats.score}` : "—"} hint="0–100: nota, sentimento e respostas" accent="coral" />
        <Stat
          label={mainRating ? `Sua nota no ${SOURCE_LABEL[mainRating.source] ?? mainRating.source}` : "Sua nota"}
          value={mainRating ? formatDecimal(mainRating.averageRating!) : "—"}
          hint={
            <>
              {otherRatings.map((s) => `${SOURCE_LABEL[s.source] ?? s.source} ${formatDecimal(s.averageRating!)}`).join(" · ")}
              {stats?.averageRating != null && <span className="block">Média geral: {formatDecimal(stats.averageRating)}</span>}
              {best && (
                <span className={cn("block", mainRating && best.rating > mainRating.averageRating! ? "text-destructive" : "text-basil")}>
                  {best.name} (Google): {formatDecimal(best.rating)}
                </span>
              )}
            </>
          }
          tone="neutral"
          accent="sun"
        />
        <Stat
          label="Clientes satisfeitos"
          value={analyzed ? `${Math.round((stats!.sentiment.positivo / analyzed) * 100)}%` : "—"}
          hint={stats ? `${stats.sentiment.negativo} reclamações` : undefined}
          tone="neutral"
          accent="mint"
        />
        <Stat
          label="Avaliações respondidas"
          value={stats ? `${Math.round(stats.responseRate * 100)}%` : "—"}
          hint={<span className="text-[11px]">restaurantes respondem em média 24% (estudo 2025)</span>}
          tone="neutral"
          accent="purple"
        />
        <Stat
          label="Avaliações e comentários"
          value={stats?.total ?? "—"}
          hint={
            stats && (
              <>
                {stats.total} avaliações e comentários do seu negócio
                <span className="block">{stats.bySource.map((s) => `${SOURCE_LABEL[s.source] ?? s.source} ${s.total}`).join(" · ")}</span>
              </>
            )
          }
          accent="rose"
        />
      </div>

      <WorkSaved businessId={business._id} />

      <Section title="Escritório virtual" hint="Cada agente trabalha de verdade nos dados do negócio — a cena atualiza ao vivo.">
        <OfficeSection businessId={business._id} />
      </Section>

      <div className="grid gap-6 lg:grid-cols-3">
        <Section
          className="lg:col-span-2"
          title="O que está pesando no seu negócio"
          hint="Diagnóstico do Davi com evidências reais dos clientes"
          action={
            <Link href="/plano" className="text-ember flex items-center gap-1 text-xs font-medium">
              Ver plano <ArrowRight className="size-3" />
            </Link>
          }
        >
          {!insights?.length ? (
            <p className="text-muted-foreground text-sm">Rode os agentes para gerar o diagnóstico.</p>
          ) : (
            <ul className="divide-y">
              {insights.slice(0, 6).map((i) => (
                <li key={i._id} className="flex gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="w-24 shrink-0 pt-0.5">
                    <KindBadge kind={i.kind} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{i.title}</p>
                    <p className="text-muted-foreground text-sm">{i.detail}</p>
                  </div>
                  {i.metric && <span className="text-muted-foreground hidden shrink-0 text-xs sm:block">{i.metric}</span>}
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section
          title="Para surfar agora"
          hint="Tendências com prazo"
          action={
            <Link href="/tendencias" className="text-ember flex items-center gap-1 text-xs font-medium">
              Radar <ArrowRight className="size-3" />
            </Link>
          }
        >
          {!trends?.filter((t) => t.status === "ativa").length ? (
            <p className="text-muted-foreground text-sm">O Radar ainda não rodou.</p>
          ) : (
            <ul className="space-y-3">
              {trends
                .filter((t) => t.status === "ativa")
                .slice(0, 4)
                .map((t) => (
                  <li key={t._id} className="rounded-xl border p-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-medium">{t.label}</p>
                      <span className="text-ember text-xs font-semibold tabular-nums">{Math.round(t.score * 100)}</span>
                    </div>
                    <p className="text-muted-foreground mt-0.5 line-clamp-2 text-xs">{t.angle}</p>
                    <p className="text-muted-foreground mt-1 flex items-center gap-1 text-[11px]">
                      <Clock className="size-3" /> até {formatDateTime(t.deadline)}
                    </p>
                  </li>
                ))}
            </ul>
          )}
        </Section>
      </div>

      <Section title="Atividade dos agentes">
        <ActivityFeed businessId={business._id} />
      </Section>
    </div>
  );
}

function DashboardHero({ businessName }: { businessName: string }) {
  return (
    <section className="dashboard-hero rounded-[28px] text-white" aria-labelledby="boas-vindas-titulo">
      <div className="relative z-10 grid items-center gap-8 p-6 sm:p-8 lg:grid-cols-[minmax(0,1fr)_290px] lg:gap-4 lg:px-10 lg:py-9">
        <div className="max-w-2xl">
          <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/15 px-3 py-1.5 text-[11px] font-bold tracking-[0.1em] uppercase backdrop-blur-sm">
            <Sparkles className="size-3.5" aria-hidden="true" /> A voz do cliente vira estratégia
          </span>
          <h2 id="boas-vindas-titulo" className="font-display text-[31px] leading-[1.12] font-semibold tracking-tight sm:text-[38px] xl:text-[43px]">
            Seu negócio dá o que falar.<br />
            <span className="text-[#ffdf93]">Faça cada conversa valer.</span>
          </h2>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/90 sm:text-[15px]">
            Acompanhe o que estão dizendo sobre {businessName}, descubra oportunidades e transforme cada insight em uma boa ideia.
          </p>
          <div className="mt-6 flex flex-wrap gap-2.5">
            <Link href="/escuta" className="inline-flex min-h-11 items-center justify-center rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-[#9b254a] shadow-[0_9px_21px_-12px_#661832] transition-colors hover:bg-[#fff1df] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
              Explorar avaliações
            </Link>
            <Link href="/estudio" className="inline-flex min-h-11 items-center justify-center rounded-xl border border-white/50 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
              Ir para o Estúdio
            </Link>
          </div>
        </div>
        <div className="relative hidden min-h-[250px] lg:block" aria-hidden="true">
          <div className="absolute top-1 right-0 flex w-[225px] rotate-6 items-center gap-3 rounded-2xl border border-white/60 bg-white p-4 text-[#51304e] shadow-[0_20px_40px_-20px_#802144]">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#ffe7e1] text-[#e74852]"><MessageCircleMore className="size-6" /></span>
            <span className="text-sm leading-tight font-bold">Ouvir quem importa</span>
          </div>
          <div className="absolute top-[93px] right-14 flex w-[220px] -rotate-6 items-center gap-3 rounded-2xl border border-white/60 bg-[#fff5cf] p-4 text-[#593442] shadow-[0_20px_40px_-20px_#802144]">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#ffd375] text-[#593442]"><Sparkles className="size-6" /></span>
            <span className="text-sm leading-tight font-bold">Encontrar boas ideias</span>
          </div>
          <div className="absolute right-1 bottom-1 flex w-[230px] rotate-3 items-center gap-3 rounded-2xl border border-white/60 bg-[#e3fbef] p-4 text-[#235e55] shadow-[0_20px_40px_-20px_#802144]">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#adedd3] text-[#087f6c]"><Clapperboard className="size-6" /></span>
            <span className="text-sm leading-tight font-bold">Criar o próximo sucesso</span>
          </div>
        </div>
      </div>
    </section>
  );
}

function TodayCards({ business }: { business: Doc<"businesses"> }) {
  const actions = useQuery(api.actions.list, { businessId: business._id });
  const signals = useQuery(api.signals.list, { businessId: business._id });
  const posts = useQuery(api.posts.list, { businessId: business._id });

  const nextAction = actions?.find((a) => a.status === "aberta");
  const unanswered = signals?.filter((s) => s.sentiment === "negativo" && s.replyStatus !== "aprovada").length ?? 0;
  const waiting = posts?.filter((p) => p.status === "aprovacao") ?? [];

  return (
    <section aria-labelledby="hoje-titulo">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 id="hoje-titulo" className="font-display text-2xl font-semibold tracking-tight">Suas prioridades de hoje</h2>
        <span className="rounded-full bg-[#fff0d0] px-3 py-1 text-xs font-semibold text-[#8e5716]">3 próximos passos</span>
      </div>
      <ol className="grid gap-3 md:grid-cols-3">
        <TodayCard
          n={1}
          href="/plano"
          icon={CalendarCheck}
          loading={actions === undefined}
          eyebrow={nextAction ? `Faça primeiro · ${nextAction.dueLabel}` : "Plano da semana"}
          title={nextAction ? nextAction.title : "Nenhuma tarefa aberta no plano"}
          detail={nextAction ? "Ver o plano da semana" : "Clique em “Rodar agentes” para montar o plano"}
        />
        <TodayCard
          n={2}
          href="/escuta"
          icon={MessageSquareWarning}
          loading={signals === undefined}
          tone={unanswered > 0 ? "alert" : "ok"}
          eyebrow="Clientes esperando resposta"
          title={
            unanswered > 0
              ? `${unanswered} ${unanswered === 1 ? "reclamação" : "reclamações"} sem resposta`
              : "Todas as reclamações respondidas"
          }
          detail={unanswered > 0 ? "A Lia já deixou a resposta pronta — é só revisar e aprovar" : "Ver o que estão falando"}
        />
        <TodayCard
          n={3}
          href="/estudio"
          icon={Clapperboard}
          loading={posts === undefined}
          eyebrow="Post esperando seu OK"
          title={
            waiting.length === 0
              ? "Nenhum post para aprovar"
              : waiting.length === 1
                ? waiting[0].title
                : `${waiting.length} posts para aprovar`
          }
          detail={waiting.length > 0 ? "Assista, ajuste a legenda e aprove" : "Escolha uma tendência para a Nina produzir"}
        />
      </ol>
    </section>
  );
}

function TodayCard({
  n,
  href,
  icon: Icon,
  eyebrow,
  title,
  detail,
  loading,
  tone,
}: {
  n: number;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  eyebrow: string;
  title: string;
  detail: string;
  loading?: boolean;
  tone?: "alert" | "ok";
}) {
  return (
    <li className="min-w-0">
      <Link
        href={href}
        data-variant={tone === "alert" ? "alert" : n === 2 ? "mint" : n === 3 ? "sun" : "coral"}
        className={cn(
          "today-card group focus-visible:ring-ember/50 flex h-full min-h-32 gap-3 rounded-2xl p-4 transition-all duration-200 outline-none focus-visible:ring-2 sm:p-5",
        )}
      >
        <span
          className={cn(
            "grid size-11 shrink-0 place-items-center rounded-2xl",
            tone === "alert" ? "bg-red-100 text-red-800" : n === 2 ? "bg-emerald-100 text-emerald-800" : n === 3 ? "bg-amber-100 text-amber-800" : "bg-ember-soft text-ember",
          )}
        >
          <Icon className="size-5" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="text-muted-foreground block text-xs font-medium">
            <span className="sr-only">Item {n}: </span>
            {eyebrow}
          </span>
          {loading ? (
            <>
              <Skeleton className="mt-1.5 h-5 w-4/5" />
              <Skeleton className="mt-2 h-3 w-3/5" />
            </>
          ) : (
            <>
              <span className="mt-1 block text-[17px] leading-snug font-semibold tracking-tight">{title}</span>
              <span className="text-muted-foreground mt-1.5 block text-[13px] leading-relaxed">{detail}</span>
            </>
          )}
        </span>
      </Link>
    </li>
  );
}
