import { useState } from "react";
import { Search, IndianRupee, TrendingUp, CheckCircle2, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import AdminLayout from "@/components/AdminLayout";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface Payment {
  id: string;
  bookingId: string;
  familyName: string;
  amount: number;
  date: string;
  method: string;
  status: "completed" | "pending" | "failed";
}

interface Payout {
  id: string;
  bookingId: string;
  agencyName: string;
  agencyId: string;
  grossAmount: number;
  commission: number;
  netPayout: number;
  completedDate: string;
  payoutStatus: "pending" | "paid";
}

const COMMISSION_RATE = 0.125;

const mockPayments: Payment[] = [
  { id: "PAY001", bookingId: "BK042", familyName: "Suresh Rane", amount: 15000, date: "2026-03-08T10:00:00", method: "UPI", status: "completed" },
  { id: "PAY002", bookingId: "BK039", familyName: "Sneha Deshpande", amount: 22500, date: "2026-03-07T14:00:00", method: "Card", status: "completed" },
  { id: "PAY003", bookingId: "BK041", familyName: "Meena Joshi", amount: 18000, date: "2026-03-08T06:00:00", method: "UPI", status: "pending" },
  { id: "PAY004", bookingId: "BK035", familyName: "Ashok Phadke", amount: 45000, date: "2026-03-06T09:00:00", method: "Net Banking", status: "completed" },
  { id: "PAY005", bookingId: "BK033", familyName: "Priya Patil", amount: 12000, date: "2026-03-05T11:00:00", method: "UPI", status: "completed" },
  { id: "PAY006", bookingId: "BK038", familyName: "Rajesh Kumar", amount: 30000, date: "2026-03-04T08:00:00", method: "Card", status: "failed" },
  { id: "PAY007", bookingId: "BK044", familyName: "Anita Devi", amount: 25000, date: "2026-03-03T15:00:00", method: "UPI", status: "completed" },
  { id: "PAY008", bookingId: "BK040", familyName: "Vikram Joshi", amount: 35000, date: "2026-03-02T12:00:00", method: "Net Banking", status: "completed" },
];

const buildPayouts = (): Payout[] => {
  const completed = mockPayments.filter((p) => p.status === "completed");
  const agencies = ["Sahyadri Nursing Bureau", "Pune HomeCare Solutions", "MedConnect Services", "CareFirst Nursing Services"];
  const agencyIds = ["AG004", "AG002", "AG005", "AG001"];
  return completed.map((p, i) => {
    const commission = Math.round(p.amount * COMMISSION_RATE);
    return {
      id: `PO${String(i + 1).padStart(3, "0")}`,
      bookingId: p.bookingId,
      agencyName: agencies[i % agencies.length],
      agencyId: agencyIds[i % agencyIds.length],
      grossAmount: p.amount,
      commission,
      netPayout: p.amount - commission,
      completedDate: p.date,
      payoutStatus: i < 3 ? "paid" as const : "pending" as const,
    };
  });
};

const paymentStatusConfig: Record<string, { label: string; className: string }> = {
  completed: { label: "Completed", className: "bg-success/10 text-success border-success/20" },
  pending: { label: "Pending", className: "bg-warning/10 text-warning border-warning/20" },
  failed: { label: "Failed", className: "bg-destructive/10 text-destructive border-destructive/20" },
};

export default function AdminFinance() {
  const [payments] = useState<Payment[]>(mockPayments);
  const [payouts, setPayouts] = useState<Payout[]>(buildPayouts);
  const [paySearch, setPaySearch] = useState("");
  const [payoutSearch, setPayoutSearch] = useState("");

  const filteredPayments = payments.filter((p) => {
    if (!paySearch.trim()) return true;
    const q = paySearch.toLowerCase();
    return p.id.toLowerCase().includes(q) || p.bookingId.toLowerCase().includes(q) || p.familyName.toLowerCase().includes(q);
  });

  const filteredPayouts = payouts.filter((p) => {
    if (!payoutSearch.trim()) return true;
    const q = payoutSearch.toLowerCase();
    return p.id.toLowerCase().includes(q) || p.agencyName.toLowerCase().includes(q) || p.bookingId.toLowerCase().includes(q);
  });

  const handleMarkPaid = (payoutId: string) => {
    setPayouts((prev) => prev.map((p) => p.id === payoutId ? { ...p, payoutStatus: "paid" as const } : p));
    toast({ title: "Payout marked as paid", description: `${payoutId} disbursement recorded` });
  };

  const totalRevenue = payments.filter((p) => p.status === "completed").reduce((s, p) => s + p.amount, 0);
  const totalCommission = payouts.reduce((s, p) => s + p.commission, 0);
  const pendingPayouts = payouts.filter((p) => p.payoutStatus === "pending").reduce((s, p) => s + p.netPayout, 0);
  const paidPayouts = payouts.filter((p) => p.payoutStatus === "paid").reduce((s, p) => s + p.netPayout, 0);

  const fmt = (n: number) => `₹${n.toLocaleString("en-IN")}`;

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
            { label: "Commission (12.5%)", value: fmt(totalCommission), icon: TrendingUp, color: "text-success" },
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

        <Tabs defaultValue="payments" className="space-y-4">
          <TabsList>
            <TabsTrigger value="payments">Payment Log</TabsTrigger>
            <TabsTrigger value="payouts">Agency Payouts</TabsTrigger>
          </TabsList>

          {/* Payments Tab */}
          <TabsContent value="payments" className="space-y-4">
            <div className="relative max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search payments…" value={paySearch} onChange={(e) => setPaySearch(e.target.value)} className="pl-9" />
            </div>
            <div className="rounded-lg border border-border overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-accent/50 border-b border-border">
                      <th className="text-left px-4 py-3 font-medium text-muted-foreground">Payment ID</th>
                      <th className="text-left px-4 py-3 font-medium text-muted-foreground">Booking</th>
                      <th className="text-left px-4 py-3 font-medium text-muted-foreground">Family</th>
                      <th className="text-right px-4 py-3 font-medium text-muted-foreground">Amount</th>
                      <th className="text-left px-4 py-3 font-medium text-muted-foreground">Method</th>
                      <th className="text-left px-4 py-3 font-medium text-muted-foreground">Date</th>
                      <th className="text-left px-4 py-3 font-medium text-muted-foreground">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPayments.map((p) => {
                      const sc = paymentStatusConfig[p.status];
                      return (
                        <tr key={p.id} className="border-b border-border/50 hover:bg-accent/20">
                          <td className="px-4 py-3 font-mono text-xs">{p.id}</td>
                          <td className="px-4 py-3 font-mono text-xs">{p.bookingId}</td>
                          <td className="px-4 py-3">{p.familyName}</td>
                          <td className="px-4 py-3 text-right font-medium">{fmt(p.amount)}</td>
                          <td className="px-4 py-3">{p.method}</td>
                          <td className="px-4 py-3 text-muted-foreground">{new Date(p.date).toLocaleDateString("en-IN")}</td>
                          <td className="px-4 py-3"><Badge variant="outline" className={sc.className}>{sc.label}</Badge></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </TabsContent>

          {/* Payouts Tab */}
          <TabsContent value="payouts" className="space-y-4">
            <div className="relative max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search payouts…" value={payoutSearch} onChange={(e) => setPayoutSearch(e.target.value)} className="pl-9" />
            </div>
            <div className="rounded-lg border border-border overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-accent/50 border-b border-border">
                      <th className="text-left px-4 py-3 font-medium text-muted-foreground">Payout ID</th>
                      <th className="text-left px-4 py-3 font-medium text-muted-foreground">Booking</th>
                      <th className="text-left px-4 py-3 font-medium text-muted-foreground">Agency</th>
                      <th className="text-right px-4 py-3 font-medium text-muted-foreground">Gross</th>
                      <th className="text-right px-4 py-3 font-medium text-muted-foreground">Commission</th>
                      <th className="text-right px-4 py-3 font-medium text-muted-foreground">Net Payout</th>
                      <th className="text-left px-4 py-3 font-medium text-muted-foreground">Status</th>
                      <th className="text-left px-4 py-3 font-medium text-muted-foreground">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPayouts.map((p) => (
                      <tr key={p.id} className="border-b border-border/50 hover:bg-accent/20">
                        <td className="px-4 py-3 font-mono text-xs">{p.id}</td>
                        <td className="px-4 py-3 font-mono text-xs">{p.bookingId}</td>
                        <td className="px-4 py-3">{p.agencyName}</td>
                        <td className="px-4 py-3 text-right">{fmt(p.grossAmount)}</td>
                        <td className="px-4 py-3 text-right text-destructive">{fmt(p.commission)}</td>
                        <td className="px-4 py-3 text-right font-medium">{fmt(p.netPayout)}</td>
                        <td className="px-4 py-3">
                          <Badge variant="outline" className={p.payoutStatus === "paid" ? "bg-success/10 text-success border-success/20" : "bg-warning/10 text-warning border-warning/20"}>
                            {p.payoutStatus === "paid" ? "Paid" : "Pending"}
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          {p.payoutStatus === "pending" && (
                            <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => handleMarkPaid(p.id)}>
                              <CheckCircle2 className="h-3 w-3 mr-1" /> Mark Paid
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
}
