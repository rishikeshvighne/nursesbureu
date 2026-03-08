import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft, IndianRupee, TrendingUp, TrendingDown,
  Calendar, Download, CheckCircle2, Clock, AlertCircle
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts";
import { cn } from "@/lib/utils";
import UserHeader from "@/components/UserHeader";

const monthlyRevenue = [
  { month: "Oct", revenue: 128000, bookings: 18 },
  { month: "Nov", revenue: 142000, bookings: 21 },
  { month: "Dec", revenue: 135000, bookings: 19 },
  { month: "Jan", revenue: 158000, bookings: 24 },
  { month: "Feb", revenue: 172000, bookings: 26 },
  { month: "Mar", revenue: 180000, bookings: 28 },
];

interface Payout {
  id: string;
  period: string;
  amount: string;
  bookings: number;
  deductions: string;
  netAmount: string;
  status: "paid" | "processing" | "pending";
  paidDate: string | null;
  method: string;
}

const payouts: Payout[] = [
  { id: "PO006", period: "1–7 Mar 2026", amount: "₹48,200", bookings: 7, deductions: "₹4,820", netAmount: "₹43,380", status: "pending", paidDate: null, method: "Bank Transfer" },
  { id: "PO005", period: "22–28 Feb 2026", amount: "₹52,600", bookings: 8, deductions: "₹5,260", netAmount: "₹47,340", status: "processing", paidDate: null, method: "Bank Transfer" },
  { id: "PO004", period: "15–21 Feb 2026", amount: "₹44,800", bookings: 6, deductions: "₹4,480", netAmount: "₹40,320", status: "paid", paidDate: "24 Feb 2026", method: "Bank Transfer" },
  { id: "PO003", period: "8–14 Feb 2026", amount: "₹38,400", bookings: 5, deductions: "₹3,840", netAmount: "₹34,560", status: "paid", paidDate: "17 Feb 2026", method: "Bank Transfer" },
  { id: "PO002", period: "1–7 Feb 2026", amount: "₹41,200", bookings: 6, deductions: "₹4,120", netAmount: "₹37,080", status: "paid", paidDate: "10 Feb 2026", method: "Bank Transfer" },
  { id: "PO001", period: "25–31 Jan 2026", amount: "₹45,600", bookings: 7, deductions: "₹4,560", netAmount: "₹41,040", status: "paid", paidDate: "3 Feb 2026", method: "Bank Transfer" },
];

const statusConfig: Record<string, { label: string; icon: typeof Clock; className: string }> = {
  paid: { label: "Paid", icon: CheckCircle2, className: "bg-success/10 text-success border-success/20" },
  processing: { label: "Processing", icon: Clock, className: "bg-warning/10 text-warning border-warning/20" },
  pending: { label: "Pending", icon: AlertCircle, className: "bg-info/10 text-info border-info/20" },
};

export default function EarningsPayouts() {
  const navigate = useNavigate();
  const [period, setPeriod] = useState("6months");

  const currentMonth = monthlyRevenue[monthlyRevenue.length - 1];
  const prevMonth = monthlyRevenue[monthlyRevenue.length - 2];
  const revenueChange = Math.round(((currentMonth.revenue - prevMonth.revenue) / prevMonth.revenue) * 100);

  const totalEarnings = monthlyRevenue.reduce((sum, m) => sum + m.revenue, 0);
  const totalBookings = monthlyRevenue.reduce((sum, m) => sum + m.bookings, 0);
  const pendingAmount = payouts.filter((p) => p.status !== "paid").reduce((sum, p) => sum + parseInt(p.netAmount.replace(/[₹,]/g, "")), 0);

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
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-1" /> Export
          </Button>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          {[
            { label: "This Month", value: `₹${(currentMonth.revenue / 1000).toFixed(0)}K`, change: revenueChange, icon: IndianRupee, gradient: "gradient-primary" },
            { label: "6-Month Total", value: `₹${(totalEarnings / 100000).toFixed(1)}L`, change: null, icon: TrendingUp, gradient: "gradient-success" },
            { label: "Total Bookings", value: totalBookings.toString(), change: null, icon: Calendar, gradient: "gradient-warning" },
            { label: "Pending Payout", value: `₹${(pendingAmount / 1000).toFixed(0)}K`, change: null, icon: Clock, gradient: "bg-muted" },
          ].map((stat) => (
            <Card key={stat.label} className="shadow-card border-border/50">
              <CardContent className="p-4 flex items-center gap-3">
                <div className={cn("h-10 w-10 rounded-lg flex items-center justify-center shrink-0", stat.gradient)}>
                  <stat.icon className="h-5 w-5 text-primary-foreground" />
                </div>
                <div>
                  <p className="text-xl font-heading font-bold text-foreground">{stat.value}</p>
                  <div className="flex items-center gap-1">
                    <p className="text-xs text-muted-foreground">{stat.label}</p>
                    {stat.change !== null && (
                      <span className={cn("text-[10px] font-medium flex items-center", stat.change >= 0 ? "text-success" : "text-destructive")}>
                        {stat.change >= 0 ? <TrendingUp className="h-2.5 w-2.5 mr-0.5" /> : <TrendingDown className="h-2.5 w-2.5 mr-0.5" />}
                        {Math.abs(stat.change)}%
                      </span>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <Card className="shadow-card border-border/50">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-heading font-semibold flex items-center gap-2">
                  <IndianRupee className="h-4 w-4 text-primary" /> Monthly Revenue
                </CardTitle>
                <Select value={period} onValueChange={setPeriod}>
                  <SelectTrigger className="w-28 h-7 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="3months">3 Months</SelectItem>
                    <SelectItem value="6months">6 Months</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={period === "3months" ? monthlyRevenue.slice(-3) : monthlyRevenue}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                    <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} tickFormatter={(v) => `₹${v / 1000}K`} />
                    <Tooltip
                      contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }}
                      formatter={(value: number) => [`₹${value.toLocaleString("en-IN")}`, "Revenue"]}
                    />
                    <Bar dataKey="revenue" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-card border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-heading font-semibold flex items-center gap-2">
                <Calendar className="h-4 w-4 text-primary" /> Bookings Trend
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={period === "3months" ? monthlyRevenue.slice(-3) : monthlyRevenue}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                    <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                    <Tooltip
                      contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }}
                    />
                    <Line type="monotone" dataKey="bookings" stroke="hsl(var(--success))" strokeWidth={2} dot={{ fill: "hsl(var(--success))", r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Payout History */}
        <Card className="shadow-card border-border/50 overflow-hidden">
          <CardHeader>
            <CardTitle className="text-base font-heading font-semibold flex items-center gap-2">
              <IndianRupee className="h-5 w-5 text-primary" /> Payout History
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead className="font-heading">Period</TableHead>
                    <TableHead className="font-heading">Gross</TableHead>
                    <TableHead className="font-heading">Bookings</TableHead>
                    <TableHead className="font-heading">Deductions</TableHead>
                    <TableHead className="font-heading">Net Payout</TableHead>
                    <TableHead className="font-heading">Status</TableHead>
                    <TableHead className="font-heading">Paid On</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {payouts.map((p) => {
                    const sc = statusConfig[p.status];
                    return (
                      <TableRow key={p.id} className="hover:bg-accent/30">
                        <TableCell className="text-sm font-medium text-foreground whitespace-nowrap">{p.period}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{p.amount}</TableCell>
                        <TableCell className="text-sm text-muted-foreground text-center">{p.bookings}</TableCell>
                        <TableCell className="text-sm text-destructive/80">{p.deductions}</TableCell>
                        <TableCell className="text-sm font-semibold text-foreground">{p.netAmount}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className={cn("text-xs", sc.className)}>
                            <sc.icon className="h-3 w-3 mr-1" />{sc.label}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">{p.paidDate || "—"}</TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
