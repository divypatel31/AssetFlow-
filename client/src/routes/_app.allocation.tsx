import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Label } from "@/components/ui/label";
import { AlertCircle, ArrowRight, Search, Send, Loader2 } from "lucide-react";
import { statusClasses } from "@/lib/status";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/allocation")({
  component: AllocationPage,
});

function AllocationPage() {
  const [assets, setAssets] = useState<any[]>([]);
  const [transfers, setTransfers] = useState<any[]>([]);
  const [selected, setSelected] = useState<any>(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  // Form State
  const [employeeId, setEmployeeId] = useState("");
  const [expectedReturnDate, setExpectedReturnDate] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  const fetchData = async () => {
    try {
      const [assetsRes, transfersRes] = await Promise.all([
        api.get("/assets"),
        api.get("/transfers")
      ]);
      setAssets(assetsRes.data);
      setTransfers(transfersRes.data);
      if (assetsRes.data.length > 0 && !selected) {
        setSelected(assetsRes.data[0]);
      }
    } catch (error) {
      toast.error("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAllocate = async () => {
    if (!employeeId) return toast.error("Please provide an Employee ID");
    setActionLoading(true);
    try {
      await api.post("/allocations", {
        assetId: selected.id,
        employeeId,
        expectedReturnDate: expectedReturnDate || null,
      });
      toast.success("Asset allocated successfully");
      fetchData();
      setEmployeeId("");
      setExpectedReturnDate("");
    } catch (error: any) {
      toast.error(error.response?.data?.error || "Failed to allocate asset");
    } finally {
      setActionLoading(false);
    }
  };

  const handleTransferRequest = async () => {
    // Find active allocation id for the selected asset (backend doesn't nest it immediately in getAssets, so this assumes we fetched it or it's provided)
    // Note: If you don't have allocation ID readily available in the getAssets array, 
    // a real production app would fetch /assets/:id to get the current allocation.
    toast.info("Transfer functionality requires full allocation details. Connect this via /api/assets/:id in a modal.");
  };

  const filteredAssets = assets.filter(a => 
    a.name.toLowerCase().includes(search.toLowerCase()) || 
    a.assetTag.toLowerCase().includes(search.toLowerCase())
  );

  const isConflict = selected?.status !== "AVAILABLE";
  const activeHolder = selected?.status === "ALLOCATED" ? "an employee" : "unavailable";

  if (loading) {
    return <div className="flex justify-center p-12"><Loader2 className="h-8 w-8 animate-spin text-slate-400" /></div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Asset Allocation & Transfer</h1>
        <p className="text-sm text-slate-500">Assign assets to employees or initiate transfer requests.</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <Card className="border-slate-200 lg:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Assets</CardTitle>
            <div className="relative mt-2">
              <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input 
                placeholder="Search assets…" 
                className="pl-8" 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <ul className="max-h-[520px] divide-y divide-slate-100 overflow-auto">
              {filteredAssets.map((a) => {
                const active = selected?.id === a.id;
                return (
                  <li key={a.id}>
                    <button
                      onClick={() => setSelected(a)}
                      className={cn(
                        "flex w-full items-center justify-between px-4 py-3 text-left transition-colors hover:bg-slate-50",
                        active && "bg-slate-100",
                      )}
                    >
                      <div>
                        <p className="font-mono text-xs text-slate-500">{a.assetTag}</p>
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
        {selected && (
          <Card className="border-slate-200 lg:col-span-3 h-fit">
            <CardHeader>
              <CardTitle className="text-base">Allocate {selected.assetTag}</CardTitle>
              <p className="text-sm text-slate-500">{selected.name}</p>
            </CardHeader>
            <CardContent className="space-y-4">
              {isConflict && (
                <Alert variant="destructive" className="border-red-200 bg-red-50 text-red-900">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Allocation conflict</AlertTitle>
                  <AlertDescription className="text-red-800/90">
                    Error: This asset is currently <strong>{activeHolder}</strong>.
                    You must request a transfer or return it first.
                  </AlertDescription>
                  <div className="mt-3">
                    <Button size="sm" variant="destructive" onClick={handleTransferRequest}>
                      <Send className="h-4 w-4 mr-2" /> Initiate Transfer Request
                    </Button>
                  </div>
                </Alert>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label>Assign to (Employee ID)</Label>
                  <Input 
                    placeholder="Enter Employee UUID" 
                    value={employeeId}
                    onChange={(e) => setEmployeeId(e.target.value)}
                    disabled={isConflict}
                  />
                </div>
                <div className="grid gap-2">
                  <Label>Expected return</Label>
                  <Input 
                    type="date" 
                    value={expectedReturnDate}
                    onChange={(e) => setExpectedReturnDate(e.target.value)}
                    disabled={isConflict}
                  />
                </div>
                <div className="grid gap-2 sm:col-span-2">
                  <Label>Notes</Label>
                  <Input placeholder="Optional handover notes" disabled={isConflict} />
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => {setEmployeeId(""); setExpectedReturnDate("")}}>Clear</Button>
                <Button disabled={isConflict || actionLoading} onClick={handleAllocate} className="bg-slate-900 hover:bg-slate-800">
                  {actionLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Confirm Allocation"}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      <Card className="border-slate-200">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Pending Transfer Requests</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Asset</TableHead>
                <TableHead>From Employee</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date Requested</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transfers.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="font-mono text-xs">{p.allocation?.asset?.assetTag || 'Unknown'}</TableCell>
                  <TableCell className="text-slate-600">{p.allocation?.employee?.name || 'Unknown'}</TableCell>
                  <TableCell>
                    <WorkflowSteps stage={p.status} />
                  </TableCell>
                  <TableCell className="text-slate-500">{new Date(p.createdAt).toLocaleDateString()}</TableCell>
                </TableRow>
              ))}
              {transfers.length === 0 && (
                <TableRow><TableCell colSpan={4} className="text-center py-6 text-slate-500">No active transfer requests.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

function WorkflowSteps({ stage }: { stage: string }) {
  const isApproved = stage === "APPROVED";
  const isRejected = stage === "REJECTED";
  
  return (
    <div className="flex items-center gap-1.5">
      <div className="flex items-center gap-1.5">
        <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-medium", stage === "REQUESTED" ? "bg-amber-100 text-amber-700" : (isApproved ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"))}>
          {stage}
        </span>
      </div>
    </div>
  );
}