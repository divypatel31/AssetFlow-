import { createFileRoute } from "@tanstack/react-router";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/_app/reports")({
  component: ReportsPage,
});

const utilData = [
  { month: "Jan", allocated: 620, available: 380 },
  { month: "Feb", allocated: 660, available: 340 },
  { month: "Mar", allocated: 700, available: 300 },
  { month: "Apr", allocated: 720, available: 320 },
  { month: "May", allocated: 780, available: 300 },
  { month: "Jun", allocated: 810, available: 290 },
  { month: "Jul", allocated: 842, available: 284 },
];

const maintData = [
  { name: "Electronics", value: 42, color: "#0ea5e9" },
  { name: "Vehicles", value: 26, color: "#f59e0b" },
  { name: "Furniture", value: 14, color: "#10b981" },
  { name: "Tools", value: 18, color: "#8b5cf6" },
];

const heatData = [
  { slot: "8AM", Mon: 3, Tue: 4, Wed: 2, Thu: 5, Fri: 1 },
  { slot: "10AM", Mon: 6, Tue: 8, Wed: 7, Thu: 9, Fri: 4 },
  { slot: "12PM", Mon: 4, Tue: 5, Wed: 6, Thu: 4, Fri: 3 },
  { slot: "2PM", Mon: 7, Tue: 9, Wed: 8, Thu: 10, Fri: 6 },
  { slot: "4PM", Mon: 5, Tue: 6, Wed: 5, Thu: 7, Fri: 3 },
];

function ReportsPage() {
  const { user } = useAuth();
  
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Reports & Analytics</h1>
        <p className="text-sm text-slate-500">Utilization, maintenance, and booking trends for your organization.</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="border-slate-200">
          <CardHeader>
            <CardTitle className="text-base">Asset Utilization Trends</CardTitle>
            <p className="text-xs text-slate-500">Allocated vs. available assets over time.</p>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={utilData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} />
                <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid #e2e8f0" }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="allocated" stackId="a" fill="#f59e0b" name="Allocated" radius={[0, 0, 0, 0]} />
                <Bar dataKey="available" stackId="a" fill="#10b981" name="Available" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-slate-200">
          <CardHeader>
            <CardTitle className="text-base">Maintenance Frequency</CardTitle>
            <p className="text-xs text-slate-500">Tickets by category, last 90 days.</p>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid #e2e8f0" }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Pie
                  data={maintData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={90}
                  paddingAngle={2}
                >
                  {maintData.map((d, i) => (
                    <Cell key={i} fill={d.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card className="border-slate-200">
        <CardHeader>
          <CardTitle className="text-base">Resource Booking · Peak Windows</CardTitle>
          <p className="text-xs text-slate-500">Bookings per time slot across the working week.</p>
        </CardHeader>
        <CardContent className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={heatData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="slot" stroke="#64748b" fontSize={12} />
              <YAxis stroke="#64748b" fontSize={12} />
              <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid #e2e8f0" }} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="Mon" stackId="w" fill="#0ea5e9" />
              <Bar dataKey="Tue" stackId="w" fill="#22c55e" />
              <Bar dataKey="Wed" stackId="w" fill="#f59e0b" />
              <Bar dataKey="Thu" stackId="w" fill="#8b5cf6" />
              <Bar dataKey="Fri" stackId="w" fill="#ef4444" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}