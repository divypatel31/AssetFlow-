import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { Plus, Search, MoreHorizontal } from "lucide-react";
import { statusClasses, type Lifecycle } from "@/lib/status";
import { useRole } from "@/lib/role";

export const Route = createFileRoute("/_app/assets")({
  component: AssetDirectory,
});

type Asset = {
  tag: string;
  name: string;
  category: string;
  status: Lifecycle;
  assignedTo: string;
};

const assets: Asset[] = [
  { tag: "AF-0101", name: "MacBook Pro 14\"", category: "Electronics", status: "Allocated", assignedTo: "Ravi Kumar" },
  { tag: "AF-0114", name: "MacBook Pro 16\"", category: "Electronics", status: "Allocated", assignedTo: "Priya Sharma" },
  { tag: "AF-0221", name: "Epson Projector EX5280", category: "Electronics", status: "Reserved", assignedTo: "Room A" },
  { tag: "AF-0308", name: "Ergonomic Chair", category: "Furniture", status: "Available", assignedTo: "—" },
  { tag: "AF-0412", name: "Standing Desk", category: "Furniture", status: "Available", assignedTo: "—" },
  { tag: "AF-VN02", name: "Delivery Van #2", category: "Vehicles", status: "Maintenance", assignedTo: "Fleet Ops" },
  { tag: "AF-0505", name: "Dell UltraSharp 27\"", category: "Electronics", status: "Allocated", assignedTo: "Sara Chen" },
  { tag: "AF-0612", name: "Whiteboard 6ft", category: "Furniture", status: "Retired", assignedTo: "—" },
  { tag: "AF-0701", name: "iPad Air", category: "Electronics", status: "Available", assignedTo: "—" },
];

function AssetDirectory() {
  const { can } = useRole();
  const [q, setQ] = useState("");
  const filtered = assets.filter(
    (a) =>
      a.tag.toLowerCase().includes(q.toLowerCase()) ||
      a.name.toLowerCase().includes(q.toLowerCase()),
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Asset Directory</h1>
          <p className="text-sm text-slate-500">All registered assets across the organization.</p>
        </div>
        {can.canRegisterAsset && <RegisterSheet />}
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
            <Select>
              <SelectTrigger className="w-full sm:w-48"><SelectValue placeholder="Category" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All categories</SelectItem>
                <SelectItem value="electronics">Electronics</SelectItem>
                <SelectItem value="furniture">Furniture</SelectItem>
                <SelectItem value="vehicles">Vehicles</SelectItem>
              </SelectContent>
            </Select>
            <Select>
              <SelectTrigger className="w-full sm:w-48"><SelectValue placeholder="Status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="Available">Available</SelectItem>
                <SelectItem value="Allocated">Allocated</SelectItem>
                <SelectItem value="Reserved">Reserved</SelectItem>
                <SelectItem value="Maintenance">Maintenance</SelectItem>
                <SelectItem value="Retired">Retired</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card className="border-slate-200">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Asset Tag</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Lifecycle</TableHead>
                <TableHead>Assigned To</TableHead>
                <TableHead className="w-12" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((a) => (
                <TableRow key={a.tag}>
                  <TableCell className="font-mono text-xs text-slate-700">{a.tag}</TableCell>
                  <TableCell className="font-medium">{a.name}</TableCell>
                  <TableCell className="text-slate-600">{a.category}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={statusClasses(a.status)}>{a.status}</Badge>
                  </TableCell>
                  <TableCell className="text-slate-600">{a.assignedTo}</TableCell>
                  <TableCell>
                    <Button size="icon" variant="ghost">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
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

function RegisterSheet() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button className="bg-slate-900 hover:bg-slate-800">
          <Plus className="h-4 w-4" /> Register Asset
        </Button>
      </SheetTrigger>
      <SheetContent className="sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Register new asset</SheetTitle>
          <SheetDescription>
            The asset tag is generated automatically and cannot be edited.
          </SheetDescription>
        </SheetHeader>

        <div className="grid gap-4 px-4 py-2">
          <div className="grid gap-2">
            <Label>Name</Label>
            <Input placeholder="e.g. Dell XPS 15" />
          </div>
          <div className="grid gap-2">
            <Label>Category</Label>
            <Select>
              <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="electronics">Electronics</SelectItem>
                <SelectItem value="furniture">Furniture</SelectItem>
                <SelectItem value="vehicles">Vehicles</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-2">
              <Label>Asset Tag</Label>
              <Input readOnly value="AF-0805" className="font-mono bg-slate-50" />
            </div>
            <div className="grid gap-2">
              <Label>Serial No.</Label>
              <Input placeholder="SN-XXXXXX" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-2">
              <Label>Condition</Label>
              <Select>
                <SelectTrigger><SelectValue placeholder="Condition" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="new">New</SelectItem>
                  <SelectItem value="good">Good</SelectItem>
                  <SelectItem value="fair">Fair</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Location</Label>
              <Input placeholder="e.g. HQ – Floor 3" />
            </div>
          </div>
          <div className="flex items-center justify-between rounded-md border border-slate-200 bg-slate-50 px-3 py-2.5">
            <div>
              <p className="text-sm font-medium">Shared / Bookable</p>
              <p className="text-xs text-slate-500">Makes this asset reservable by employees.</p>
            </div>
            <Switch />
          </div>
        </div>

        <SheetFooter>
          <Button className="w-full bg-slate-900 hover:bg-slate-800">Register asset</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
