import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Label } from "@/components/ui/label";
import { AlertCircle, ArrowRight, Search, Send } from "lucide-react";
import { statusClasses } from "@/lib/status";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_app/allocation")({
  component: AllocationPage,
});

const assets = [
  { tag: "AF-0101", name: "MacBook Pro 14\"", status: "Allocated", holder: "Ravi K." },
  { tag: "AF-0114", name: "MacBook Pro 16\"", status: "Allocated", holder: "Priya" },
  { tag: "AF-0308", name: "Ergonomic Chair", status: "Available", holder: "—" },
  { tag: "AF-0412", name: "Standing Desk", status: "Available", holder: "—" },
  { tag: "AF-0505", name: "Dell UltraSharp 27\"", status: "Allocated", holder: "Sara" },
  { tag: "AF-0701", name: "iPad Air", status: "Available", holder: "—" },
];

const pending = [
  { id: "TR-2201", asset: "AF-0114", from: "Priya", to: "Marcus", stage: "Requested" },
  { id: "TR-2202", asset: "AF-0221", from: "Room A", to: "Room C", stage: "Approved" },
  { id: "TR-2199", asset: "AF-0101", from: "Ravi", to: "Ana", stage: "Re-allocated" },
];

function AllocationPage() {
  const [selected, setSelected] = useState(assets[1]);
  const isConflict = selected.status === "Allocated";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Asset Allocation & Transfer</h1>
        <p className="text-sm text-slate-500">Assign assets to employees or initiate transfer requests.</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        {/* Left: asset list */}
        <Card className="border-slate-200 lg:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Assets</CardTitle>
            <div className="relative mt-2">
              <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input placeholder="Search assets…" className="pl-8" />
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <ul className="max-h-[520px] divide-y divide-slate-100 overflow-auto">
              {assets.map((a) => {
                const active = selected.tag === a.tag;
                return (
                  <li key={a.tag}>
                    <button
                      onClick={() => setSelected(a)}
                      className={cn(
                        "flex w-full items-center justify-between px-4 py-3 text-left transition-colors hover:bg-slate-50",
                        active && "bg-slate-100",
                      )}
                    >
                      <div>
                        <p className="font-mono text-xs text-slate-500">{a.tag}</p>
                        <p className="text-sm font-medium text-slate-900">{a.name}</p>
                      </div>
                      <Badge variant="outline" className={statusClasses(a.status)}>
                        {a.status}
                      </Badge>
                    </button>
                  </li>
                );
              })}
            </ul>
          </CardContent>
        </Card>

        {/* Right: allocation panel */}
        <Card className="border-slate-200 lg:col-span-3">
          <CardHeader>
            <CardTitle className="text-base">Allocate {selected.tag}</CardTitle>
            <p className="text-sm text-slate-500">{selected.name}</p>
          </CardHeader>
          <CardContent className="space-y-4">
            {isConflict && (
              <Alert variant="destructive" className="border-red-200 bg-red-50 text-red-900">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Allocation conflict</AlertTitle>
                <AlertDescription className="text-red-800/90">
                  Error: Laptop {selected.tag} is currently held by <strong>{selected.holder}</strong>.
                  You can request a transfer instead.
                </AlertDescription>
                <div className="mt-3">
                  <Button size="sm" variant="destructive">
                    <Send className="h-4 w-4" /> Initiate Transfer Request
                  </Button>
                </div>
              </Alert>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label>Assign to</Label>
                <Input placeholder="Search employee…" />
              </div>
              <div className="grid gap-2">
                <Label>Expected return</Label>
                <Input type="date" />
              </div>
              <div className="grid gap-2 sm:col-span-2">
                <Label>Notes</Label>
                <Input placeholder="Optional handover notes" />
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline">Cancel</Button>
              <Button disabled={isConflict} className="bg-slate-900 hover:bg-slate-800">
                Confirm Allocation
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-slate-200">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Pending Transfer Requests</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Request ID</TableHead>
                <TableHead>Asset</TableHead>
                <TableHead>From → To</TableHead>
                <TableHead>Workflow</TableHead>
                <TableHead className="w-32" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {pending.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="font-mono text-xs">{p.id}</TableCell>
                  <TableCell className="font-mono text-xs">{p.asset}</TableCell>
                  <TableCell>
                    <span className="text-slate-600">{p.from}</span>
                    <ArrowRight className="inline h-3 w-3 mx-2 text-slate-400" />
                    <span className="text-slate-900 font-medium">{p.to}</span>
                  </TableCell>
                  <TableCell>
                    <WorkflowSteps stage={p.stage} />
                  </TableCell>
                  <TableCell>
                    <Button size="sm" variant="outline">View</Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

function WorkflowSteps({ stage }: { stage: string }) {
  const steps = ["Requested", "Approved", "Re-allocated"];
  const idx = steps.indexOf(stage);
  return (
    <div className="flex items-center gap-1.5">
      {steps.map((s, i) => (
        <div key={s} className="flex items-center gap-1.5">
          <span
            className={cn(
              "rounded-full px-2 py-0.5 text-[10px] font-medium",
              i <= idx
                ? "bg-emerald-100 text-emerald-700"
                : "bg-slate-100 text-slate-500",
            )}
          >
            {s}
          </span>
          {i < steps.length - 1 && <ArrowRight className="h-3 w-3 text-slate-300" />}
        </div>
      ))}
    </div>
  );
}
