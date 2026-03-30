import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft, IndianRupee, Download, CheckCircle2,
  Clock, AlertCircle, CreditCard, Filter, Search, Loader2
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { toast } from "@/components/ui/sonner";
import UserHeader from "@/components/UserHeader";
import { usePayments } from "@/hooks/useSupabaseData";

const statusConfig: Record<string, { label: string; icon: any; className: string }> = {
  pending: { label: "Pending", icon: Clock, className: "bg-warning/10 text-warning border-warning/20" },
  completed: { label: "Paid", icon: CheckCircle2, className: "bg-success/10 text-success border-success/20" },
  failed: { label: "Failed", icon: AlertCircle, className: "bg-destructive/10 text-destructive border-destructive/20" },
  processing: { label: "Processing", icon: Clock, className: "bg-info/10 text-info border-info/20" },
};

export default function BillingPayments() {
  const navigate = useNavigate();
  const { data: payments, isLoading } = usePayments();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const paymentList = payments || [];

  const filtered = paymentList.filter(p => {
    const matchSearch = !search.trim() ||
      p.id.toLowerCase().includes(search.toLowerCase()) ||
      (p as any).agencies?.legal_business_name?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "all" || p.payment_status === statusFilter;
    return matchSearch && matchStatus;
  });

  const totalPaid = paymentList.filter(p => p.payment_status === "completed").reduce((s, p) => s + Number(p.amount), 0);
  const totalPending = paymentList.filter(p => p.payment_status === "pending").reduce((s, p) => s + Number(p.amount), 0);
  const totalFailed = paymentList.filter(p => p.payment_status === "failed").reduce((s, p) => s + Number(p.amount), 0);

  const handlePay = (payment: any) => {
    toast.success(`Payment initiated for ${payment.id.slice(0, 8)}`, {
      description: `₹${Number(payment.amount).toLocaleString("en-IN")} via payment gateway`,
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <UserHeader />
      <div className="max-w-6xl mx-auto p-4 md:p-8">
        <Button variant="ghost" size="sm" className="mb-4 text-muted-foreground" onClick={() => navigate("/family")}>
          <ArrowLeft className="h-4 w-4 mr-1" /> Back to Dashboard
        </Button>

        <div className="mb-6">
          <h1 className="text-2xl font-heading font-bold text-foreground">Billing & Payments</h1>
          <p className="text-sm text-muted-foreground">View payments, make payments, and download receipts</p>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <Card className="shadow-card border-border/50">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg gradient-success flex items-center justify-center shrink-0">
                <CheckCircle2 className="h-5 w-5 text-primary-foreground" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Total Paid</p>
                <p className="text-xl font-heading font-bold text-foreground">₹{totalPaid.toLocaleString("en-IN")}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="shadow-card border-border/50">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg gradient-warning flex items-center justify-center shrink-0">
                <Clock className="h-5 w-5 text-primary-foreground" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Pending</p>
                <p className="text-xl font-heading font-bold text-foreground">₹{totalPending.toLocaleString("en-IN")}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="shadow-card border-border/50">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-destructive/10 flex items-center justify-center shrink-0">
                <AlertCircle className="h-5 w-5 text-destructive" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Failed</p>
                <p className="text-xl font-heading font-bold text-destructive">₹{totalFailed.toLocaleString("en-IN")}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-5">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search by ID or agency…" className="pl-9" value={search} onChange={e => setSearch(e.target.value)} maxLength={100} />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-40">
              <Filter className="h-4 w-4 mr-2 text-muted-foreground" />
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="completed">Paid</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="failed">Failed</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Payments Table */}
        <Card className="shadow-card border-border/50 overflow-hidden">
          {isLoading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead className="font-heading">Payment ID</TableHead>
                    <TableHead className="font-heading">Agency</TableHead>
                    <TableHead className="font-heading text-right">Amount</TableHead>
                    <TableHead className="font-heading">Status</TableHead>
                    <TableHead className="font-heading">Method</TableHead>
                    <TableHead className="font-heading">Date</TableHead>
                    <TableHead className="font-heading w-28"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-10 text-muted-foreground">
                        {paymentList.length === 0 ? "No payments yet. Payments will appear here when bookings are confirmed." : "No payments match your filters."}
                      </TableCell>
                    </TableRow>
                  ) : (
                    filtered.map(payment => {
                      const sc = statusConfig[payment.payment_status] || statusConfig.pending;
                      const StatusIcon = sc.icon;
                      return (
                        <TableRow key={payment.id} className="hover:bg-accent/30">
                          <TableCell>
                            <div>
                              <p className="font-medium text-foreground text-sm">{payment.id.slice(0, 8)}</p>
                              <p className="text-[11px] text-muted-foreground">{payment.booking_id.slice(0, 8)}</p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <p className="text-sm text-foreground">{(payment as any).agencies?.legal_business_name || "—"}</p>
                          </TableCell>
                          <TableCell className="text-right">
                            <span className="font-heading font-bold text-foreground">₹{Number(payment.amount).toLocaleString("en-IN")}</span>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className={cn("text-xs", sc.className)}>
                              <StatusIcon className="h-3 w-3 mr-1" />{sc.label}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">{payment.payment_method || "—"}</TableCell>
                          <TableCell className="text-sm text-muted-foreground">{new Date(payment.created_at).toLocaleDateString("en-IN")}</TableCell>
                          <TableCell>
                            <div className="flex gap-1">
                              {payment.payment_status === "pending" && (
                                <Button size="sm" className="gradient-primary border-0 text-primary-foreground text-xs h-7 px-2" onClick={() => handlePay(payment)}>
                                  <CreditCard className="h-3 w-3 mr-1" /> Pay
                                </Button>
                              )}
                              {payment.payment_status === "completed" && (
                                <Button variant="outline" size="sm" className="text-xs h-7 px-2" onClick={() => toast.info("Receipt download coming soon")}>
                                  <Download className="h-3 w-3 mr-1" /> Receipt
                                </Button>
                              )}
                            </div>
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