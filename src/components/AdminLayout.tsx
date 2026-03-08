import { Menu } from "lucide-react";
import AdminSidebar from "./AdminSidebar";
import { SidebarProvider, useSidebarState } from "./SidebarContext";

function LayoutInner({ children }: { children: React.ReactNode }) {
  const { collapsed, isMobile, setMobileOpen } = useSidebarState();

  const marginLeft = isMobile ? "ml-0" : collapsed ? "ml-[72px]" : "ml-[260px]";

  return (
    <div className="min-h-screen bg-background">
      <AdminSidebar />

      {/* Mobile header */}
      {isMobile && (
        <header
          className="fixed top-0 left-0 right-0 h-14 z-30 flex items-center gap-3 px-4 border-b border-border"
          style={{ background: "hsl(var(--background))" }}
        >
          <button
            onClick={() => setMobileOpen(true)}
            className="p-2 rounded-lg hover:bg-accent transition-colors"
          >
            <Menu className="h-5 w-5 text-foreground" />
          </button>
          <span className="font-heading font-bold text-foreground">NurseBureau</span>
        </header>
      )}

      <main className={`${marginLeft} transition-all duration-300`}>
        <div className={`p-4 md:p-8 ${isMobile ? "pt-[72px]" : ""}`}>
          {children}
        </div>
      </main>
    </div>
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <LayoutInner>{children}</LayoutInner>
    </SidebarProvider>
  );
}
