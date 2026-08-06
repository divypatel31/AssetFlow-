import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Boxes, ShieldCheck, TrendingUp, Users } from "lucide-react";

export const Route = createFileRoute("/login")({
  component: LoginPage,
});

function LoginPage() {
  const [tab, setTab] = useState("login");

  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-2 bg-white">
      {/* Left: Branding */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-slate-900 p-12 text-white lg:flex">
        <div className="flex items-center gap-2">
          <div className="grid h-9 w-9 place-items-center rounded-md bg-white text-slate-900 text-sm font-bold">
            AF
          </div>
          <span className="text-lg font-semibold">AssetFlow</span>
        </div>

        <div className="relative z-10 max-w-md">
          <h1 className="text-4xl font-bold tracking-tight">
            Every asset, accounted for.
          </h1>
          <p className="mt-4 text-slate-300">
            Track allocations, book shared resources, schedule maintenance, and audit
            your inventory — all from one enterprise-ready workspace.
          </p>

          <ul className="mt-10 space-y-4">
            {[
              { icon: Boxes, label: "Unified asset directory across departments" },
              { icon: Users, label: "Role-based access & approval workflows" },
              { icon: ShieldCheck, label: "Full audit trail on every asset event" },
              { icon: TrendingUp, label: "Utilization insights that cut idle spend" },
            ].map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-3 text-sm text-slate-200">
                <span className="grid h-8 w-8 place-items-center rounded-md bg-white/10">
                  <Icon className="h-4 w-4" />
                </span>
                {label}
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs text-slate-400">© 2026 AssetFlow, Inc.</p>

        <div className="pointer-events-none absolute -right-40 -top-40 h-96 w-96 rounded-full bg-emerald-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-amber-500/10 blur-3xl" />
      </div>

      {/* Right: Auth */}
      <div className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden flex items-center gap-2">
            <div className="grid h-9 w-9 place-items-center rounded-md bg-slate-900 text-white text-sm font-bold">
              AF
            </div>
            <span className="text-lg font-semibold">AssetFlow</span>
          </div>

          <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
            {tab === "login" ? "Welcome back" : "Create your account"}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {tab === "login"
              ? "Sign in to your workspace to continue."
              : "New accounts start with Employee access."}
          </p>

          <Tabs value={tab} onValueChange={setTab} className="mt-6">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login">Login</TabsTrigger>
              <TabsTrigger value="signup">Create Account</TabsTrigger>
            </TabsList>

            <TabsContent value="login" className="mt-6 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Work email</Label>
                <Input id="email" type="email" placeholder="you@company.com" />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                  <button className="text-xs font-medium text-slate-600 hover:text-slate-900">
                    Forgot password?
                  </button>
                </div>
                <Input id="password" type="password" placeholder="••••••••" />
              </div>
              <Button asChild className="w-full bg-slate-900 hover:bg-slate-800">
                <Link to="/">Sign in</Link>
              </Button>
            </TabsContent>

            <TabsContent value="signup" className="mt-6 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full name</Label>
                <Input id="name" placeholder="Jane Doe" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="s-email">Work email</Label>
                <Input id="s-email" type="email" placeholder="you@company.com" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="s-password">Password</Label>
                <Input id="s-password" type="password" placeholder="At least 8 characters" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dept">Department</Label>
                <Select>
                  <SelectTrigger id="dept">
                    <SelectValue placeholder="Select your department" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="eng">Engineering</SelectItem>
                    <SelectItem value="ops">Operations</SelectItem>
                    <SelectItem value="fin">Finance</SelectItem>
                    <SelectItem value="hr">Human Resources</SelectItem>
                    <SelectItem value="mkt">Marketing</SelectItem>
                    <SelectItem value="sales">Sales</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <p className="rounded-md bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-600">
                All new accounts are created with the <strong>Employee</strong> role.
                An admin can promote you later.
              </p>
              <Button asChild className="w-full bg-slate-900 hover:bg-slate-800">
                <Link to="/">Create account</Link>
              </Button>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
