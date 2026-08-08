import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Plus, Loader2, Wrench, CheckCircle, XCircle } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_app/maintenance")({
  component: MaintenancePage,
});

function MaintenancePage() {
  const { user, can } = useAuth();
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchRequests = async () => {
    try {
      const { data } = await api.get("/maintenance");
      setRequests(data);
    } catch (error) {
      toast.error("Failed to load maintenance requests");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleAction = async (id: string, action: "approve" | "reject" | "resolve") => {
    try {
      await api.post(`/maintenance/${id}/${action}`);
      toast.success(`Request ${action}d successfully`);
      fetchRequests();
    } catch (error: any) {
      toast.error(error.response?.data?.error || `Failed to ${action} request`);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "PENDING": return "bg-amber-100 text-amber-800 border-amber-200";
      case "APPROVED": return "bg-sky-100 text-sky-800 border-sky-200";
      case "RESOLVED": return "bg-emerald-100 text-emerald-800 border-emerald-200";
      case "REJECTED": return "bg-red-100 text-red-800 border-red-200";
      default: return "bg-slate-100 text-slate-800 border-slate-200";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Maintenance & Repairs</h1>
          <p className="text-sm text-slate-500">Track and manage asset repair tickets.</p>
        </div>
        <RaiseRequestSheet onSuccess={fetchRequests} />
      </div>

      <Card className="border-slate-200">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Active Tickets</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex justify-center p-8"><Loader2 className="h-6 w-6 animate-spin text-slate-400" /></div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Asset</TableHead>
                  <TableHead>Issue Description</TableHead>
                  <TableHead>Reported By</TableHead>
                  <TableHead>Status</TableHead>
                  {can.manageAssets && <TableHead className="text-right">Manager Actions</TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {requests.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell>
                      <p className="font-mono text-xs text-slate-500">{r.asset?.assetTag}</p>
                      <p className="font-medium text-sm">{r.asset?.name}</p>
                    </TableCell>
                    <TableCell className="max-w-xs truncate text-slate-600">{r.description}</TableCell>
                    <TableCell className="text-slate-600">{r.employee?.name}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={cn(getStatusColor(r.status))}>
                        {r.status}
                      </Badge>
                    </TableCell>
                    {can.manageAssets && (
                      <TableCell className="text-right space-x-2">
                        {r.status === "PENDING" && (
                          <>
                            <Button size="sm" variant="outline" className="text-emerald-600 hover:text-emerald-700" onClick={() => handleAction(r.id, "approve")}>
                              <CheckCircle className="h-4 w-4 mr-1" /> Approve
                            </Button>
                            <Button size="sm" variant="outline" className="text-red-600 hover:text-red-700" onClick={() => handleAction(r.id, "reject")}>
                              <XCircle className="h-4 w-4 mr-1" /> Reject
                            </Button>
                          </>
                        )}
                        {r.status === "APPROVED" && (
                          <Button size="sm" className="bg-slate-900 hover:bg-slate-800" onClick={() => handleAction(r.id, "resolve")}>
                            <Wrench className="h-4 w-4 mr-1" /> Mark Resolved
                          </Button>
                        )}
                      </TableCell>
                    )}
                  </TableRow>
                ))}
                {requests.length === 0 && (
                  <TableRow><TableCell colSpan={5} className="text-center py-6 text-slate-500">No maintenance tickets found.</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function RaiseRequestSheet({ onSuccess }: { onSuccess: () => void }) {
  const [open, setOpen] = useState(false);
  const [assetId, setAssetId] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!assetId || !description) return toast.error("Please fill all fields");
    setLoading(true);
    try {
      await api.post("/maintenance", { assetId, description });
      toast.success("Maintenance request submitted");
      setOpen(false);
      setAssetId("");
      setDescription("");
      onSuccess();
    } catch (error: any) {
      toast.error(error.response?.data?.error || "Failed to submit request");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button className="bg-slate-900 hover:bg-slate-800">
          <Plus className="h-4 w-4 mr-2" /> Report Issue
        </Button>
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Report an Issue</SheetTitle>
          <SheetDescription>Submit a maintenance or repair ticket for a damaged asset.</SheetDescription>
        </SheetHeader>
        <div className="grid gap-4 py-6">
          <div className="grid gap-2">
            <Label>Asset ID (UUID)</Label>
            <Input placeholder="Enter Asset UUID..." value={assetId} onChange={(e) => setAssetId(e.target.value)} />
          </div>
          <div className="grid gap-2">
            <Label>Description</Label>
            <Input placeholder="Describe the problem..." value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
        </div>
        <SheetFooter>
          <Button onClick={handleSubmit} disabled={loading} className="w-full bg-slate-900 hover:bg-slate-800">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Submit Ticket"}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}