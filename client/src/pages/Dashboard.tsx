import { useEffect, useState, useCallback } from "react";
import {
  AlertTriangle,
  ArrowRightLeft,
  BookOpen,
  CalendarCheck2,
  MoveRight,
  PackageSearch,
  PlusCircle,
  RefreshCw,
  RotateCcw,
  UserCheck,
  Wrench,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import Sidebar from "../components/Sidebar";
import type { NavKey } from "../components/Sidebar";
import type { AuthUser } from "../api/auth";
import {
  fetchDashboardSummary,
  fetchOverdueReturns,
  fetchRecentActivity,
} from "../api/dashboard";
import type {
  DashboardSummary,
  OverdueReturn,
  ActivityLogEntry,
} from "../api/dashboard";

// NOTE: this file uses shadcn/ui's Card and Button components
// (@/components/ui/card, @/components/ui/button).

interface DashboardProps {
  user: AuthUser;
  onLogout: () => void;
  onNavigate: (key: NavKey) => void;
}

type KpiKey =
  | "assetsAvailable"
  | "assetsAllocated"
  | "maintenanceToday"
  | "activeBookings"
  | "pendingTransfers"
  | "upcomingReturns";

const KPI_META: Record<
  KpiKey,
  {
    icon: typeof PackageSearch;
    accent: string; // top border + icon color
    tint: string; // icon background
    orgLabel: string;
    employeeLabel: string;
  }
> = {
  assetsAvailable: {
    icon: PackageSearch,
    accent: "#009689",
    tint: "bg-[#009689]/10",
    orgLabel: "Assets Available",
    employeeLabel: "Assets Available",
  },
  assetsAllocated: {
    icon: ArrowRightLeft,
    accent: "#f54900",
    tint: "bg-[#f54900]/10",
    orgLabel: "Assets Allocated",
    employeeLabel: "My Assets",
  },
  maintenanceToday: {
    icon: Wrench,
    accent: "#d97706",
    tint: "bg-amber-500/10",
    orgLabel: "Maintenance Today",
    employeeLabel: "My Maintenance Requests",
  },
  activeBookings: {
    icon: CalendarCheck2,
    accent: "#ca8a04",
    tint: "bg-[#ffb900]/10",
    orgLabel: "Active Bookings",
    employeeLabel: "My Bookings",
  },
  pendingTransfers: {
    icon: MoveRight,
    accent: "#7c3aed",
    tint: "bg-violet-500/10",
    orgLabel: "Pending Transfers",
    employeeLabel: "My Transfer Requests",
  },
  upcomingReturns: {
    icon: RotateCcw,
    accent: "#059669",
    tint: "bg-emerald-500/10",
    orgLabel: "Upcoming Returns",
    employeeLabel: "My Upcoming Returns",
  },
};

function timeAgo(iso: string) {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} minute${mins === 1 ? "" : "s"} ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.floor(hours / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
}

function activityIcon(action: string) {
  const a = action.toLowerCase();
  if (a.includes("allocat")) return { Icon: UserCheck, tint: "bg-[#009689]/10", color: "text-[#009689]" };
  if (a.includes("maint")) return { Icon: Wrench, tint: "bg-amber-500/10", color: "text-amber-600" };
  if (a.includes("transfer")) return { Icon: MoveRight, tint: "bg-violet-500/10", color: "text-violet-600" };
  if (a.includes("book")) return { Icon: CalendarCheck2, tint: "bg-[#ffb900]/10", color: "text-[#ffb900]" };
  return { Icon: RefreshCw, tint: "bg-slate-200", color: "text-slate-600" };
}

export default function Dashboard({ user, onLogout, onNavigate }: DashboardProps) {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [overdue, setOverdue] = useState<OverdueReturn[] | null>(null);
  const [activity, setActivity] = useState<ActivityLogEntry[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [summaryData, overdueData, activityData] = await Promise.all([
        fetchDashboardSummary(),
        fetchOverdueReturns(),
        fetchRecentActivity(),
      ]);
      setSummary(summaryData);
      setOverdue(overdueData);
      setActivity(activityData);
    } catch (err) {
      setError("Couldn't load dashboard data. Check your connection and try again.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const kpiKeys: KpiKey[] =
    user.role === "EMPLOYEE"
      ? ["assetsAllocated", "activeBookings", "maintenanceToday", "pendingTransfers", "upcomingReturns"]
      : ["assetsAvailable", "assetsAllocated", "maintenanceToday", "activeBookings", "pendingTransfers", "upcomingReturns"];

  return (
    <div className="flex min-h-screen w-full bg-slate-50 text-neutral-950">
      <Sidebar user={user} active="dashboard" onNavigate={onNavigate} onLogout={onLogout} />

      <main className="flex-1 min-w-0">
        <div className="max-w-[1180px] mx-auto px-8 py-8 flex flex-col gap-8">
          <header className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
              <p className="text-neutral-500 text-sm mt-0.5">
                {user.role === "EMPLOYEE"
                  ? "Your assets, bookings, and requests at a glance."
                  : "Real-time operational snapshot across your scope."}
              </p>
            </div>
            <Button variant="outline" className="gap-2 rounded-lg" onClick={loadAll} disabled={isLoading}>
              <RefreshCw className={`size-4 ${isLoading ? "animate-spin" : ""}`} />
              Refresh
            </Button>
          </header>

          {error && (
            <div className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              <span>{error}</span>
              <button onClick={loadAll} className="font-medium underline underline-offset-2">
                Retry
              </button>
            </div>
          )}

          {/* KPI Cards */}
          <section className={`grid gap-4 ${kpiKeys.length === 6 ? "grid-cols-3" : "grid-cols-3 lg:grid-cols-5"}`}>
            {isLoading && !summary
              ? kpiKeys.map((key) => (
                  <Card key={key} className="border-neutral-200 border p-4 gap-4 animate-pulse">
                    <div className="size-10 rounded-xl bg-neutral-100" />
                    <div className="h-8 w-16 rounded bg-neutral-100 mt-4" />
                    <div className="h-3 w-24 rounded bg-neutral-100 mt-2" />
                  </Card>
                ))
              : kpiKeys.map((key) => {
                  const meta = KPI_META[key];
                  const Icon = meta.icon;
                  const value = summary?.[key];
                  const label = user.role === "EMPLOYEE" ? meta.employeeLabel : meta.orgLabel;
                  return (
                    <Card
                      key={key}
                      className="border-neutral-200 border-t-4 border-x border-b p-4 gap-3 shadow-sm hover:shadow-md transition-shadow"
                      style={{ borderTopColor: meta.accent }}
                    >
                      <CardHeader className="p-0">
                        <div className={`flex justify-center items-center w-10 h-10 rounded-xl ${meta.tint}`} style={{ color: meta.accent }}>
                          <Icon className="size-5" />
                        </div>
                      </CardHeader>
                      <CardContent className="p-0">
                        <div className="font-semibold text-3xl leading-9 tracking-tight [font-variant-numeric:tabular-nums]">
                          {value ?? 0}
                        </div>
                        <div className="text-neutral-500 text-sm leading-5">{label}</div>
                      </CardContent>
                    </Card>
                  );
                })}
          </section>

          <section className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-6 items-start">
            {/* Overdue returns */}
            <Card className="border-neutral-200 border p-6 gap-4 shadow-sm">
              <CardHeader className="p-0 gap-2">
                <div className="flex justify-between items-center">
                  <div>
                    <div className="font-semibold text-[#dc2626] text-lg leading-7 tracking-tight">
                      Overdue Returns
                    </div>
                    <div className="text-neutral-500 text-sm leading-5">
                      Items requiring immediate follow-up
                    </div>
                  </div>
                  {overdue && overdue.length > 0 && (
                    <div className="font-medium rounded-full bg-red-50 text-[#dc2626] text-xs leading-4 px-3 py-1">
                      {overdue.length} overdue
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent className="p-0">
                {isLoading && !overdue ? (
                  <div className="space-y-2">
                    <div className="h-10 rounded-lg bg-neutral-100 animate-pulse" />
                    <div className="h-10 rounded-lg bg-neutral-100 animate-pulse" />
                  </div>
                ) : overdue && overdue.length === 0 ? (
                  <div className="text-center rounded-xl bg-neutral-50 text-neutral-500 text-sm leading-5 border border-dashed border-neutral-200 p-6">
                    No overdue returns 🎉
                  </div>
                ) : (
                  <div className="rounded-xl border border-neutral-200 overflow-hidden">
                    <div className="grid grid-cols-[1.4fr_1fr_1fr_0.8fr] font-medium uppercase text-neutral-500 text-[11px] leading-4 tracking-wide border-b border-neutral-200 px-4 py-3 gap-4 bg-neutral-50">
                      <div>Asset</div>
                      <div>Holder</div>
                      <div>Expected Return</div>
                      <div>Days Overdue</div>
                    </div>
                    {overdue?.map((row, i) => (
                      <div
                        key={row.id}
                        className={`grid grid-cols-[1.4fr_1fr_1fr_0.8fr] text-sm leading-5 px-4 py-3 gap-4 ${
                          i > 0 ? "border-t border-neutral-200" : ""
                        }`}
                      >
                        <div className="font-medium truncate">
                          {row.assetName}{" "}
                          <span className="text-neutral-400 font-normal">· {row.assetTag}</span>
                        </div>
                        <div className="truncate">{row.holderName}</div>
                        <div>{new Date(row.expectedReturnDate).toLocaleDateString()}</div>
                        <div className="font-semibold text-[#dc2626]">{row.daysOverdue}</div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <div className="flex flex-col gap-6">
              {/* Quick actions */}
              <Card className="border-neutral-200 border p-6 gap-4 shadow-sm">
                <CardHeader className="p-0 gap-1">
                  <div className="font-semibold text-lg leading-7 tracking-tight">Quick Actions</div>
                  <div className="text-neutral-500 text-sm leading-5">Fast access to common workflows</div>
                </CardHeader>
                <CardContent className="grid p-0 gap-2.5">
                  <Button
                    className="justify-start gap-3 rounded-xl bg-slate-900 text-white px-4 py-6 hover:bg-slate-800"
                    onClick={() => onNavigate("assets")}
                  >
                    <PlusCircle className="size-4" />
                    Register Asset
                  </Button>
                  <Button
                    variant="outline"
                    className="justify-start gap-3 rounded-xl px-4 py-6"
                    onClick={() => onNavigate("bookings")}
                  >
                    <BookOpen className="size-4" />
                    Book Resource
                  </Button>
                  <Button
                    variant="outline"
                    className="justify-start gap-3 rounded-xl px-4 py-6"
                    onClick={() => onNavigate("maintenance")}
                  >
                    <AlertTriangle className="size-4" />
                    Raise Maintenance Request
                  </Button>
                </CardContent>
              </Card>

              {/* Recent activity */}
              <Card className="border-neutral-200 border p-6 gap-4 shadow-sm">
                <CardHeader className="p-0 gap-1">
                  <div className="font-semibold text-lg leading-7 tracking-tight">Recent Activity</div>
                  <div className="text-neutral-500 text-sm leading-5">Latest actions across your scope</div>
                </CardHeader>
                <CardContent className="p-0 gap-2.5 flex flex-col">
                  {isLoading && !activity ? (
                    <>
                      <div className="h-14 rounded-xl bg-neutral-100 animate-pulse" />
                      <div className="h-14 rounded-xl bg-neutral-100 animate-pulse" />
                    </>
                  ) : activity && activity.length === 0 ? (
                    <div className="text-center rounded-xl bg-neutral-50 text-neutral-500 text-sm leading-5 border border-dashed border-neutral-200 p-6">
                      No activity yet.
                    </div>
                  ) : (
                    activity?.map((entry) => {
                      const { Icon, tint, color } = activityIcon(entry.action);
                      return (
                        <div
                          key={entry.id}
                          className="rounded-xl bg-neutral-50 border border-neutral-200 flex p-3 items-start gap-3"
                        >
                          <div className={`rounded-full ${tint} ${color} flex mt-0.5 justify-center items-center w-8 h-8 shrink-0`}>
                            <Icon className="size-4" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="font-medium text-sm leading-5 truncate">{entry.details}</div>
                            <div className="text-neutral-500 text-xs leading-4">{timeAgo(entry.createdAt)}</div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </CardContent>
              </Card>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}