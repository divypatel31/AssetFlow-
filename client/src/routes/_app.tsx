import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Building2,
  Boxes,
  ArrowRightLeft,
  CalendarClock,
  Wrench,
  ClipboardCheck,
  BarChart3,
  ScrollText,
  Search,
  Bell,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { RoleProvider, ROLES, useRole } from "@/lib/role";

export const Route = createFileRoute("/_app")({
  component: () => (
    <RoleProvider>
      <AppLayout />
    </RoleProvider>
  ),
});

const nav = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/org", label: "Org Setup", icon: Building2 },
  { to: "/assets", label: "Asset Directory", icon: Boxes },
  { to: "/allocation", label: "Asset Allocation", icon: ArrowRightLeft },
  { to: "/booking", label: "Resource Booking", icon: CalendarClock },
  { to: "/maintenance", label: "Maintenance", icon: Wrench },
  { to: "/audits", label: "Asset Audits", icon: ClipboardCheck },
  { to: "/reports", label: "Reports", icon: BarChart3 },
  { to: "/logs", label: "Activity Logs", icon: ScrollText },
] as const;

const roleTone: Record<string, string> = {
  Admin: "bg-slate-900 text-white",
  "Asset Manager": "bg-sky-100 text-sky-800",
  "Department Head": "bg-amber-100 text-amber-800",
  Employee: "bg-emerald-100 text-emerald-800",
};

function AppLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { role, setRole, user, can } = useRole();

  const visibleNav = nav.filter((item) => {
    if (item.to === "/org") return can.canSeeOrgSetup;
    if (item.to === "/audits") return can.canSeeAudits;
    if (item.to === "/reports") return can.canSeeReports;
    if (item.to === "/allocation") return can.scope !== "self";
    return true;
  });
  const current = nav.find((n) => n.to === pathname) ?? nav[0];

  return (
    <div className="flex min-h-screen w-full bg-slate-50 text-slate-900">
      {/* Sidebar */}
      <aside
        className={cn(
          "sticky top-0 h-screen shrink-0 border-r border-slate-200 bg-white transition-all duration-200",
          collapsed ? "w-16" : "w-64",
        )}
      >
        <div className="flex h-14 items-center justify-between border-b border-slate-200 px-3">
          {!collapsed && (
            <Link to="/" className="flex items-center gap-2">
              <div className="grid h-8 w-8 place-items-center rounded-md bg-slate-900 text-white text-sm font-bold">
                AF
              </div>
              <span className="font-semibold tracking-tight">AssetFlow</span>
            </Link>
          )}
          {collapsed && (
            <div className="mx-auto grid h-8 w-8 place-items-center rounded-md bg-slate-900 text-white text-sm font-bold">
              AF
            </div>
          )}
          <button
            onClick={() => setCollapsed((c) => !c)}
            className="rounded-md p-1 text-slate-500 hover:bg-slate-100"
            aria-label="Toggle sidebar"
          >
            {collapsed ? <ChevronsRight className="h-4 w-4" /> : <ChevronsLeft className="h-4 w-4" />}
          </button>
        </div>

        <nav className="flex flex-col gap-0.5 p-2">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-slate-900 text-white"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
                  collapsed && "justify-center px-2",
                )}
                title={collapsed ? item.label : undefined}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="absolute inset-x-0 bottom-0 border-t border-slate-200 p-3">
          <div className={cn("flex items-center gap-3", collapsed && "justify-center")}>
            <Avatar className="h-9 w-9">
              <AvatarFallback className="bg-slate-900 text-white text-xs">{user.initials}</AvatarFallback>
            </Avatar>
            {!collapsed && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{user.name}</p>
                <p className="truncate text-xs text-slate-500">{role} · {user.dept}</p>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Header */}
        <header className="sticky top-0 z-10 flex h-14 items-center gap-4 border-b border-slate-200 bg-white px-6">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link to="/">AssetFlow</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>{current.label}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>

          <div className="ml-auto flex items-center gap-3">
            <div className="relative hidden md:block">
              <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                placeholder="Search assets by ID (e.g. AF-0114)"
                className="w-80 pl-8 bg-slate-50 border-slate-200"
              />
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2">
                  <span className={cn("rounded px-1.5 py-0.5 text-[10px] font-semibold", roleTone[role])}>
                    {role}
                  </span>
                  <span className="hidden sm:inline text-xs text-slate-500">Switch role</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>Viewing as</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {ROLES.map((r) => (
                  <DropdownMenuItem key={r} onClick={() => setRole(r)} className="justify-between">
                    <span className="text-sm">{r}</span>
                    {r === role && <span className="text-xs text-slate-500">Active</span>}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="relative">
                  <Bell className="h-5 w-5" />
                  <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-red-500" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-80">
                <DropdownMenuLabel>Notifications</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="flex-col items-start gap-1">
                  <div className="flex w-full items-center justify-between">
                    <span className="text-sm font-medium">Overdue return</span>
                    <Badge variant="destructive" className="text-[10px]">Overdue</Badge>
                  </div>
                  <p className="text-xs text-slate-500">Laptop AF-0114 · Priya · 3 days</p>
                </DropdownMenuItem>
                <DropdownMenuItem className="flex-col items-start gap-1">
                  <span className="text-sm font-medium">Booking starts in 15m</span>
                  <p className="text-xs text-slate-500">Conference Room A · 10:00 AM</p>
                </DropdownMenuItem>
                <DropdownMenuItem className="flex-col items-start gap-1">
                  <span className="text-sm font-medium">Transfer request pending</span>
                  <p className="text-xs text-slate-500">Projector AF-0221 · awaiting approval</p>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Avatar className="h-8 w-8">
              <AvatarFallback className="bg-slate-900 text-white text-xs">{user.initials}</AvatarFallback>
            </Avatar>
          </div>
        </header>

        <main className="flex-1 bg-slate-50 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
