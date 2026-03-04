"use client";

import { SidebarTrigger } from "@/components/ui/sidebar";
import { useDayScore } from "@/lib/hooks/useDayScore";
import { getTodayISO } from "@/lib/utils/dates";
import { usePathname } from "next/navigation";

const titleByPath: Record<string, { title?: string; subtitle?: string }> = {
  "/dashboard": {}, // dynamic
  "/kanban": {
    title: "Kanban de Tarefas",
    subtitle: "Planejamento e execucao de tarefas",
  },
  "/routine": {
    title: "Rotina de Hoje",
    subtitle: "Registro diario de saude e energia",
  },
  "/habits": {
    title: "Meus Habitos",
    subtitle: "Checklist e consistencia",
  },
  "/history": {
    title: "Historico e Insights",
    subtitle: "Tendencias e correlacoes",
  },
};

function getHeaderCopy(pathname: string) {
  const direct = titleByPath[pathname];
  if (direct) {
    if (pathname === "/dashboard") {
      const dayName = new Intl.DateTimeFormat("pt-BR", {
        weekday: "long",
      }).format(new Date());
      return {
        title: `Bom dia — ${dayName}`,
      };
    }
    return direct;
  }

  const match = Object.entries(titleByPath).find(([path]) =>
    pathname.startsWith(`${path}/`),
  );

  return (
    match?.[1] ?? {
      title: "Daily Hub",
      subtitle: "Organizacao pessoal",
    }
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const copy = getHeaderCopy(pathname);

  const today = getTodayISO();
  const { score } = useDayScore(today);

  return (
    <header className="sticky top-0 z-20 flex h-(--header-height) shrink-0 items-center border-b border-border/70 bg-background/85 backdrop-blur-xl">
      <div className="flex w-full items-center justify-between gap-3 px-4 md:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <SidebarTrigger className="-ml-1 md:hidden" />
          <div className="min-w-0">
            <p className="display-serif truncate text-sm leading-none font-semibold text-foreground md:text-2xl">
              {copy.title}
            </p>
            {copy.subtitle && (
              <p className="truncate text-xs text-muted-foreground">
                {copy.subtitle}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="soft-pill hidden sm:inline-flex">
            <span className="size-1.5 rounded-full bg-primary" />
            Pontuacao do dia
            <span className="font-semibold text-primary">{score} / 100</span>
          </div>
        </div>
      </div>
    </header>
  );
}
