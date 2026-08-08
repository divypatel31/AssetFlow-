import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { AlertTriangle, Plus, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/_app/audits")({
  component: AuditsPage,
});

function AuditsPage() {
  const { can } = useAuth();
  const [cycles, setCycles] = useState<any[]>([]);
  const [selectedCycle, setSelectedCycle] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchCycles = async () => {
    try {
      const { data } = await api.get("/audits");
      setCycles(data);
      if (data.length > 0 && !selectedCycle) {
        handleSelectCycle(data[0].id);
      }
    } catch (error) {
      toast.error("Failed to load audits");
    } finally {
      setLoading(false);
    }
  };

  const handleSelectCycle = async (id: string) => {
    try {
      const { data } = await api.get(`/audits/${id}`);
      setSelectedCycle(data);
    } catch (error) {
      toast.error("Failed to load audit details");
    }
  };

  useEffect(() => {
    fetchCycles();
  }, []);

  // Simplified auditor interface for Demo purposes (logs against a random active asset if no specific list is populated)
  const handleLogEntry = async (assetId: string, condition: string) => {
    if (!selectedCycle) return;
    setSubmitting(true);
    try {
      await api.post(`/audits/${selectedCycle.id}/entries`, { assetId, condition });
      toast.success("Entry logged");
      handleSelectCycle(selectedCycle.id); // Refresh cycle details
    } catch (error: any) {
      toast.error(error.response?.data?.error || "Failed to log entry");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="p-12 flex justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Asset Audits</h1>
          <p className="text-sm text-slate-500">Run inventory verification cycles and log discrepancies.</p>
        </div>
        {can.seeAudits && (
          <Button className="bg-slate-900 hover:bg-slate-800">
            <Plus className="h-4 w-4 mr-2" /> Create Audit Cycle
          </Button>
        )}
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        {cycles.map((c) => {
          const active = selectedCycle?.id === c.id;
          return (
            <button
              key={c.id}
              onClick={() => handleSelectCycle(c.id)}
              className={cn(
                "text-left rounded-lg border bg-white p-4 transition-shadow hover:shadow-sm",
                active ? "border-slate-900 ring-1 ring-slate-900" : "border-slate-200",
              )}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-slate-500 truncate max-w-[120px]">{c.id}</span>
                <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200" variant="outline">
                  {c.status}
                </Badge>
              </div>
              <p className="mt-1 text-sm font-semibold text-slate-900 truncate">{c.name}</p>
              <p className="text-xs text-slate-500">{new Date(c.startDate).toLocaleDateString()} → {new Date(c.endDate).toLocaleDateString()}</p>
            </button>
          );
        })}
        {cycles.length === 0 && <p className="text-slate-500 text-sm">No audit cycles exist yet.</p>}
      </div>

      {selectedCycle && (
        <div className="grid gap-4 lg:grid-cols-3 mt-6">
          <Card className="border-slate-200 lg:col-span-2">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Logged Entries · {selectedCycle.name}</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Asset Tag</TableHead>
                    <TableHead>Condition</TableHead>
                    <TableHead>Timestamp</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {selectedCycle.auditEntries?.map((r: any) => (
                    <TableRow key={r.id}>
                      <TableCell>
                        <p className="font-mono text-xs text-slate-500">{r.asset?.assetTag || r.assetId}</p>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={r.condition === "VERIFIED" ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"}>
                          {r.condition}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-slate-500 text-xs">{new Date(r.verifiedAt).toLocaleString()}</TableCell>
                    </TableRow>
                  ))}
                  {(!selectedCycle.auditEntries || selectedCycle.auditEntries.length === 0) && (
                    <TableRow><TableCell colSpan={3} className="text-center py-6 text-slate-500">No entries logged yet.</TableCell></TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card className="border-slate-200 h-fit">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-red-600" />
                Discrepancy Report
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {(!selectedCycle.discrepancies || selectedCycle.discrepancies.length === 0) && (
                <p className="text-sm text-slate-500">No discrepancies flagged.</p>
              )}
              {selectedCycle.discrepancies?.map((d: any) => (
                <div key={d.id} className="rounded-md border p-3 border-amber-200 bg-amber-50">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-slate-600">{d.asset?.assetTag || d.assetId}</span>
                  </div>
                  <p className="mt-1 text-sm font-medium text-slate-900">{d.description}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}