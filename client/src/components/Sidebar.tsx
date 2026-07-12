import {
  ArrowRightLeft,
  BarChart3,
  Bell,
  Box,
  CalendarCheck2,
  ClipboardCheck,
  LayoutDashboard,
  LogOut,
  Package,
  Settings,
  Wrench,
} from "lucide-react";
import type { AuthUser } from "../api/auth";

export type NavKey =
  | "dashboard"
  | "assets"
  | "allocations"
  | "bookings"
  | "maintenance"
  | "audit"
  | "reports"
  | "org"
  | "notifications";

interface SidebarProps {
  user: AuthUser;
  active: NavKey;
  onNavigate: (key: NavKey) => void;
  onLogout: () => void;
}

const NAV_ITEMS: { key: NavKey; label: string; icon: typeof Box; adminOnly?: boolean }[] = [
  { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { key: "assets", label: "Assets", icon: Package },
  { key: "allocations", label: "Allocations & Transfers", icon: ArrowRightLeft },
  { key: "bookings", label: "Resource Booking", icon: CalendarCheck2 },
  { key: "maintenance", label: "Maintenance", icon: Wrench },
  { key: "audit", label: "Asset Audit", icon: ClipboardCheck },
  { key: "reports", label: "Reports & Analytics", icon: BarChart3 },
  { key: "org", label: "Organization Setup", icon: Settings, adminOnly: true },
];

const ROLE_LABEL: Record<AuthUser["role"], string> = {
  ADMIN: "Admin",
  ASSET_MANAGER: "Asset Manager",
  DEPARTMENT_HEAD: "Department Head",
  EMPLOYEE: "Employee",
};

function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export default function Sidebar({ user, active, onNavigate, onLogout }: SidebarProps) {
  const items = NAV_ITEMS.filter((item) => !item.adminOnly || user.role === "ADMIN");

  return (
    <aside className="flex flex-col justify-between w-64 h-screen bg-slate-900 text-slate-300 shrink-0">
      <div>
        <div className="flex items-center gap-3 px-5 py-6">
          <div className="flex justify-center items-center size-9 rounded-lg bg-[#2b7fff] text-white">
            <Box className="size-4.5" />
          </div>
          <div>
            <div className="text-white font-semibold text-[15px] leading-5 tracking-tight">
              AssetFlow
            </div>
            <div className="text-slate-400 text-[11px] leading-4">
              Asset &amp; resource ops
            </div>
          </div>
        </div>

        <nav className="px-3 mt-2 flex flex-col gap-0.5">
          {items.map(({ key, label, icon: Icon }) => {
            const isActive = key === active;
            return (
              <button
                key={key}
                onClick={() => onNavigate(key)}
                className={`group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-slate-800 text-white"
                    : "text-slate-400 hover:bg-slate-800/60 hover:text-slate-100"
                }`}
              >
                {isActive && (
                  <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-full bg-[#2b7fff]" />
                )}
                <Icon className="size-4 shrink-0" />
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-slate-800 px-3 py-4">
        <button
          onClick={() => onNavigate("notifications")}
          className={`w-full flex items-center gap-3 rounded-lg px-3 py-2.5 mb-1 text-sm font-medium transition-colors ${
            active === "notifications"
              ? "bg-slate-800 text-white"
              : "text-slate-400 hover:bg-slate-800/60 hover:text-slate-100"
          }`}
        >
          <Bell className="size-4" />
          Notifications
        </button>

        <div className="flex items-center gap-3 px-3 py-2.5">
          <div className="flex justify-center items-center size-9 rounded-full bg-slate-800 text-slate-200 text-xs font-semibold shrink-0">
            {initials(user.name)}
          </div>
          <div className="min-w-0">
            <div className="text-white text-sm font-medium leading-5 truncate">
              {user.name}
            </div>
            <div className="text-slate-400 text-xs leading-4">
              {ROLE_LABEL[user.role]}
            </div>
          </div>
        </div>

        <button
          onClick={onLogout}
          className="w-full mt-2 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-400 hover:bg-slate-800/60 hover:text-red-400 transition-colors"
        >
          <LogOut className="size-4" />
          Logout
        </button>
      </div>
    </aside>
  );
}