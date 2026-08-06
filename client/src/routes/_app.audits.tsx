import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { AlertTriangle, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_app/audits")({
  component: AuditsPage,
});

const cycles = [
  { id: "AUD-2026-Q3", name: "Q3 2026 · Electronics", start: "Jul 01", end: "Jul 31", progress: 62, assets: 320, status: "Active" },
  { id: "AUD-2026-VN", name: "Vehicle Fleet · Mid-year", start: "Jun 15", end: "Jul 15", progress: 88, assets: 34, status: "Active" },
  { id: "AUD-2026-FR", name: "Furniture · HQ Floor 3", start: "Jul 08", end: "Jul 20", progress: 24, assets: 96, status: "Active" },
];

const auditRows = [
  { tag: "AF-0101", name: "MacBook Pro 14\"", location: "HQ · F3", state: "verified" as const },
  { tag: "AF-0114", name: "MacBook Pro 16\"", location: "Remote", state: "missing" as const },
  { tag: "AF-0221", name: "Epson Projector", location: "Room A", state: "verified" as const },
  { tag: "AF-0505", name: "Dell UltraSharp", location: "HQ · F3", state: "damaged" as const },
  { tag: "AF-0701", name: "iPad Air", location: "HQ · F2", state: "verified" as const },
  { tag: "AF-0805", name: "Logitech Headset", location: "HQ · F3", state: null as null | "verified" | "missing" | "damaged" },
];

function AuditsPage() {
  const [selected, setSelected] = useState(cycles[0].id);
  const [rows, setRows] = useState(auditRows);

  const discrepancies = rows.filter((r) => r.state === "missing" || r.state === "damaged");

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Asset Audits</h1>
          <p className="text-sm text-slate-500">Run inventory verification cycles and log discrepancies.</p>
        </div>
        <Button className="bg-slate-900 hover:bg-slate-800">
          <Plus className="h-4 w-4" /> Create Audit Cycle
        </Button>
      </div>

      {/* Cycles */}
      <div className="grid gap-3 md:grid-cols-3">
        {cycles.map((c) => {
          const active = selected === c.id;
          return (
            <button
              key={c.id}
              onClick={() => setSelected(c.id)}
              className={cn(
                "text-left rounded-lg border bg-white p-4 transition-shadow hover:shadow-sm",
                active ? "border-slate-900 ring-1 ring-slate-900" : "border-slate-200",
              )}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-slate-500">{c.id}</span>
                <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200" variant="outline">
                  {c.status}
                </Badge>
              </div>
              <p className="mt-1 text-sm font-semibold text-slate-900">{c.name}</p>
              <p className="text-xs text-slate-500">{c.start} → {c.end} · {c.assets} assets</p>
              <div className="mt-3">
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="text-slate-500">Progress</span>
                  <span className="font-medium">{c.progress}%</span>
                </div>
                <Progress value={c.progress} className="h-1.5" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Auditor view + discrepancies */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="border-slate-200 lg:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Auditor View · {selected}</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Asset</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Verification</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((r, idx) => (
                  <TableRow key={r.tag}>
                    <TableCell>
                      <p className="font-mono text-xs text-slate-500">{r.tag}</p>
                      <p className="text-sm font-medium">{r.name}</p>
                    </TableCell>
                    <TableCell className="text-slate-600">{r.location}</TableCell>
                    <TableCell>
                      <RadioGroup
                        value={r.state ?? ""}
                        onValueChange={(v) => {
                          const next = [...rows];
                          next[idx] = { ...r, state: v as typeof r.state };
                          setRows(next);
                        }}
                        className="flex gap-3"
                      >
                        {(["verified", "missing", "damaged"] as const).map((opt) => (
                          <label
                            key={opt}
                            htmlFor={`${r.tag}-${opt}`}
                            className={cn(
                              "flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs cursor-pointer",
                              r.state === opt
                                ? opt === "verified"
                                  ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                                  : opt === "missing"
                                  ? "border-red-300 bg-red-50 text-red-700"
                                  : "border-amber-300 bg-amber-50 text-amber-700"
                                : "border-slate-200 bg-white text-slate-600",
                            )}
                          >
                            <RadioGroupItem id={`${r.tag}-${opt}`} value={opt} className="h-3 w-3" />
                            <Label htmlFor={`${r.tag}-${opt}`} className="capitalize cursor-pointer">
                              {opt}
                            </Label>
                          </label>
                        ))}
                      </RadioGroup>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card className="border-slate-200">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-red-600" />
              Discrepancy Report
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {discrepancies.length === 0 && (
              <p className="text-sm text-slate-500">No discrepancies flagged.</p>
            )}
            {discrepancies.map((d) => (
              <div
                key={d.tag}
                className={cn(
                  "rounded-md border p-3",
                  d.state === "missing"
                    ? "border-red-200 bg-red-50"
                    : "border-amber-200 bg-amber-50",
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-slate-600">{d.tag}</span>
                  <Badge
                    variant="outline"
                    className={
                      d.state === "missing"
                        ? "border-red-300 bg-white text-red-700"
                        : "border-amber-300 bg-white text-amber-700"
                    }
                  >
                    {d.state}
                  </Badge>
                </div>
                <p className="mt-1 text-sm font-medium text-slate-900">{d.name}</p>
                <p className="text-xs text-slate-500">Last known at {d.location}</p>
              </div>
            ))}
            <Button variant="outline" className="w-full">Generate Full Report</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
