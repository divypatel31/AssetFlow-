import { createFileRoute } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, X, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { useRole } from "@/lib/role";

export const Route = createFileRoute("/_app/maintenance")({
  component: MaintenancePage,
});

type Ticket = {
  id: string;
  asset: string;
  issue: string;
  priority: "Low" | "Medium" | "High" | "Critical";
  reporter: string;
  tech?: string;
};

const columns: { key: string; label: string; tone: string; tickets: Ticket[] }[] = [
  {
    key: "pending",
    label: "Pending Approval",
    tone: "bg-slate-100 text-slate-700",
    tickets: [
      { id: "MX-441", asset: "AF-VN02", issue: "Brakes squeaking on delivery van", priority: "High", reporter: "Marcus L." },
      { id: "MX-442", asset: "AF-0308", issue: "Chair hydraulic broken", priority: "Low", reporter: "Ana G." },
    ],
  },
  {
    key: "assigned",
    label: "Technician Assigned",
    tone: "bg-sky-100 text-sky-700",
    tickets: [
      { id: "MX-437", asset: "AF-0114", issue: "Battery drains overnight", priority: "Medium", reporter: "Priya S.", tech: "Ken W." },
    ],
  },
  {
    key: "progress",
    label: "In Progress",
    tone: "bg-amber-100 text-amber-700",
    tickets: [
      { id: "MX-431", asset: "AF-0221", issue: "Projector flickering", priority: "Medium", reporter: "Sara C.", tech: "Ken W." },
      { id: "MX-429", asset: "AF-0505", issue: "Dead pixels on monitor", priority: "Low", reporter: "Ravi K.", tech: "Mei T." },
    ],
  },
  {
    key: "resolved",
    label: "Resolved",
    tone: "bg-emerald-100 text-emerald-700",
    tickets: [
      { id: "MX-420", asset: "AF-0101", issue: "Keyboard replacement", priority: "Medium", reporter: "Ravi K.", tech: "Ken W." },
      { id: "MX-418", asset: "AF-0412", issue: "Standing desk motor", priority: "High", reporter: "Facilities", tech: "Mei T." },
    ],
  },
];

const priorityColor = {
  Low: "bg-slate-100 text-slate-700 border-slate-200",
  Medium: "bg-sky-100 text-sky-700 border-sky-200",
  High: "bg-amber-100 text-amber-800 border-amber-200",
  Critical: "bg-red-100 text-red-700 border-red-200",
};

function MaintenancePage() {
  const { can } = useRole();
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Maintenance</h1>
          <p className="text-sm text-slate-500">Track approval and repair workflow for every ticket.</p>
        </div>
        <Button className="bg-slate-900 hover:bg-slate-800">
          <Plus className="h-4 w-4" /> Report Issue
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {columns.map((col) => (
          <div key={col.key} className="flex flex-col gap-3 rounded-lg bg-white border border-slate-200 p-3 min-h-[400px]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className={cn("rounded-full px-2 py-0.5 text-xs font-medium", col.tone)}>
                  {col.label}
                </span>
                <span className="text-xs text-slate-500">{col.tickets.length}</span>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              {col.tickets.map((t) => (
                <Card key={t.id} className="border-slate-200 p-3 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] text-slate-500">{t.asset}</span>
                    <Badge variant="outline" className={priorityColor[t.priority]}>
                      {t.priority}
                    </Badge>
                  </div>
                  <p className="mt-1.5 text-sm font-medium text-slate-900">{t.issue}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    #{t.id} · {t.reporter}
                    {t.tech && <> · <span className="text-slate-700">{t.tech}</span></>}
                  </p>

                  {col.key === "pending" && can.canApprove && (
                    <div className="mt-3 flex gap-2">
                      <Button size="sm" className="flex-1 bg-emerald-600 hover:bg-emerald-700">
                        <Check className="h-3.5 w-3.5" /> Approve
                      </Button>
                      <Button size="sm" variant="destructive" className="flex-1">
                        <X className="h-3.5 w-3.5" /> Reject
                      </Button>
                    </div>
                  )}
                  {col.key === "pending" && !can.canApprove && (
                    <p className="mt-3 rounded-md bg-slate-50 border border-slate-200 px-2 py-1.5 text-[11px] text-slate-500">
                      Awaiting Asset Manager approval
                    </p>
                  )}
                </Card>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
