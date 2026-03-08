import { 
  Users, Building2, HeartPulse, TicketCheck, LayoutDashboard, 
  Bot, Settings, LogOut, ChevronLeft, Menu
} from "lucide-react";
import { NavLink, useLocation } from "react-router-dom";
import { useState } from "react";
import { cn } from "@/lib/utils";

const navItems = [
  { to: "/", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/agencies", icon: Building2, label: "Agency Vetting" },
  { to: "/help-desk", icon: TicketCheck, label: "Help Desk" },
  { to: "/users", icon: Users, label: "Users" },
  { to: "/ai-management", icon: Bot, label: "AI Management" },
  { to: "/settings", icon: Settings, label: "Settings" },
];

export default function AdminSidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 h-screen flex flex-col transition-all duration-300 z-50",
        collapsed ? "w-[72px]" : "w-[260px]"
      )}
      style={{ background: "hsl(215, 28%, 14%)" }}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 h-16 border-b border-[hsl(215,25%,20%)]">
        <HeartPulse className="h-7 w-7 shrink-0" style={{ color: "hsl(199, 89%, 48%)" }} />
        {!collapsed && (
          <span className="font-heading text-lg font-bold tracking-tight" style={{ color: "hsl(0, 0%, 100%)" }}>
            NurseBureau
          </span>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="ml-auto p-1 rounded-md hover:bg-[hsl(215,25%,20%)] transition-colors"
          style={{ color: "hsl(210, 18%, 60%)" }}
        >
          {collapsed ? <Menu className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = location.pathname === item.to;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
                isActive
                  ? "gradient-primary shadow-md"
                  : "hover:bg-[hsl(215,25%,20%)]"
              )}
              style={{
                color: isActive ? "hsl(0, 0%, 100%)" : "hsl(210, 18%, 70%)",
              }}
            >
              <item.icon className="h-5 w-5 shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </NavLink>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-3 py-4 border-t border-[hsl(215,25%,20%)]">
        <div className="flex items-center gap-3 px-3 py-2">
          <div className="h-8 w-8 rounded-full gradient-primary flex items-center justify-center shrink-0">
            <span className="text-xs font-bold" style={{ color: "hsl(0,0%,100%)" }}>AD</span>
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate" style={{ color: "hsl(0,0%,95%)" }}>Admin User</p>
              <p className="text-xs truncate" style={{ color: "hsl(210,18%,55%)" }}>admin@nursesportal.in</p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
