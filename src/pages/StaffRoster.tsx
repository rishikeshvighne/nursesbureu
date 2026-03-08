import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft, Search, MoreHorizontal, Phone,
  UserCheck, UserX, Clock, Star, Filter, Loader2
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import UserHeader from "@/components/UserHeader";
import { useMyAgency, useCaregivers } from "@/hooks/useSupabaseData";

const statusConfig: Record<string, { label: string; icon: typeof Clock; className: string }> = {
  active: { label: "Active", icon: UserCheck, className: "bg-success/10 text-success border-success/20" },
  inactive: { label: "Inactive", icon: UserX, className: "bg-muted text-muted-foreground border-border" },
  on_leave: { label: "On Leave", icon: UserX, className: "bg-warning/10 text-warning border-warning/20" },
};

export default function StaffRoster() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const { data: agency } = useMyAgency();
  const { data: caregivers, isLoading } = useCaregivers(agency?.id);

  const filtered = (caregivers || []).filter((cg) => {
    const matchesSearch = cg.full_name.toLowerCase().includes(search.toLowerCase()) ||
      cg.designation.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || cg.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const counts = {
    total: caregivers?.length || 0,
    active: caregivers?.filter((c) => c.status === "active").length || 0,
    inactive: caregivers?.filter((c) => c.status === "inactive").length || 0,
    onLeave: caregivers?.filter((c) => c.status === "on_leave").length || 0,
  };

  return (
    <div className="min-h-screen bg-background">
      <UserHeader />
      <div className="max-w-6xl mx-auto p-4 md:p-8">
        <Button variant="ghost" size="sm" className="mb-4 text-muted-foreground" onClick={() => navigate("/agency")}>
          <ArrowLeft className="h-4 w-4 mr-1" /> Back to Dashboard
        </Button>

        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-heading font-bold text-foreground">Staff Roster</h1>
            <p className="text-sm text-muted-foreground">Manage your caregiver team</p>
          </div>
          <Button className="gradient-primary border-0 text-primary-foreground" size="sm">+ Add Caregiver</Button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          {[
            { label: "Total Staff", value: counts.total, color: "text-foreground" },
            { label: "Active", value: counts.active, color: "text-success" },
            { label: "Inactive", value: counts.inactive, color: "text-muted-foreground" },
            { label: "On Leave", value: counts.onLeave, color: "text-warning" },
          ].map((s) => (
            <Card key={s.label} className="shadow-card border-border/50">
              <CardContent className="p-3 text-center">
                <p className={cn("text-2xl font-heading font-bold", s.color)}>{s.value}</p>
                <p className="text-xs text-muted-foreground">{s.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search by name or designation…" className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} maxLength={100} />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-44">
              <Filter className="h-4 w-4 mr-2 text-muted-foreground" /><SelectValue placeholder="All statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
              <SelectItem value="on_leave">On Leave</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Card className="shadow-card border-border/50 overflow-hidden">
          {isLoading ? (
            <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead className="font-heading">Caregiver</TableHead>
                    <TableHead className="font-heading">Designation</TableHead>
                    <TableHead className="font-heading">Experience</TableHead>
                    <TableHead className="font-heading">Status</TableHead>
                    <TableHead className="font-heading w-12"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                        No caregivers found.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filtered.map((cg) => {
                      const sc = statusConfig[cg.status] || statusConfig.active;
                      return (
                        <TableRow key={cg.id} className="hover:bg-accent/30">
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-heading font-bold text-sm shrink-0">
                                {cg.full_name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                              </div>
                              <div>
                                <p className="font-medium text-foreground text-sm">{cg.full_name}</p>
                                {cg.employee_id && <p className="text-[11px] text-muted-foreground">{cg.employee_id}</p>}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="text-sm text-foreground">{cg.designation}</TableCell>
                          <TableCell className="text-sm text-muted-foreground">{cg.years_of_experience || 0} yrs</TableCell>
                          <TableCell>
                            <Badge variant="outline" className={cn("text-xs", sc.className)}>
                              <sc.icon className="h-3 w-3 mr-1" />{sc.label}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Button variant="ghost" size="icon" className="h-8 w-8"><MoreHorizontal className="h-4 w-4" /></Button>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
