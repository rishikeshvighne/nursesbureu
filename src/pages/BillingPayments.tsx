import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft, IndianRupee, Download, FileText, CheckCircle2,
  Clock, AlertCircle, CreditCard, Filter, Search, Calendar,
  Receipt, TrendingUp
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { toast } from "@/components/ui/sonner";
import UserHeader from "@/components/UserHeader";

interface Invoice {
  id: string;
  bookingId: string;
  caregiver: string;
  agency: string;
  serviceType: string;
  period: string;
  shifts: number;
  ratePerShift: number;
  totalAmount: number;
  status: "paid" | "pending" | "overdue" | "processing";
  issuedDate: string;
  dueDate: string;
  paidDate: string | null;
  paymentMethod: string | null;
}

const mockInvoices: Invoice[] = [
  {
    id: "INV-2026-001", bookingId: "BK045", caregiver: "Priya Nair", agency: "Sahyadri Nursing",
    serviceType: "Post-Surgery Care", period: "1–7 Mar 2026", shifts: 7, ratePerShift: 3200,
    totalAmount: 22400, status: "paid", issuedDate: "8 Mar 2026", dueDate: "15 Mar 2026",
    paidDate: "8 Mar 2026", paymentMethod: "UPI"
  },
  {
    id: "INV-2026-002", bookingId: "BK045", caregiver: "Priya Nair", agency: "Sahyadri Nursing",
    serviceType: "Post-Surgery Care", period: "8–14 Mar 2026", shifts: 7, ratePerShift: 3200,
    totalAmount: 22400, status: "pending", issuedDate: "8 Mar 2026", dueDate: "15 Mar 2026",
    paidDate: null, paymentMethod: null
  },
  {
    id: "INV-2026-003", bookingId: "BK042", caregiver: "Ravi Kumar", agency: "CareFirst Services",
    serviceType: "Elderly Care", period: "15–21 Mar 2026", shifts: 7, ratePerShift: 2200,
    totalAmount: 15400, status: "pending", issuedDate: "8 Mar 2026", dueDate: "22 Mar 2026",
    paidDate: null, paymentMethod: null
  },
  {
    id: "INV-2026-004", bookingId: "BK038", caregiver: "Anita Devi", agency: "MedConnect",
    serviceType: "Chronic Illness", period: "1–14 Feb 2026", shifts: 14, ratePerShift: 2500,
    totalAmount: 35000, status: "paid", issuedDate: "15 Feb 2026", dueDate: "22 Feb 2026",
    paidDate: "16 Feb 2026", paymentMethod: "Net Banking"
  },
  {
    id: "INV-2026-005", bookingId: "BK038", caregiver: "Anita Devi", agency: "MedConnect",
    serviceType: "Chronic Illness", period: "15–28 Feb 2026", shifts: 14, ratePerShift: 2500,
    totalAmount: 35000, status: "paid", issuedDate: "1 Mar 2026", dueDate: "8 Mar 2026",
    paidDate: "2 Mar 2026", paymentMethod: "UPI"
  },
  {
    id: "INV-2026-006", bookingId: "BK033", caregiver: "Suman Patil", agency: "LifeLine Staffing",
    serviceType: "Physiotherapy", period: "20–26 Jan 2026", shifts: 7, ratePerShift: 1800,
    totalAmount: 12600, status: "overdue", issuedDate: "27 Jan 2026", dueDate: "3 Feb 2026",
    paidDate: null, paymentMethod: null
  },
];

const statusConfig = {
  paid: { label: "Paid", icon: CheckCircle2, className: "bg-success/10 text-success border-success/20" },
  pending: { label: "Pending", icon: Clock, className: "bg-warning/10 text-warning border-warning/20" },
  overdue: { label: "Overdue", icon: AlertCircle, className: "bg-destructive/10 text-destructive border-destructive/20" },
  processing: { label: "Processing", icon: Clock, className: "bg-info/10 text-info border-info/20" },
};

export default function BillingPayments() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const filtered = mockInvoices.filter(inv => {
    const matchSearch = inv.id.toLowerCase().includes(search.toLowerCase()) ||
      inv.caregiver.toLowerCase().includes(search.toLowerCase()) ||
      inv.serviceType.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "all" || inv.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const totalPaid = mockInvoices.filter(i => i.status === "paid").reduce((s, i) => s + i.totalAmount, 0);
  const totalPending = mockInvoices.filter(i => i.status === "pending").reduce((s, i) => s + i.totalAmount, 0);
  const totalOverdue = mockInvoices.filter(i => i.status === "overdue").reduce((s, i) => s + i.totalAmount, 0);

  const handlePay = (inv: Invoice) => {
    toast.success(`Payment initiated for ${inv.id}`, {
      description: `₹${inv.totalAmount.toLocaleString("en-IN")} via payment gateway`,
    });
  };

  const handleDownload = (inv: Invoice) => {
    toast.info(`Downloading receipt for ${inv.id}`);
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
          <p className="text-sm text-muted-foreground">View invoices, make payments, and download receipts</p>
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
                <p className="text-xs text-muted-foreground">Overdue</p>
                <p className="text-xl font-heading font-bold text-destructive">₹{totalOverdue.toLocaleString("en-IN")}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-5">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search invoice, caregiver, or service…" className="pl-9" value={search} onChange={e => setSearch(e.target.value)} maxLength={100} />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-40">
              <Filter className="h-4 w-4 mr-2 text-muted-foreground" />
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="paid">Paid</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="overdue">Overdue</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Invoices Table */}
        <Card className="shadow-card border-border/50 overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="font-heading">Invoice</TableHead>
                  <TableHead className="font-heading">Service</TableHead>
                  <TableHead className="font-heading">Period</TableHead>
                  <TableHead className="font-heading text-right">Amount</TableHead>
                  <TableHead className="font-heading">Status</TableHead>
                  <TableHead className="font-heading">Due Date</TableHead>
                  <TableHead className="font-heading w-28"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-10 text-muted-foreground">
                      No invoices found matching your filters.
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map(inv => {
                    const sc = statusConfig[inv.status];
                    return (
                      <TableRow key={inv.id} className="hover:bg-accent/30">
                        <TableCell>
                          <div>
                            <p className="font-medium text-foreground text-sm">{inv.id}</p>
                            <p className="text-[11px] text-muted-foreground">{inv.bookingId}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="text-sm text-foreground">{inv.serviceType}</p>
                            <p className="text-[11px] text-muted-foreground">{inv.caregiver} · {inv.agency}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm text-foreground">{inv.period}</span>
                          <p className="text-[11px] text-muted-foreground">{inv.shifts} shifts × ₹{inv.ratePerShift.toLocaleString("en-IN")}</p>
                        </TableCell>
                        <TableCell className="text-right">
                          <span className="font-heading font-bold text-foreground">₹{inv.totalAmount.toLocaleString("en-IN")}</span>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className={cn("text-xs", sc.className)}>
                            <sc.icon className="h-3 w-3 mr-1" />{sc.label}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">{inv.dueDate}</TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            {(inv.status === "pending" || inv.status === "overdue") && (
                              <Button size="sm" className="gradient-primary border-0 text-primary-foreground text-xs h-7 px-2" onClick={() => handlePay(inv)}>
                                <CreditCard className="h-3 w-3 mr-1" /> Pay
                              </Button>
                            )}
                            {inv.status === "paid" && (
                              <Button variant="outline" size="sm" className="text-xs h-7 px-2" onClick={() => handleDownload(inv)}>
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
        </Card>
      </div>
    </div>
  );
}
