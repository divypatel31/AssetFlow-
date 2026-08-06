import { createFileRoute } from "@tanstack/react-router";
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
} from "lucide-react";
import { useRole } from "@/lib/role";

export const Route = createFileRoute("/_app/")({
  component: Dashboard,
});

const kpis = [
  { label: "Assets Available", value: "1,284", delta: "+3.2%", icon: Boxes, tone: "text-emerald-600" },
  { label: "Assets Allocated", value: "842", delta: "+1.1%", icon: UserCheck, tone: "text-amber-600" },
  { label: "Maintenance Today", value: "17", delta: "-2", icon: Wrench, tone: "text-red-600" },
  { label: "Active Bookings", value: "56", delta: "+8", icon: CalendarClock, tone: "text-sky-600" },
  { label: "Pending Transfers", value: "12", delta: "3 new", icon: ArrowRightLeft, tone: "text-indigo-600" },
  { label: "Upcoming Returns", value: "24", delta: "next 7d", icon: Clock, tone: "text-slate-600" },
];

const activity = [
  { time: "2m ago", who: "Priya S.", what: "returned Laptop AF-0114", tag: "Return" },
  { time: "18m ago", who: "Admin Jane", what: "approved transfer of Projector AF-0221", tag: "Approval" },
  { time: "1h ago", who: "Ravi K.", what: "booked Conference Room A · 10:00–11:00", tag: "Booking" },
  { time: "2h ago", who: "Ops Bot", what: "flagged Vehicle AF-VN02 for maintenance", tag: "Maintenance" },
  { time: "Today 08:12", who: "Admin Jane", what: "promoted Priya S. to Department Head", tag: "Admin" },
];

function Dashboard() {
  const { user, can } = useRole();
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Welcome back, {user.name.split(" ")[0]}.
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
      <Card className="border-red-200 bg-red-50">
        <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-md bg-red-100 text-red-700">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-red-900">7 Overdue Returns</p>
              <p className="text-xs text-red-700/80">
                Items past their agreed return date. Follow up with holders to avoid replacements.
              </p>
            </div>
          </div>
          <Button variant="destructive" size="sm">
            Review overdue
            <ArrowUpRight className="ml-1 h-4 w-4" />
          </Button>
        </CardContent>
      </Card>

      {/* Activity + Quick actions */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2 border-slate-200">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="relative border-l border-slate-200 pl-6">
              {activity.map((a, i) => (
                <li key={i} className="mb-5 last:mb-0">
                  <span className="absolute -left-1.5 mt-1.5 h-3 w-3 rounded-full border-2 border-white bg-slate-900" />
                  <div className="flex items-center gap-2">
                    <p className="text-sm text-slate-900">
                      <span className="font-semibold">{a.who}</span> {a.what}
                    </p>
                    <Badge variant="secondary" className="text-[10px]">{a.tag}</Badge>
                  </div>
                  <p className="text-xs text-slate-500">{a.time}</p>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>

        <Card className="border-slate-200">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            {can.canRegisterAsset && (
              <Button className="justify-start bg-slate-900 hover:bg-slate-800">
                <Plus className="h-4 w-4" /> Register Asset
              </Button>
            )}
            <Button variant="outline" className="justify-start">
              <CalendarPlus className="h-4 w-4" /> Book Resource
            </Button>
            <Button variant="outline" className="justify-start">
              <Flag className="h-4 w-4" /> Report Issue
            </Button>

            <div className="mt-4 rounded-md border border-slate-200 bg-slate-50 p-3">
              <p className="text-xs font-medium text-slate-700">Tip</p>
              <p className="mt-1 text-xs text-slate-500">
                Use the search bar to jump to any asset by its tag (e.g. AF-0114).
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
