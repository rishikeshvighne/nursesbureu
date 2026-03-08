import { useState, useMemo } from "react";
import { Search, Shield, Building2, Users as UsersIcon, Stethoscope, Loader2, ChevronLeft, ChevronRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import AdminLayout from "@/components/AdminLayout";
import { useAllProfiles, useAllUserRoles } from "@/hooks/useSupabaseData";

const PAGE_SIZE = 20;

type AppRole = "admin" | "b2c_family" | "b2b_manager" | "nurse";

const roleConfig: Record<AppRole, { label: string; icon: any; className: string }> = {
  admin: { label: "Admin", icon: Shield, className: "bg-primary/10 text-primary border-primary/20" },
  b2c_family: { label: "Patient Family", icon: UsersIcon, className: "bg-success/10 text-success border-success/20" },
  b2b_manager: { label: "Agency Manager", icon: Building2, className: "bg-info/10 text-info border-info/20" },
  nurse: { label: "Nurse", icon: Stethoscope, className: "bg-warning/10 text-warning border-warning/20" },
};

export default function UserManagement() {
  const { data: profiles, isLoading: profilesLoading } = useAllProfiles();
  const { data: roles, isLoading: rolesLoading } = useAllUserRoles();
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | AppRole>("all");
  const [page, setPage] = useState(1);

  const isLoading = profilesLoading || rolesLoading;

  // Build a role map: user_id -> role
  const roleMap = new Map<string, AppRole>();
  (roles || []).forEach((r) => roleMap.set(r.user_id, r.role as AppRole));

  const users = (profiles || []).map((p) => ({
    ...p,
    role: roleMap.get(p.user_id) || ("b2c_family" as AppRole),
  }));

  const filtered = useMemo(() => users.filter((u) => {
    const matchesSearch = !search.trim() || u.full_name.toLowerCase().includes(search.toLowerCase()) || (u.phone || "").includes(search);
    const matchesRole = roleFilter === "all" || u.role === roleFilter;
    return matchesSearch && matchesRole;
  }), [users, search, roleFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  // Reset page when filters change
  const handleSearch = (v: string) => { setSearch(v); setPage(1); };
  const handleRoleFilter = (r: "all" | AppRole) => { setRoleFilter(r); setPage(1); };

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-heading font-bold text-foreground">User Management</h1>
          <p className="text-sm text-muted-foreground mt-1">{users.length} total users across all roles</p>
        </div>

        <div className="flex gap-3 flex-wrap">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by name or phone..."
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <div className="flex gap-2">
            {(["all", "admin", "b2c_family", "b2b_manager", "nurse"] as const).map((r) => (
              <button
                key={r}
                onClick={() => handleRoleFilter(r)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  roleFilter === r
                    ? "bg-primary text-primary-foreground"
                    : "bg-card text-muted-foreground hover:bg-accent border border-border"
                }`}
              >
                {r === "all" ? "All" : roleConfig[r].label}
              </button>
            ))}
          </div>
        </div>

        <Card className="shadow-card border-border/50 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-accent/30">
                  <th className="text-left p-4 font-medium text-muted-foreground">User</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Role</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Phone</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Joined</th>
                </tr>
              </thead>
              <tbody>
                {paginated.length === 0 ? (
                  <tr><td colSpan={4} className="p-8 text-center text-muted-foreground">No users found</td></tr>
                ) : paginated.map((user) => {
                  const rc = roleConfig[user.role] || roleConfig.b2c_family;
                  const RoleIcon = rc.icon;
                  return (
                    <tr key={user.id} className="border-b last:border-0 hover:bg-accent/20 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-9 rounded-full gradient-primary flex items-center justify-center shrink-0">
                            <span className="text-xs font-bold text-primary-foreground">
                              {user.full_name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
                            </span>
                          </div>
                          <div>
                            <p className="font-medium text-foreground">{user.full_name || "Unnamed"}</p>
                            <p className="text-xs text-muted-foreground">{user.user_id.slice(0, 8)}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <Badge variant="outline" className={rc.className}>
                          <RoleIcon className="h-3 w-3 mr-1" />{rc.label}
                        </Badge>
                      </td>
                      <td className="p-4 text-muted-foreground">{user.phone || "—"}</td>
                      <td className="p-4 text-muted-foreground">
                        {new Date(user.created_at).toLocaleDateString("en-IN")}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Showing {(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, filtered.length)} of {filtered.length}
            </p>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" disabled={currentPage <= 1} onClick={() => setPage(p => p - 1)}>
                <ChevronLeft className="h-4 w-4 mr-1" />Previous
              </Button>
              <span className="text-sm text-muted-foreground">Page {currentPage} of {totalPages}</span>
              <Button variant="outline" size="sm" disabled={currentPage >= totalPages} onClick={() => setPage(p => p + 1)}>
                Next<ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
