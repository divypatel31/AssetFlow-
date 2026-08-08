import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Info, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api";

export const Route = createFileRoute("/_app/logs")({
  component: LogsPage,
});

function LogsPage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const { data } = await api.get("/dashboard/recent-activity");
        setLogs(data);
      } catch (error) {
        console.error("Failed to fetch logs", error);
      } finally {
        setLoading(false);
      }
    };
    fetchLogs();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Activity Logs & Notifications</h1>
        <p className="text-sm text-slate-500">A full timeline of system events across AssetFlow.</p>
      </div>

      <Tabs defaultValue="all">
        <TabsList>
          <TabsTrigger value="all">All Events</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="mt-4">
          <Card className="border-slate-200">
            <CardContent className="p-6">
              {loading ? (
                <div className="flex justify-center p-8"><Loader2 className="h-6 w-6 animate-spin text-slate-400" /></div>
              ) : logs.length === 0 ? (
                <p className="text-center text-slate-500 py-8">No activity logs found.</p>
              ) : (
                <ol className="relative border-l border-slate-200 pl-8">
                  {logs.map((log) => (
                    <li key={log.id} className="mb-6 last:mb-0">
                      <span className="absolute -left-3 grid h-6 w-6 place-items-center rounded-full ring-4 bg-slate-100 text-slate-600 ring-slate-200">
                        <Info className="h-3 w-3" />
                      </span>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm text-slate-800 font-medium">{log.action}</p>
                        <Badge variant="outline" className="text-[10px] border-slate-200 bg-slate-50 text-slate-700">
                          {log.entityType}
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">{new Date(log.createdAt).toLocaleString()}</p>
                    </li>
                  ))}
                </ol>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}