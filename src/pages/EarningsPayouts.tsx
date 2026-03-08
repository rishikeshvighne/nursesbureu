import { useNavigate } from "react-router-dom";
import {
  ArrowLeft, IndianRupee, TrendingUp, Calendar, Download,
  CheckCircle2, Clock, AlertCircle, Loader2
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import UserHeader from "@/components/UserHeader";
import { usePayments, useBookings } from "@/hooks/useSupabaseData";

const statusConfig: Record<string, { label: string; icon: typeof Clock; className: string }> = {
  completed: { label: "Paid", icon: CheckCircle2, className: "bg-success/10 text-success border-success/20" },
  processing: { label: "Processing", icon: Clock, className: "bg-warning/10 text-warning border-warning/20" },
  pending: { label: "Pending", icon: AlertCircle, className: "bg-info/10 text-info border-info/20" },
};

export default function EarningsPayouts() {
  const navigate = useNavigate();
  const { data: payments, isLoading } = usePayments();
  const { data: bookings } = useBookings();

  const totalEarnings = payments?.reduce((sum, p) => sum + Number(p.amount), 0) || 0;
  const totalBookings = bookings?.length || 0;
  const pendingAmount = payments?.filter(p => p.payment_status !== "completed").reduce((sum, p) => sum + Number(p.agency_payout || 0), 0) || 0;

  return (
    <div className="min-h-screen bg-background">
      <UserHeader />
      <div className="max-w-6xl mx-auto p-4 md:p-8">
        <Button variant="ghost" size="sm" className="mb-4 text-muted-foreground" onClick={() => navigate("/agency")}>
          <ArrowLeft className="h-4 w-4 mr-1" /> Back to Dashboard
        </Button>

        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-heading font-bold text-foreground">Earnings & Payouts</h1>
            <p className="text-sm text-muted-foreground">Track your revenue and payment history</p>
          </div>
          <Button variant="outline" size="sm"><Download className="h-4 w-4 mr-1" /> Export</Button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
          {[
            { label: "Total Earnings", value: `₹${(totalEarnings / 1000).toFixed(0)}K`, icon: IndianRupee, gradient: "gradient-primary" },
            { label: "Total Bookings", value: String(totalBookings), icon: Calendar, gradient: "gradient-success" },
            { label: "Pending Payout", value: `₹${(pendingAmount / 1000).toFixed(0)}K`, icon: Clock, gradient: "bg-muted" },
          ].map((stat) => (
            <Card key={stat.label} className="shadow-card border-border/50">
              <CardContent className="p-4 flex items-center gap-3">
                <div className={cn("h-10 w-10 rounded-lg flex items-center justify-center shrink-0", stat.gradient)}>
                  <stat.icon className="h-5 w-5 text-primary-foreground" />
                </div>
                <div>
                  <p className="text-xl font-heading font-bold text-foreground">{stat.value}</p>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="shadow-card border-border/50 overflow-hidden">
          <CardHeader>
            <CardTitle className="text-base font-heading font-semibold flex items-center gap-2">
              <IndianRupee className="h-5 w-5 text-primary" /> Payment History
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
            ) : !payments?.length ? (
              <p className="text-center py-12 text-muted-foreground">No payments recorded yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead className="font-heading">Date</TableHead>
                      <TableHead className="font-heading">Amount</TableHead>
                      <TableHead className="font-heading">Commission</TableHead>
                      <TableHead className="font-heading">Net Payout</TableHead>
                      <TableHead className="font-heading">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {payments.map((p) => {
                      const sc = statusConfig[p.payment_status] || statusConfig.pending;
                      return (
                        <TableRow key={p.id} className="hover:bg-accent/30">
                          <TableCell className="text-sm font-medium text-foreground whitespace-nowrap">{new Date(p.created_at).toLocaleDateString("en-IN")}</TableCell>
                          <TableCell className="text-sm text-muted-foreground">₹{Number(p.amount).toLocaleString("en-IN")}</TableCell>
                          <TableCell className="text-sm text-destructive/80">₹{Number(p.platform_commission || 0).toLocaleString("en-IN")}</TableCell>
                          <TableCell className="text-sm font-semibold text-foreground">₹{Number(p.agency_payout || 0).toLocaleString("en-IN")}</TableCell>
                          <TableCell>
                            <Badge variant="outline" className={cn("text-xs", sc.className)}>
                              <sc.icon className="h-3 w-3 mr-1" />{sc.label}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
