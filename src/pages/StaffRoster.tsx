import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft, Search, MoreHorizontal, Phone, Mail,
  UserCheck, UserX, Clock, Star, Filter
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import UserHeader from "@/components/UserHeader";

export interface Caregiver {
  id: string;
  name: string;
  phone: string;
  email: string;
  specialization: string;
  experience: string;
  rating: number;
  status: "available" | "on_duty" | "off_duty" | "on_leave";
  currentAssignment: string | null;
  certifications: string[];
}

const statusConfig: Record<string, { label: string; icon: typeof Clock; className: string }> = {
  available: { label: "Available", icon: UserCheck, className: "bg-success/10 text-success border-success/20" },
  on_duty: { label: "On Duty", icon: Clock, className: "bg-primary/10 text-primary border-primary/20" },
  off_duty: { label: "Off Duty", icon: UserX, className: "bg-muted text-muted-foreground border-border" },
  on_leave: { label: "On Leave", icon: UserX, className: "bg-warning/10 text-warning border-warning/20" },
};

export const mockCaregivers: Caregiver[] = [
  { id: "CG001", name: "Priya Nair", phone: "+91 98765 43210", email: "priya.n@email.com", specialization: "Post-Surgery Care", experience: "8 years", rating: 4.9, status: "on_duty", currentAssignment: "Sunita Rane – Karve Nagar", certifications: ["ANM", "Wound Care"] },
  { id: "CG002", name: "Ravi Kumar", phone: "+91 87654 32109", email: "ravi.k@email.com", specialization: "Elderly Care", experience: "5 years", rating: 4.7, status: "on_duty", currentAssignment: "Ramesh Rane – Kothrud", certifications: ["GNM", "Geriatric Care"] },
  { id: "CG003", name: "Anita Devi", phone: "+91 76543 21098", email: "anita.d@email.com", specialization: "Chronic Illness", experience: "10 years", rating: 4.8, status: "available", currentAssignment: null, certifications: ["BSc Nursing", "Diabetes Mgmt"] },
  { id: "CG004", name: "Suman Patil", phone: "+91 65432 10987", email: "suman.p@email.com", specialization: "Elderly Care", experience: "3 years", rating: 4.5, status: "available", currentAssignment: null, certifications: ["ANM"] },
  { id: "CG005", name: "Deepa Sharma", phone: "+91 54321 09876", email: "deepa.s@email.com", specialization: "Mother & Baby Care", experience: "6 years", rating: 4.6, status: "on_leave", currentAssignment: null, certifications: ["GNM", "Neonatal Care"] },
  { id: "CG006", name: "Vikram Jadhav", phone: "+91 43210 98765", email: "vikram.j@email.com", specialization: "Physiotherapy", experience: "4 years", rating: 4.4, status: "off_duty", currentAssignment: null, certifications: ["BPT"] },
  { id: "CG007", name: "Rekha Mane", phone: "+91 32109 87654", email: "rekha.m@email.com", specialization: "Palliative Care", experience: "12 years", rating: 4.9, status: "on_duty", currentAssignment: "Jayant Kulkarni – Deccan", certifications: ["BSc Nursing", "Palliative Cert"] },
  { id: "CG008", name: "Amit Shinde", phone: "+91 21098 76543", email: "amit.s@email.com", specialization: "Post-Surgery Care", experience: "2 years", rating: 4.2, status: "available", currentAssignment: null, certifications: ["ANM"] },
];

export default function StaffRoster() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const filtered = mockCaregivers.filter((cg) => {
    const matchesSearch = cg.name.toLowerCase().includes(search.toLowerCase()) ||
      cg.specialization.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || cg.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const counts = {
    total: mockCaregivers.length,
    available: mockCaregivers.filter((c) => c.status === "available").length,
    onDuty: mockCaregivers.filter((c) => c.status === "on_duty").length,
    onLeave: mockCaregivers.filter((c) => c.status === "on_leave" || c.status === "off_duty").length,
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
          <Button className="gradient-primary border-0 text-primary-foreground" size="sm">
            + Add Caregiver
          </Button>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          {[
            { label: "Total Staff", value: counts.total, color: "text-foreground" },
            { label: "Available", value: counts.available, color: "text-success" },
            { label: "On Duty", value: counts.onDuty, color: "text-primary" },
            { label: "Leave / Off", value: counts.onLeave, color: "text-warning" },
          ].map((s) => (
            <Card key={s.label} className="shadow-card border-border/50">
              <CardContent className="p-3 text-center">
                <p className={cn("text-2xl font-heading font-bold", s.color)}>{s.value}</p>
                <p className="text-xs text-muted-foreground">{s.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by name or specialization…"
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              maxLength={100}
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-44">
              <Filter className="h-4 w-4 mr-2 text-muted-foreground" />
              <SelectValue placeholder="All statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="available">Available</SelectItem>
              <SelectItem value="on_duty">On Duty</SelectItem>
              <SelectItem value="off_duty">Off Duty</SelectItem>
              <SelectItem value="on_leave">On Leave</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Table */}
        <Card className="shadow-card border-border/50 overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="font-heading">Caregiver</TableHead>
                  <TableHead className="font-heading">Specialization</TableHead>
                  <TableHead className="font-heading">Experience</TableHead>
                  <TableHead className="font-heading">Rating</TableHead>
                  <TableHead className="font-heading">Status</TableHead>
                  <TableHead className="font-heading">Assignment</TableHead>
                  <TableHead className="font-heading w-12"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      No caregivers found matching your filters.
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((cg) => {
                    const sc = statusConfig[cg.status];
                    return (
                      <TableRow key={cg.id} className="hover:bg-accent/30">
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-heading font-bold text-sm shrink-0">
                              {cg.name.split(" ").map((n) => n[0]).join("")}
                            </div>
                            <div>
                              <p className="font-medium text-foreground text-sm">{cg.name}</p>
                              <div className="flex gap-2 text-[11px] text-muted-foreground">
                                <span className="flex items-center gap-0.5"><Phone className="h-2.5 w-2.5" />{cg.phone}</span>
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm text-foreground">{cg.specialization}</span>
                          <div className="flex gap-1 mt-1 flex-wrap">
                            {cg.certifications.map((c) => (
                              <Badge key={c} variant="secondary" className="text-[10px] px-1.5 py-0">{c}</Badge>
                            ))}
                          </div>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">{cg.experience}</TableCell>
                        <TableCell>
                          <span className="flex items-center gap-1 text-sm">
                            <Star className="h-3.5 w-3.5 text-warning fill-warning" />
                            <span className="font-medium text-foreground">{cg.rating}</span>
                          </span>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className={cn("text-xs", sc.className)}>
                            <sc.icon className="h-3 w-3 mr-1" />{sc.label}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground max-w-[160px] truncate">
                          {cg.currentAssignment || "—"}
                        </TableCell>
                        <TableCell>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </Card>
      </div>
    </div>
  );
}
