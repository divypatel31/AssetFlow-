import { createFileRoute } from "@tanstack/react-router";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, Plus, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_app/booking")({
  component: BookingPage,
});

const resources = [
  { name: "Conference Room A", capacity: "12 seats" },
  { name: "Conference Room B2", capacity: "6 seats" },
  { name: "Board Room", capacity: "20 seats" },
  { name: "Delivery Van #1", capacity: "1.5T" },
  { name: "Delivery Van #2", capacity: "1.5T" },
  { name: "Projector — AF-0221", capacity: "Portable" },
];

const hours = Array.from({ length: 10 }, (_, i) => 8 + i); // 8..17

type Booking = {
  resource: string;
  start: number;
  end: number;
  who: string;
  tone: "sky" | "amber" | "emerald" | "violet";
};

const bookings: Booking[] = [
  { resource: "Conference Room A", start: 9, end: 10, who: "Design sync", tone: "sky" },
  { resource: "Conference Room A", start: 13, end: 15, who: "Client review", tone: "emerald" },
  { resource: "Conference Room B2", start: 9, end: 10, who: "Sprint planning", tone: "amber" },
  { resource: "Board Room", start: 10, end: 12, who: "Quarterly review", tone: "violet" },
  { resource: "Delivery Van #1", start: 8, end: 11, who: "Warehouse run", tone: "amber" },
  { resource: "Delivery Van #2", start: 14, end: 17, who: "Client delivery", tone: "sky" },
  { resource: "Projector — AF-0221", start: 11, end: 12, who: "Room A", tone: "emerald" },
];

const toneMap = {
  sky: "bg-sky-100 border-sky-300 text-sky-800",
  amber: "bg-amber-100 border-amber-300 text-amber-800",
  emerald: "bg-emerald-100 border-emerald-300 text-emerald-800",
  violet: "bg-violet-100 border-violet-300 text-violet-800",
};

function BookingPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Resource Booking</h1>
          <p className="text-sm text-slate-500">Book shared rooms, vehicles, and equipment.</p>
        </div>
        <Button className="bg-slate-900 hover:bg-slate-800">
          <Plus className="h-4 w-4" /> New Booking
        </Button>
      </div>

      <Alert variant="destructive" className="border-red-200 bg-red-50 text-red-900">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Overlap validation</AlertTitle>
        <AlertDescription className="text-red-800/90">
          Error: Overlapping timeslot. <strong>Room B2</strong> is already booked from 9:00 – 10:00.
        </AlertDescription>
      </Alert>

      <Card className="border-slate-200">
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <CardTitle className="text-base">Today · Monday, Jul 13</CardTitle>
          <div className="flex items-center gap-1">
            <Button size="icon" variant="outline"><ChevronLeft className="h-4 w-4" /></Button>
            <Button size="sm" variant="outline">Today</Button>
            <Button size="icon" variant="outline"><ChevronRight className="h-4 w-4" /></Button>
          </div>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <div className="min-w-[860px]">
            {/* header row */}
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

            {/* resource rows */}
            {resources.map((r) => (
              <div key={r.name} className="grid grid-cols-[180px_1fr] border-b border-slate-100">
                <div className="flex flex-col justify-center border-r border-slate-100 p-2">
                  <p className="text-sm font-medium text-slate-900">{r.name}</p>
                  <p className="text-xs text-slate-500">{r.capacity}</p>
                </div>
                <div
                  className="relative grid h-16"
                  style={{ gridTemplateColumns: `repeat(${hours.length}, 1fr)` }}
                >
                  {hours.map((h) => (
                    <div key={h} className="border-l border-slate-100" />
                  ))}
                  {bookings
                    .filter((b) => b.resource === r.name)
                    .map((b, i) => {
                      const left = ((b.start - hours[0]) / hours.length) * 100;
                      const width = ((b.end - b.start) / hours.length) * 100;
                      return (
                        <div
                          key={i}
                          className={cn(
                            "absolute top-2 bottom-2 rounded-md border px-2 py-1 text-[11px] font-medium shadow-sm",
                            toneMap[b.tone],
                          )}
                          style={{ left: `${left}%`, width: `${width}%` }}
                        >
                          <p className="truncate">{b.who}</p>
                          <p className="text-[10px] opacity-80">{b.start}:00–{b.end}:00</p>
                        </div>
                      );
                    })}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
