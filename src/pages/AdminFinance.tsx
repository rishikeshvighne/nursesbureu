import { useState, useMemo } from "react";
import { Search, IndianRupee, TrendingUp, CheckCircle2, Clock, Loader2, ChevronLeft, ChevronRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import AdminLayout from "@/components/AdminLayout";
import { cn } from "@/lib/utils";
import { usePayments } from "@/hooks/useSupabaseData";

const PAGE_SIZE = 20;

const paymentStatusConfig: Record<string, { label: string; className: string }> = {
  completed: { label: "Completed", className: "bg-success/10 text-success border-success/20" },
  pending: { label: "Pending", className: "bg-warning/10 text-warning border-warning/20" },
  failed: { label: "Failed", className: "bg-destructive/10 text-destructive border-destructive/20" },
};

export default function AdminFinance() {
  const { data: payments, isLoading } = usePayments();
  const [paySearch, setPaySearch] = useState("");
  const [page, setPage] = useState(1);
  const handleSearch = (v: string) => { setPaySearch(v); setPage(1); };

  const fmt = (n: number) => `₹${n.toLocaleString("en-IN")}`;

  const safePayments = payments || [];

  const filteredPayments = useMemo(() => safePayments.filter((p) => {
    if (!paySearch.trim()) return true;
    const q = paySearch.toLowerCase();
    return p.id.toLowerCase().includes(q) || p.booking_id.toLowerCase().includes(q) || (p.agencies as any)?.legal_business_name?.toLowerCase().includes(q);
  }), [safePayments, paySearch]);

  const totalPages = Math.max(1, Math.ceil(filteredPayments.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginatedPayments = filteredPayments.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const totalRevenue = safePayments
    .filter((p) => p.payment_status === "completed")
    .reduce((s, p) => s + Number(p.amount), 0);
  const totalCommission = safePayments
    .filter((p) => p.payment_status === "completed")
    .reduce((s, p) => s + Number(p.platform_commission || 0), 0);
  const paidPayouts = safePayments
    .filter((p) => p.payment_status === "completed")
    .reduce((s, p) => s + Number(p.agency_payout || 0), 0);
  const pendingPayouts = safePayments
    .filter((p) => p.payment_status === "pending")
    .reduce((s, p) => s + Number(p.agency_payout || 0), 0);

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
          <h1 className="text-2xl font-heading font-bold text-foreground">Financial Management</h1>
          <p className="text-sm text-muted-foreground mt-1">Payment logs, commissions & agency payouts</p>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Total Revenue", value: fmt(totalRevenue), icon: IndianRupee, color: "text-primary" },
            { label: "Platform Commission", value: fmt(totalCommission), icon: TrendingUp, color: "text-success" },
            { label: "Paid to Agencies", value: fmt(paidPayouts), icon: CheckCircle2, color: "text-info" },
            { label: "Pending Payouts", value: fmt(pendingPayouts), icon: Clock, color: "text-warning" },
          ].map((s) => (
            <Card key={s.label} className="shadow-card border-border/50">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className={cn("h-10 w-10 rounded-lg flex items-center justify-center bg-accent", s.color)}>
                    <s.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-lg font-bold font-heading text-foreground">{s.value}</p>
                    <p className="text-xs text-muted-foreground">{s.label}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Payment Log */}
        <div className="space-y-4">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search payments…" value={paySearch} onChange={(e) => handleSearch(e.target.value)} className="pl-9" />
          </div>
          <div className="rounded-lg border border-border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-accent/50 border-b border-border">
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">Payment ID</th>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">Booking</th>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">Agency</th>
                    <th className="text-right px-4 py-3 font-medium text-muted-foreground">Amount</th>
                    <th className="text-right px-4 py-3 font-medium text-muted-foreground">Commission</th>
                    <th className="text-right px-4 py-3 font-medium text-muted-foreground">Agency Payout</th>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">Method</th>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">Date</th>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedPayments.length === 0 ? (
                    <tr><td colSpan={9} className="px-4 py-8 text-center text-muted-foreground">No payments found</td></tr>
                  ) : paginatedPayments.map((p) => {
                    const sc = paymentStatusConfig[p.payment_status] || paymentStatusConfig.pending;
                    return (
                      <tr key={p.id} className="border-b border-border/50 hover:bg-accent/20">
                        <td className="px-4 py-3 font-mono text-xs">{p.id.slice(0, 8)}</td>
                        <td className="px-4 py-3 font-mono text-xs">{p.booking_id.slice(0, 8)}</td>
                        <td className="px-4 py-3">{(p.agencies as any)?.legal_business_name || "—"}</td>
                        <td className="px-4 py-3 text-right font-medium">{fmt(Number(p.amount))}</td>
                        <td className="px-4 py-3 text-right text-destructive">{fmt(Number(p.platform_commission || 0))}</td>
                        <td className="px-4 py-3 text-right font-medium">{fmt(Number(p.agency_payout || 0))}</td>
                        <td className="px-4 py-3">{p.payment_method || "—"}</td>
                        <td className="px-4 py-3 text-muted-foreground">{new Date(p.created_at).toLocaleDateString("en-IN")}</td>
                        <td className="px-4 py-3"><Badge variant="outline" className={sc.className}>{sc.label}</Badge></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Showing {(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, filteredPayments.length)} of {filteredPayments.length}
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
