import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Boxes,
  UserCheck,
  Wrench,
  CalendarClock,
  ArrowRightLeft,
  Clock,
  AlertTriangle,
  Plus,
  CalendarPlus,
  Flag,
  ArrowUpRight,
  Loader2,
} from "lucide-react";
import { useAuth } from "@/lib/auth";
import { api } from "@/lib/api";

export const Route = createFileRoute("/_app/")({
  component: Dashboard,
});

function Dashboard() {
  const { user, can } = useAuth();
  const [summary, setSummary] = useState<any>(null);
  const [overdue, setOverdue] = useState<any[]>([]);
  const [activities, setActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [summaryRes, overdueRes, activityRes] = await Promise.all([
          api.get("/dashboard/summary"),
          api.get("/dashboard/overdue-returns"),
          api.get("/dashboard/recent-activity"),
        ]);
        setSummary(summaryRes.data);
        setOverdue(overdueRes.data);
        setActivities(activityRes.data);
      } catch (error) {
        console.error("Failed to load dashboard data", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex h-[60vh] w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
      </div>
    );
  }

  // Map backend stats to the KPI array format dynamically
  const kpis = [
    ...(summary?.assetsAvailable !== null
      ? [{ label: "Assets Available", value: summary.assetsAvailable, delta: "Ready to use", icon: Boxes, tone: "text-emerald-600" }]
      : []),
    { label: "Assets Allocated", value: summary?.assetsAllocated || 0, delta: "Currently in use", icon: UserCheck, tone: "text-amber-600" },
    { label: "Maintenance Today", value: summary?.maintenanceToday || 0, delta: "Active tickets", icon: Wrench, tone: "text-red-600" },
    { label: "Active Bookings", value: summary?.activeBookings || 0, delta: "Ongoing & upcoming", icon: CalendarClock, tone: "text-sky-600" },
    { label: "Pending Transfers", value: summary?.pendingTransfers || 0, delta: "Awaiting approval", icon: ArrowRightLeft, tone: "text-indigo-600" },
    { label: "Upcoming Returns", value: summary?.upcomingReturns || 0, delta: "Next 7 days", icon: Clock, tone: "text-slate-600" },
  ];

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Welcome back, {user?.name.split(" ")[0]}.
        </h1>
        <p className="text-sm text-slate-500">Here's your asset overview.</p>
      </header>

      {/* KPI grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <Card key={k.label} className="border-slate-200">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium text-slate-500">{k.label}</p>
                  <Icon className={`h-4 w-4 ${k.tone}`} />
                </div>
                <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900">{k.value}</p>
                <p className="text-xs text-slate-500 mt-1">{k.delta}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Overdue alert */}
      {overdue.length > 0 && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-md bg-red-100 text-red-700">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-red-900">{overdue.length} Overdue Returns</p>
                <p className="text-xs text-red-700/80">
                  Items past their agreed return date. Follow up with holders to avoid replacements.
                </p>
              </div>
            </div>
            <Button variant="destructive" size="sm" asChild>
              <Link to="/allocation">
                Review overdue
                <ArrowUpRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Activity + Quick actions */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2 border-slate-200">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            {activities.length === 0 ? (
              <p className="text-sm text-slate-500">No recent activity logged.</p>
            ) : (
              <ol className="relative border-l border-slate-200 pl-6">
                {activities.map((a: any, i: number) => (
                  <li key={i} className="mb-5 last:mb-0">
                    <span className="absolute -left-1.5 mt-1.5 h-3 w-3 rounded-full border-2 border-white bg-slate-900" />
                    <div className="flex items-center gap-2">
                      <p className="text-sm text-slate-900">
                        {a.action || "System action logged"}
                      </p>
                    </div>
                    <p className="text-xs text-slate-500">
                      {new Date(a.createdAt).toLocaleString()}
                    </p>
                  </li>
                ))}
              </ol>
            )}
          </CardContent>
        </Card>

        <Card className="border-slate-200">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            {can.manageAssets && (
              <Button asChild className="justify-start bg-slate-900 hover:bg-slate-800 cursor-pointer">
                <Link to="/assets">
                  <Plus className="h-4 w-4 mr-2" /> Register Asset
                </Link>
              </Button>
            )}
            <Button variant="outline" asChild className="justify-start cursor-pointer">
              <Link to="/booking">
                <CalendarPlus className="h-4 w-4 mr-2" /> Book Resource
              </Link>
            </Button>
            <Button variant="outline" asChild className="justify-start cursor-pointer">
              <Link to="/maintenance">
                <Flag className="h-4 w-4 mr-2" /> Report Issue
              </Link>
            </Button>

            <div className="mt-4 rounded-md border border-slate-200 bg-slate-50 p-3">
              <p className="text-xs font-medium text-slate-700">Tip</p>
              <p className="mt-1 text-xs text-slate-500">
                Use the search bar at the top to jump to any asset by its tag (e.g. AF-0001).
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}