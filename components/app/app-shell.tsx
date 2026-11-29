"use client";

import { useMutation, useQuery } from "convex/react";
import {
  Sparkles,
  Handshake,
  CalendarCheck,
  Clapperboard,
  Ear,
  Flame,
  LayoutDashboard,
  Loader2,
  MoreHorizontal,
  Play,
  Settings2,
  Store,
  Telescope,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { api } from "@/convex/_generated/api";
import type { Doc } from "@/convex/_generated/dataModel";
import { useBusiness } from "@/hooks/use-business";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/", label: "Painel", icon: LayoutDashboard },
  { href: "/escuta", label: "Escuta", icon: Ear },
  { href: "/mercado", label: "Mercado", icon: Telescope },
  { href: "/tendencias", label: "Tendências", icon: Flame },
  { href: "/visibilidade", label: "Visibilidade em IA", icon: Sparkles },
  { href: "/parcerias", label: "Parcerias", icon: Handshake },
  { href: "/plano", label: "Plano da semana", icon: CalendarCheck },
  { href: "/estudio", label: "Estúdio", icon: Clapperboard },
  { href: "/configuracoes", label: "Negócio", icon: Settings2 },
];

const NAV_GROUPS = [
  { label: "Visão geral", hrefs: ["/", "/escuta", "/mercado", "/tendencias", "/visibilidade"] },
  { label: "Criar & agir", hrefs: ["/parcerias", "/plano", "/estudio"] },
  { label: "Seu espaço", hrefs: ["/configuracoes"] },
];

/** Barra inferior do celular: 4 telas do dia a dia + "Mais". */
const MOBILE_MAIN = ["/", "/escuta", "/plano", "/estudio"];
const MOBILE_MORE = NAV.filter((item) => !MOBILE_MAIN.includes(item.href));

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

export function AppShell({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  children: (business: Doc<"businesses">) => ReactNode;
}) {
  const business = useBusiness();
  const pathname = usePathname();

  return (
    <div className="flex min-h-screen w-full max-w-full overflow-x-clip">
      <aside className="app-sidebar text-sidebar-foreground sticky top-0 hidden h-screen w-65 shrink-0 flex-col border-r border-white/10 px-4 py-7 md:flex lg:w-68">
        <Link href="/" className="mb-10 flex items-center gap-3 px-2" aria-label="Boca a Boca — início">
          <Image src="/boca-a-boca-mark.svg" alt="" width={49} height={49} priority className="size-12 shrink-0 drop-shadow-lg" />
          <span className="min-w-0">
            <span className="font-display block text-[22px] leading-[1.05] font-bold tracking-tight text-white">Boca a Boca</span>
            <span className="mt-1 block text-[9px] font-extrabold tracking-[0.2em] text-[#ffcb75] uppercase">Insights que movimentam</span>
          </span>
        </Link>

        <nav aria-label="Menu principal" className="scrollbar-thin flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto pb-5">
          {NAV_GROUPS.map((group) => (
            <div key={group.label}>
              <p className="mb-2 px-3 text-[10px] font-bold tracking-[0.18em] text-[#c5a9ce] uppercase">{group.label}</p>
              <div className="flex flex-col gap-1">
                {NAV.filter((item) => group.hrefs.includes(item.href)).map((item) => {
                  const active = isActive(pathname, item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "group flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200",
                        active
                          ? "bg-white/15 text-white shadow-[inset_3px_0_0_#ffc44e]"
                          : "text-[#e7d9e9] hover:bg-white/10 hover:text-white",
                      )}
                    >
                      <span className={cn("grid size-8 shrink-0 place-items-center rounded-lg transition-colors", active ? "bg-[#ffca60] text-[#48234e]" : "bg-white/5 text-[#dfbfdd] group-hover:bg-white/10")}>
                        <item.icon className="size-[17px]" aria-hidden="true" />
                      </span>
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {business && (
          <div className="mt-auto rounded-2xl border border-white/15 bg-white/10 p-3.5 shadow-[0_12px_35px_-20px_#0006]">
            <div className="mb-3 flex items-center gap-2.5">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#ffca60] text-[#452049]">
                <Store className="size-[19px]" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block text-[10px] font-semibold tracking-[0.1em] text-[#ddc6e2] uppercase">Seu negócio</span>
                <span className="block truncate text-sm font-semibold text-white">{business.name}</span>
              </span>
            </div>
            <div className="text-xs leading-relaxed text-[#e4cfe4]">
              {business.niche} · {business.neighborhood}, {business.city}
            </div>
            <div className="mt-3 flex items-center gap-1.5 border-t border-white/10 pt-3 text-[11px] font-medium text-[#ffd68d]">
              <span className="size-1.5 rounded-full bg-[#ffc44e]" /> Ambiente de demonstração
            </div>
          </div>
        )}
      </aside>

      <main className="min-w-0 flex-1">
        <div className="app-sidebar text-sidebar-foreground flex items-center gap-2 px-4 py-3 md:hidden">
          <Link href="/" className="flex min-w-0 items-center gap-2.5" aria-label="Boca a Boca — início">
            <Image src="/boca-a-boca-mark.svg" alt="" width={36} height={36} priority className="size-9 shrink-0" />
            <span className="font-display shrink-0 text-xl font-bold tracking-tight text-white">Boca a Boca</span>
          </Link>
          {business && (
            <span className="text-sidebar-foreground/75 ml-auto flex min-w-0 items-center gap-1 text-xs">
              <Store className="size-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{business.name}</span>
            </span>
          )}
        </div>
        <header className="flex flex-wrap items-end justify-between gap-5 px-4 pt-7 pb-6 sm:px-6 md:pt-9 md:pb-7 lg:px-10">
          <div className="min-w-0">
            <p className="text-ember mb-2 flex items-center gap-1.5 text-[11px] font-extrabold tracking-[0.17em] uppercase">
              <Sparkles className="size-3.5" aria-hidden="true" /> Sua central de inteligência
            </p>
            <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl lg:text-[42px]">{title}<span className="text-ember">.</span></h1>
            {subtitle && <p className="text-muted-foreground mt-1.5 max-w-2xl text-sm leading-relaxed sm:text-[15px]">{subtitle}</p>}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {actions}
            {business && <RunCycleButton businessId={business._id} />}
          </div>
        </header>
        <div className="min-w-0 px-4 pb-28 sm:px-6 md:pb-16 lg:px-10">
          {business === undefined ? (
            <div className="text-muted-foreground flex items-center gap-2 text-sm">
              <Loader2 className="size-4 animate-spin" /> Carregando…
            </div>
          ) : business === null ? (
            <EmptyDemo />
          ) : (
            children(business)
          )}
        </div>
      </main>
      <MobileNav pathname={pathname} />
    </div>
  );
}

function MobileNav({ pathname }: { pathname: string }) {
  const moreActive = MOBILE_MORE.some((item) => isActive(pathname, item.href));
  const itemClass = (active: boolean) =>
    cn(
      "flex min-w-0 flex-1 flex-col items-center gap-1 rounded-xl px-1 py-1.5 text-[11px] leading-none transition-colors",
      active ? "bg-white/10 font-semibold text-[#ffcf69]" : "text-sidebar-foreground/80",
    );
  return (
    <nav
      aria-label="Navegação principal"
      className="app-sidebar fixed inset-x-0 bottom-0 z-40 flex border-t border-white/15 px-2 pt-1.5 pb-[max(0.35rem,env(safe-area-inset-bottom))] shadow-[0_-8px_28px_#2c183820] md:hidden"
    >
      {NAV.filter((item) => MOBILE_MAIN.includes(item.href)).map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={itemClass(active)}>
            <item.icon className="size-5" aria-hidden="true" />
            <span className="truncate">{item.label}</span>
          </Link>
        );
      })}
      <DropdownMenu>
        <DropdownMenuTrigger className={itemClass(moreActive)} aria-label="Mais telas: Plano, Mercado e Negócio">
          <MoreHorizontal className="size-5" aria-hidden="true" />
          <span className="truncate">Mais</span>
        </DropdownMenuTrigger>
        <DropdownMenuContent side="top" align="end" className="min-w-48">
          {MOBILE_MORE.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <DropdownMenuItem key={item.href} asChild>
                <Link href={item.href} aria-current={active ? "page" : undefined} className={cn("py-2.5", active && "font-semibold")}>
                  <item.icon aria-hidden="true" /> {item.label}
                </Link>
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuContent>
      </DropdownMenu>
    </nav>
  );
}

function RunCycleButton({ businessId }: { businessId: Doc<"businesses">["_id"] }) {
  const start = useMutation(api.maya.startCycle);
  const runs = useQuery(api.runs.recent, { businessId, limit: 20 });
  const [requestedAt, setRequestedAt] = useState<number | null>(null);
  const latestMaya = runs?.find((r) => r.agent === "maya");
  const mayaRunning = latestMaya?.status === "rodando";
  // Entre o clique e o primeiro registro da Maya existe um intervalo: segura o botão até o ciclo aparecer.
  const waitingStart = requestedAt !== null && !(latestMaya && latestMaya.startedAt >= requestedAt - 5000);
  const busy = waitingStart || mayaRunning;
  return (
    <Button
      className="bg-ember h-11 rounded-xl px-5 font-semibold text-white shadow-[0_9px_20px_-12px_#df3c5e] transition-transform hover:-translate-y-0.5 hover:bg-[#d93b48]"
      disabled={busy}
      aria-busy={busy}
      title="Leva uns 2 minutos: lê suas avaliações, concorrentes e tendências e prepara respostas, o plano da semana e um post."
      onClick={async () => {
        const at = Date.now();
        setRequestedAt(at);
        try {
          await start({ businessId });
          toast.success(
            "Atualizando: leva uns 2 minutos. Lemos suas avaliações, concorrentes e tendências e preparamos respostas, plano e posts.",
          );
          // Se o ciclo não registrar nada em 15 s, libera o botão mesmo assim.
          setTimeout(() => setRequestedAt((current) => (current === at ? null : current)), 15000);
        } catch (error) {
          setRequestedAt(null);
          toast.error((error as { data?: string }).data ?? "Não deu para atualizar agora. Tente de novo em alguns minutos.");
        }
      }}
    >
      {busy ? <Loader2 className="animate-spin" /> : <Play />} {busy ? "Atualizando…" : "Atualizar análise"}
    </Button>
  );
}

function EmptyDemo() {
  const reset = useMutation(api.seed.resetDemo);
  const [busy, setBusy] = useState(false);
  return (
    <div className="surface-card bg-card max-w-xl rounded-3xl border p-6 sm:p-9">
      <span className="bg-ember-soft text-ember mb-5 inline-flex size-12 items-center justify-center rounded-2xl"><Store className="size-6" /></span>
      <h2 className="font-display mb-2 text-3xl font-semibold">Tudo pronto para começar?</h2>
      <p className="text-muted-foreground mb-6 text-sm leading-relaxed">
        Crie o cenário de demonstração: o restaurante fictício <b>Bora Comer</b> (Curitiba), com avaliações sintéticas e três concorrentes
        fictícios.
      </p>
      <Button
        className="bg-ember hover:bg-ember/90 rounded-xl px-5 text-white"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          await reset({});
          setBusy(false);
        }}
      >
        {busy && <Loader2 className="animate-spin" />} Criar demo Bora Comer
      </Button>
    </div>
  );
}
