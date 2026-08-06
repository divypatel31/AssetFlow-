import { cn } from "@/lib/utils";

export type Lifecycle = "Available" | "Allocated" | "Reserved" | "Maintenance" | "Retired";

export function statusClasses(status: Lifecycle | string) {
  switch (status) {
    case "Available":
      return "bg-emerald-100 text-emerald-700 border-emerald-200";
    case "Allocated":
    case "Reserved":
      return "bg-amber-100 text-amber-800 border-amber-200";
    case "Maintenance":
      return "bg-red-100 text-red-700 border-red-200";
    case "Retired":
    case "Disposed":
      return "bg-slate-200 text-slate-600 border-slate-300";
    default:
      return "bg-slate-100 text-slate-700 border-slate-200";
  }
}

export function statusDot(status: Lifecycle | string) {
  return cn(
    "inline-block h-2 w-2 rounded-full",
    status === "Available" && "bg-emerald-500",
    (status === "Allocated" || status === "Reserved") && "bg-amber-500",
    status === "Maintenance" && "bg-red-500",
    (status === "Retired" || status === "Disposed") && "bg-slate-400",
  );
}
