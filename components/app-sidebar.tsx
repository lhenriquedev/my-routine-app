"use client";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
} from "@/components/ui/sidebar";
import { createClient } from "@/lib/supabase";
import type { LucideIcon } from "lucide-react";
import {
  CalendarCheck,
  Circle,
  Diamond,
  KanbanSquare,
  LayoutDashboard,
  LogOut,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ComponentProps } from "react";

type NavItem = {
  title: string;
  href: string;
  icon: LucideIcon;
  badge?: string;
};

const mainNav: NavItem[] = [
  { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { title: "Kanban", href: "/kanban", icon: KanbanSquare, badge: "4" },
  { title: "Rotina de Hoje", href: "/routine", icon: CalendarCheck },
  { title: "Historico", href: "/history", icon: Diamond },
  { title: "Habitos", href: "/habits", icon: Circle, badge: "3/6" },
];

function isItemActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AppSidebar({ ...props }: ComponentProps<typeof Sidebar>) {
  const pathname = usePathname();
  const router = useRouter();
  const today = new Date();
  const day = String(today.getDate()).padStart(2, "0");
  const monthYear = today
    .toLocaleDateString("pt-BR", { month: "long", year: "numeric" })
    .toUpperCase();

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader className="app-surface border-b border-border/65 p-4">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              render={<Link href="/dashboard" />}
              className="h-auto items-start gap-0.5 p-0 hover:bg-transparent data-[active=true]:bg-transparent"
            >
              <span className="display-serif text-lg leading-none font-semibold text-foreground">
                Daily Hub
              </span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <div className="border-b border-border/65 px-5 py-6">
        <p className="display-serif text-6xl leading-none font-semibold text-foreground">
          {day}
        </p>
        <p className="mt-1 text-sm tracking-[0.16em] text-muted-foreground uppercase">
          {monthYear}
        </p>
      </div>

      <SidebarContent>
        <SidebarGroup className="px-3 py-4">
          <SidebarGroupLabel className="label-overline px-3">
            Navegacao
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {mainNav.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton
                    render={<Link href={item.href} />}
                    className="h-11 rounded-lg px-3 text-[0.95rem] font-medium"
                    isActive={isItemActive(pathname, item.href)}
                  >
                    <item.icon />
                    <span>{item.title}</span>
                    {item.badge ? (
                      <Badge className="ml-auto rounded-full bg-muted/80 px-2.5 text-xs text-muted-foreground">
                        {item.badge}
                      </Badge>
                    ) : null}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarSeparator className="mx-0" />

      <SidebarFooter className="gap-3 p-4">
        <div className="flex items-center gap-3 rounded-lg border border-border/70 bg-card/75 px-3 py-2">
          <Avatar size="lg" className="ring-0 after:border-border/30">
            <AvatarFallback className="bg-gradient-to-br from-amber-200 to-lime-300 font-semibold text-zinc-900">
              VC
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">Voce</p>
            <p className="truncate text-xs text-muted-foreground">
              Plano pessoal
            </p>
          </div>
        </div>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              onClick={handleSignOut}
              className="h-10 rounded-lg px-3"
            >
              <LogOut />
              <span>Sair</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
