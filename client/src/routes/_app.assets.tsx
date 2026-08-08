import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { Plus, Search, MoreHorizontal, Loader2 } from "lucide-react";
import { statusClasses } from "@/lib/status";
import { useAuth } from "@/lib/auth";
import { api } from "@/lib/api";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/assets")({
  component: AssetDirectory,
});

function AssetDirectory() {
  const { can } = useAuth();
  const [assets, setAssets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");

  const fetchAssets = async () => {
    try {
      const { data } = await api.get("/assets");
      setAssets(data);
    } catch (error) {
      toast.error("Failed to fetch assets");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssets();
  }, []);

  const filtered = assets.filter(
    (a) =>
      a.assetTag.toLowerCase().includes(q.toLowerCase()) ||
      a.name.toLowerCase().includes(q.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Asset Directory</h1>
          <p className="text-sm text-slate-500">All registered assets across the organization.</p>
        </div>
        {can.manageAssets && <RegisterSheet onSuccess={fetchAssets} />}
      </div>

      <Card className="border-slate-200">
        <CardContent className="p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                placeholder="Search by tag or name…"
                className="pl-8"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </div>
            {/* Status filtering logic can be hooked up here later by passing query params to fetchAssets */}
            <Select>
              <SelectTrigger className="w-full sm:w-48"><SelectValue placeholder="Category" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All categories</SelectItem>
              </SelectContent>
            </Select>
            <Select>
              <SelectTrigger className="w-full sm:w-48"><SelectValue placeholder="Status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="AVAILABLE">Available</SelectItem>
                <SelectItem value="ALLOCATED">Allocated</SelectItem>
                <SelectItem value="UNDER_MAINTENANCE">Maintenance</SelectItem>
                <SelectItem value="DISPOSED">Disposed</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card className="border-slate-200">
        <CardContent className="p-0">
          {loading ? (
            <div className="p-8 flex justify-center"><Loader2 className="h-6 w-6 animate-spin text-slate-400" /></div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Asset Tag</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Lifecycle</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead className="w-12" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((a) => (
                  <TableRow key={a.id}>
                    <TableCell className="font-mono text-xs text-slate-700">{a.assetTag}</TableCell>
                    <TableCell className="font-medium">{a.name}</TableCell>
                    <TableCell className="text-slate-600">{a.category?.name || "—"}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={statusClasses(a.status)}>{a.status}</Badge>
                    </TableCell>
                    <TableCell className="text-slate-600">{a.department?.name || "—"}</TableCell>
                    <TableCell>
                      <Button size="icon" variant="ghost">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {filtered.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-6 text-slate-500">No assets found.</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function RegisterSheet({ onSuccess }: { onSuccess: () => void }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);
  
  // Form State
  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [serialNumber, setSerialNumber] = useState("");
  const [condition, setCondition] = useState("");
  const [location, setLocation] = useState("");
  const [isShared, setIsShared] = useState(false);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const { data } = await api.get("/org/categories");
        setCategories(data);
      } catch (error) {
        console.error("Failed to load categories");
      }
    };
    if (open) fetchCategories();
  }, [open]);

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await api.post("/assets", {
        name,
        categoryId,
        serialNumber,
        condition,
        location,
        isShared,
        acquisitionDate: new Date().toISOString(), // Standardizing default required backend fields
        acquisitionCost: 0, 
      });
      toast.success("Asset registered successfully");
      setOpen(false);
      onSuccess();
      
      // Reset Form
      setName(""); setCategoryId(""); setSerialNumber(""); 
      setCondition(""); setLocation(""); setIsShared(false);
    } catch (error: any) {
      toast.error(error.response?.data?.error || "Failed to register asset");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button className="bg-slate-900 hover:bg-slate-800">
          <Plus className="h-4 w-4 mr-2" /> Register Asset
        </Button>
      </SheetTrigger>
      <SheetContent className="sm:max-w-md overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Register new asset</SheetTitle>
          <SheetDescription>
            The asset tag is generated automatically by the system.
          </SheetDescription>
        </SheetHeader>

        <div className="grid gap-4 px-1 py-4">
          <div className="grid gap-2">
            <Label>Name</Label>
            <Input placeholder="e.g. Dell XPS 15" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          
          <div className="grid gap-2">
            <Label>Category</Label>
            <Select value={categoryId} onValueChange={setCategoryId}>
              <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <Label>Serial No.</Label>
            <Input placeholder="SN-XXXXXX" value={serialNumber} onChange={(e) => setSerialNumber(e.target.value)} />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-2">
              <Label>Condition</Label>
              <Select value={condition} onValueChange={setCondition}>
                <SelectTrigger><SelectValue placeholder="Condition" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="NEW">New</SelectItem>
                  <SelectItem value="GOOD">Good</SelectItem>
                  <SelectItem value="FAIR">Fair</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Location</Label>
              <Input placeholder="e.g. HQ – Floor 3" value={location} onChange={(e) => setLocation(e.target.value)} />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-md border border-slate-200 bg-slate-50 px-3 py-2.5 mt-2">
            <div>
              <p className="text-sm font-medium">Shared / Bookable</p>
              <p className="text-xs text-slate-500">Makes this asset reservable by employees.</p>
            </div>
            <Switch checked={isShared} onCheckedChange={setIsShared} />
          </div>
        </div>

        <SheetFooter className="mt-4">
          <Button onClick={handleSubmit} disabled={loading} className="w-full bg-slate-900 hover:bg-slate-800">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Register asset"}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}