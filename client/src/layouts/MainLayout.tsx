// client/src/layouts/MainLayout.tsx
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  Box, 
  ArrowRightLeft, 
  CalendarDays, 
  Wrench, 
  ClipboardCheck, 
  BarChart3, 
  Bell,
  LogOut
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';

const MainLayout = () => {
  const navigate = useNavigate();
  const { role, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Define navigation items based on the Excalidraw mockup
  const navItems = [
    { name: 'Dashboard', path: '/', icon: <LayoutDashboard size={20} /> },
    // Only show Org Setup to Admins (as per business rules)
    ...(role === 'ADMIN' ? [{ name: 'Organization Setup', path: '/org-setup', icon: <Users size={20} /> }] : []),
    { name: 'Asset Directory', path: '/assets', icon: <Box size={20} /> },
    { name: 'Allocations & Transfers', path: '/allocations', icon: <ArrowRightLeft size={20} /> },
    { name: 'Resource Booking', path: '/bookings', icon: <CalendarDays size={20} /> },
    { name: 'Maintenance', path: '/maintenance', icon: <Wrench size={20} /> },
    { name: 'Audit Cycles', path: '/audits', icon: <ClipboardCheck size={20} /> },
    { name: 'Reports', path: '/reports', icon: <BarChart3 size={20} /> },
    { name: 'Notifications', path: '/notifications', icon: <Bell size={20} /> },
  ];

  return (
    <div className="flex h-screen w-full bg-gray-50 overflow-hidden font-sans">
      {/* Dark Sidebar */}
      <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col transition-all duration-300 flex-shrink-0">
        {/* Brand Logo Area */}
        <div className="h-16 flex items-center px-6 border-b border-slate-700">
          <span className="text-xl font-bold text-white tracking-wide">AssetFlow</span>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto py-4">
          <ul className="space-y-1 px-3">
            {navItems.map((item) => (
              <li key={item.name}>
                <NavLink
                  to={item.path}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-md transition-colors ${
                      isActive 
                        ? 'bg-blue-600 text-white font-medium' 
                        : 'hover:bg-slate-800 hover:text-white'
                    }`
                  }
                >
                  {item.icon}
                  <span className="text-sm">{item.name}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        {/* User Profile & Logout Bottom Section */}
        <div className="p-4 border-t border-slate-700">
          <div className="flex items-center gap-3 mb-4 px-2">
            <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-white font-bold">
              {role?.charAt(0) || 'U'}
            </div>
            <div className="flex flex-col">
              <span className="text-sm text-white font-medium truncate w-32">My Account</span>
              <span className="text-xs text-slate-400 capitalize">{role?.replace('_', ' ').toLowerCase()}</span>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:bg-slate-800 hover:text-red-300 rounded-md transition-colors"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area (Dynamic based on route) */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Top Header (Optional, for search/breadcrumbs later) */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center px-8 flex-shrink-0">
          <h2 className="text-lg font-semibold text-gray-800">ERP Workspace</h2>
        </header>

        {/* Page Content Injects Here */}
        <div className="flex-1 overflow-y-auto p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default MainLayout;