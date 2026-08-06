import { createFileRoute } from "@tanstack/react-router";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Plus, Search, ShieldAlert } from "lucide-react";
import { useRole } from "@/lib/role";

export const Route = createFileRoute("/_app/org")({
  component: OrgSetup,
});

const departments = [
  { name: "Engineering", head: "Ravi Kumar", parent: "Technology", status: "Active" },
  { name: "IT Support", head: "Sara Chen", parent: "Technology", status: "Active" },
  { name: "Facilities", head: "Marcus Lee", parent: "Operations", status: "Active" },
  { name: "Finance", head: "Deepa Rao", parent: "—", status: "Active" },
  { name: "R&D", head: "—", parent: "Technology", status: "Inactive" },
];

const categories = [
  { name: "Electronics", count: 512, fields: "Serial No., Warranty, RAM, CPU" },
  { name: "Furniture", count: 214, fields: "Material, Dimensions" },
  { name: "Vehicles", count: 34, fields: "Reg. No., Fuel Type, Mileage" },
  { name: "Tools & Equipment", count: 168, fields: "Calibration Date, Owner Dept" },
];

const employees = [
  { name: "Priya Sharma", email: "priya@acme.co", dept: "Engineering", role: "Employee", status: "Active" },
  { name: "Ravi Kumar", email: "ravi@acme.co", dept: "Engineering", role: "Department Head", status: "Active" },
  { name: "Sara Chen", email: "sara@acme.co", dept: "IT Support", role: "Asset Manager", status: "Active" },
  { name: "Marcus Lee", email: "marcus@acme.co", dept: "Facilities", role: "Department Head", status: "Active" },
  { name: "Ana Garcia", email: "ana@acme.co", dept: "Finance", role: "Employee", status: "Invited" },
];

function OrgSetup() {
  const { role, can } = useRole();

  if (!can.canSeeOrgSetup) {
    return (
      <div className="mx-auto max-w-lg py-16 text-center">
        <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-red-100 text-red-700">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <h1 className="mt-4 text-xl font-semibold text-slate-900">Access denied</h1>
        <p className="mt-2 text-sm text-slate-500">
          Organization Setup is restricted to Admins. You are currently viewing as{" "}
          <strong>{role}</strong>.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Organization Setup</h1>
          <p className="text-sm text-slate-500">Manage departments, asset categories, and users.</p>
        </div>
        <Button className="bg-slate-900 hover:bg-slate-800">
          <Plus className="h-4 w-4" /> Add
        </Button>
      </div>

      <Tabs defaultValue="departments">
        <TabsList>
          <TabsTrigger value="departments">Departments</TabsTrigger>
          <TabsTrigger value="categories">Asset Categories</TabsTrigger>
          <TabsTrigger value="employees">Employee Directory</TabsTrigger>
        </TabsList>

        <TabsContent value="departments" className="mt-4">
          <Card className="border-slate-200">
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Dept Head</TableHead>
                    <TableHead>Parent Dept</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="w-12" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {departments.map((d) => (
                    <TableRow key={d.name}>
                      <TableCell className="font-medium">{d.name}</TableCell>
                      <TableCell>{d.head}</TableCell>
                      <TableCell className="text-slate-500">{d.parent}</TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={
                            d.status === "Active"
                              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                              : "border-slate-200 bg-slate-50 text-slate-600"
                          }
                        >
                          {d.status}
                        </Badge>
                      </TableCell>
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
        </TabsContent>

        <TabsContent value="categories" className="mt-4">
          <Card className="border-slate-200">
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Category</TableHead>
                    <TableHead>Total Assets</TableHead>
                    <TableHead>Custom Fields</TableHead>
                    <TableHead className="w-12" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {categories.map((c) => (
                    <TableRow key={c.name}>
                      <TableCell className="font-medium">{c.name}</TableCell>
                      <TableCell>{c.count}</TableCell>
                      <TableCell className="text-slate-600">{c.fields}</TableCell>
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
        </TabsContent>

        <TabsContent value="employees" className="mt-4 space-y-3">
          <div className="relative max-w-sm">
            <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input placeholder="Search employees…" className="pl-8" />
          </div>
          <Card className="border-slate-200">
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="w-24" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {employees.map((e) => (
                    <TableRow key={e.email}>
                      <TableCell className="font-medium">{e.name}</TableCell>
                      <TableCell className="text-slate-600">{e.email}</TableCell>
                      <TableCell>{e.dept}</TableCell>
                      <TableCell>
                        <Badge variant="secondary">{e.role}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={
                            e.status === "Active"
                              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                              : "border-amber-200 bg-amber-50 text-amber-700"
                          }
                        >
                          {e.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="outline" size="sm">
                              Edit Role
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Promote to</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem>Employee</DropdownMenuItem>
                            <DropdownMenuItem>Department Head</DropdownMenuItem>
                            <DropdownMenuItem>Asset Manager</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
