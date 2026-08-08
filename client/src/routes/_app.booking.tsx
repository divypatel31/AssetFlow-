import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, Plus, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api";

export const Route = createFileRoute("/_app/booking")({
  component: BookingPage,
});

const hours = Array.from({ length: 10 }, (_, i) => 8 + i); // 8:00 AM to 5:00 PM

function BookingPage() {
  const [resources, setResources] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBookingData = async () => {
      try {
        const [assetsRes, bookingsRes] = await Promise.all([
          api.get("/assets"),
          api.get("/bookings")
        ]);
        
        // Only show assets that are marked as shared/bookable resources
        setResources(assetsRes.data.filter((a: any) => a.isShared));
        setBookings(bookingsRes.data);
      } catch (error) {
        console.error("Failed to load booking data");
      } finally {
        setLoading(false);
      }
    };

    fetchBookingData();
  }, []);

  if (loading) {
    return <div className="flex justify-center p-12"><Loader2 className="h-8 w-8 animate-spin text-slate-400" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Resource Booking</h1>
          <p className="text-sm text-slate-500">Book shared rooms, vehicles, and equipment.</p>
        </div>
        <Button className="bg-slate-900 hover:bg-slate-800">
          <Plus className="h-4 w-4 mr-2" /> New Booking
        </Button>
      </div>

      <Card className="border-slate-200">
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <CardTitle className="text-base">Today's Schedule</CardTitle>
          <div className="flex items-center gap-1">
            <Button size="icon" variant="outline"><ChevronLeft className="h-4 w-4" /></Button>
            <Button size="sm" variant="outline">Today</Button>
            <Button size="icon" variant="outline"><ChevronRight className="h-4 w-4" /></Button>
          </div>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <div className="min-w-[860px]">
            {/* Header row */}
            <div className="grid grid-cols-[180px_1fr] border-b border-slate-200">
              <div className="p-2 text-xs font-medium text-slate-500">Resource</div>
              <div className="grid" style={{ gridTemplateColumns: `repeat(${hours.length}, 1fr)` }}>
                {hours.map((h) => (
                  <div key={h} className="border-l border-slate-100 p-2 text-center text-xs text-slate-500">
                    {h}:00
                  </div>
                ))}
              </div>
            </div>

            {/* Resource rows */}
            {resources.map((r) => (
              <div key={r.id} className="grid grid-cols-[180px_1fr] border-b border-slate-100">
                <div className="flex flex-col justify-center border-r border-slate-100 p-2">
                  <p className="text-sm font-medium text-slate-900 truncate">{r.name}</p>
                  <p className="text-xs text-slate-500 font-mono">{r.assetTag}</p>
                </div>
                <div
                  className="relative grid h-16"
                  style={{ gridTemplateColumns: `repeat(${hours.length}, 1fr)` }}
                >
                  {hours.map((h) => (
                    <div key={h} className="border-l border-slate-100" />
                  ))}
                  
                  {/* Render Bookings for this resource */}
                  {bookings
                    .filter((b) => b.assetId === r.id)
                    .map((b) => {
                      const startHour = new Date(b.startTime).getHours();
                      const endHour = new Date(b.endTime).getHours();
                      
                      // Filter out bookings that don't fall in our 8am-5pm visual window
                      if (startHour > hours[hours.length - 1] || endHour < hours[0]) return null;

                      const left = Math.max(0, ((startHour - hours[0]) / hours.length) * 100);
                      const width = Math.min(100 - left, ((endHour - startHour) / hours.length) * 100);
                      
                      return (
                        <div
                          key={b.id}
                          className="absolute top-2 bottom-2 rounded-md border px-2 py-1 text-[11px] font-medium shadow-sm bg-sky-100 border-sky-300 text-sky-800"
                          style={{ left: `${left}%`, width: `${width}%` }}
                        >
                          <p className="truncate">{b.employee?.name || 'Unknown User'}</p>
                          <p className="text-[10px] opacity-80">{startHour}:00–{endHour}:00</p>
                        </div>
                      );
                    })}
                </div>
              </div>
            ))}
            {resources.length === 0 && (
              <div className="p-8 text-center text-sm text-slate-500">
                No shared resources available. Go to Asset Directory to register a bookable asset.
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}