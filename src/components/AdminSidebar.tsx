import { 
  Users, Building2, HeartPulse, TicketCheck, LayoutDashboard, 
  Bot, Settings, ChevronLeft, Menu, X, LogOut, ClipboardList, IndianRupee
} from "lucide-react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useSidebarState } from "./SidebarContext";
import { useAuth } from "@/contexts/AuthContext";

const navItems = [
  { to: "/admin", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/admin/agencies", icon: Building2, label: "Agency Vetting" },
  { to: "/admin/requests", icon: ClipboardList, label: "Care Requests" },
  { to: "/admin/help-desk", icon: TicketCheck, label: "Help Desk" },
  { to: "/admin/finance", icon: IndianRupee, label: "Finance" },
  { to: "/admin/users", icon: Users, label: "Users" },
  { to: "/admin/ai-management", icon: Bot, label: "AI Management" },
  { to: "/admin/settings", icon: Settings, label: "Settings" },
];

export default function AdminSidebar() {
  const { collapsed, setCollapsed, mobileOpen, setMobileOpen, isMobile } = useSidebarState();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  // Close mobile menu on navigation
  const handleNavClick = () => {
    if (isMobile) setMobileOpen(false);
  };

  const sidebarWidth = collapsed && !isMobile ? "w-[72px]" : "w-[260px]";

  return (
    <>
      {/* Mobile overlay */}
      {isMobile && mobileOpen && (
        <div
          className="fixed inset-0 bg-foreground/40 z-40 backdrop-blur-sm transition-opacity"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={cn(
          "fixed left-0 top-0 h-screen flex flex-col transition-all duration-300 z-50",
          sidebarWidth,
          isMobile && !mobileOpen && "-translate-x-full",
          isMobile && mobileOpen && "translate-x-0"
        )}
        style={{ background: "hsl(215, 28%, 14%)" }}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-5 h-16 border-b border-[hsl(215,25%,20%)]">
          <HeartPulse className="h-7 w-7 shrink-0" style={{ color: "hsl(199, 89%, 48%)" }} />
          {(!collapsed || isMobile) && (
            <span className="font-heading text-lg font-bold tracking-tight" style={{ color: "hsl(0, 0%, 100%)" }}>
              NurseBureau
            </span>
          )}
          <button
            onClick={() => isMobile ? setMobileOpen(false) : setCollapsed(!collapsed)}
            className="ml-auto p-1 rounded-md hover:bg-[hsl(215,25%,20%)] transition-colors"
            style={{ color: "hsl(210, 18%, 60%)" }}
          >
            {isMobile ? <X className="h-4 w-4" /> : collapsed ? <Menu className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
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
                onClick={handleNavClick}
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
                {(!collapsed || isMobile) && <span>{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="px-3 py-4 border-t border-[hsl(215,25%,20%)] space-y-2">
          <div className="flex items-center gap-3 px-3 py-2">
            <div className="h-8 w-8 rounded-full gradient-primary flex items-center justify-center shrink-0">
              <span className="text-xs font-bold" style={{ color: "hsl(0,0%,100%)" }}>
                {user?.name?.split(" ").map(n => n[0]).join("").slice(0, 2) || "AD"}
              </span>
            </div>
            {(!collapsed || isMobile) && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate" style={{ color: "hsl(0,0%,95%)" }}>{user?.name || "Admin User"}</p>
                <p className="text-xs truncate" style={{ color: "hsl(210,18%,55%)" }}>{user?.email || ""}</p>
              </div>
            )}
          </div>
          <button
            onClick={handleLogout}
            className={cn(
              "flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm font-medium transition-colors hover:bg-[hsl(215,25%,20%)]",
            )}
            style={{ color: "hsl(0, 72%, 60%)" }}
          >
            <LogOut className="h-5 w-5 shrink-0" />
            {(!collapsed || isMobile) && <span>Sign Out</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
