import { createFileRoute } from "@tanstack/react-router";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  AlertTriangle,
  CheckCircle2,
  Shield,
  ArrowRightLeft,
  Wrench,
  UserCog,
} from "lucide-react";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_app/logs")({
  component: LogsPage,
});

type Entry = {
  time: string;
  message: string;
  kind: "alert" | "approval" | "admin" | "log";
  icon: typeof CheckCircle2;
};

const entries: Entry[] = [
  { time: "Just now", message: "Overdue Return Alert · Laptop AF-0114 (Priya, 3d overdue)", kind: "alert", icon: AlertTriangle },
  { time: "12m ago", message: "Admin Jane approved transfer TR-2202 for Projector AF-0221", kind: "approval", icon: CheckCircle2 },
  { time: "48m ago", message: "Laptop AF-0114 allocated to Priya Sharma", kind: "log", icon: ArrowRightLeft },
  { time: "1h ago", message: "Maintenance ticket MX-441 opened on Van AF-VN02", kind: "log", icon: Wrench },
  { time: "3h ago", message: "Admin Jane promoted Priya Sharma to Department Head", kind: "admin", icon: UserCog },
  { time: "Today 08:04", message: "Booking overlap prevented on Conference Room B2", kind: "alert", icon: AlertTriangle },
  { time: "Yesterday", message: "Audit cycle AUD-2026-Q3 launched by Sara Chen", kind: "admin", icon: Shield },
];

const toneRing: Record<Entry["kind"], string> = {
  alert: "bg-red-100 text-red-600 ring-red-200",
  approval: "bg-emerald-100 text-emerald-600 ring-emerald-200",
  admin: "bg-violet-100 text-violet-600 ring-violet-200",
  log: "bg-slate-100 text-slate-600 ring-slate-200",
};

const toneText: Record<Entry["kind"], string> = {
  alert: "text-red-700 font-medium",
  approval: "text-emerald-800",
  admin: "text-violet-800",
  log: "text-slate-800",
};

const kindBadge: Record<Entry["kind"], string> = {
  alert: "border-red-200 bg-red-50 text-red-700",
  approval: "border-emerald-200 bg-emerald-50 text-emerald-700",
  admin: "border-violet-200 bg-violet-50 text-violet-700",
  log: "border-slate-200 bg-slate-50 text-slate-700",
};

function LogsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Activity Logs & Notifications</h1>
        <p className="text-sm text-slate-500">A full timeline of system events across AssetFlow.</p>
      </div>

      <Tabs defaultValue="all">
        <TabsList>
          <TabsTrigger value="all">All Events</TabsTrigger>
          <TabsTrigger value="alerts">Alerts / Overdue</TabsTrigger>
          <TabsTrigger value="approvals">Approvals</TabsTrigger>
          <TabsTrigger value="admin">Admin Logs</TabsTrigger>
        </TabsList>

        {(["all", "alerts", "approvals", "admin"] as const).map((tab) => (
          <TabsContent key={tab} value={tab} className="mt-4">
            <Card className="border-slate-200">
              <CardContent className="p-6">
                <ol className="relative border-l border-slate-200 pl-8">
                  {entries
                    .filter((e) =>
                      tab === "all"
                        ? true
                        : tab === "alerts"
                        ? e.kind === "alert"
                        : tab === "approvals"
                        ? e.kind === "approval"
                        : e.kind === "admin",
                    )
                    .map((e, i) => {
                      const Icon = e.icon;
                      return (
                        <li key={i} className="mb-6 last:mb-0">
                          <span
                            className={cn(
                              "absolute -left-3 grid h-6 w-6 place-items-center rounded-full ring-4",
                              toneRing[e.kind],
                            )}
                          >
                            <Icon className="h-3 w-3" />
                          </span>
                          <div className="flex flex-wrap items-center gap-2">
                            <p className={cn("text-sm", toneText[e.kind])}>{e.message}</p>
                            <Badge variant="outline" className={cn("text-[10px]", kindBadge[e.kind])}>
                              {e.kind}
                            </Badge>
                          </div>
                          <p className="text-xs text-slate-500">{e.time}</p>
                        </li>
                      );
                    })}
                </ol>
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
