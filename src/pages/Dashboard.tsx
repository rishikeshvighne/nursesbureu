import { ArrowUpRight, ArrowDownRight, TrendingUp, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import AdminLayout from "@/components/AdminLayout";
import { useAdminKPIs } from "@/hooks/useSupabaseData";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area
} from "recharts";

const typeStyles = {
  primary: "gradient-primary",
  success: "gradient-success",
  warning: "gradient-warning",
  danger: "gradient-danger",
};

// Static chart data (will be replaced with real aggregates later)
const revenueChartData = [
  { month: "Oct", revenue: 520000 },
  { month: "Nov", revenue: 580000 },
  { month: "Dec", revenue: 610000 },
  { month: "Jan", revenue: 690000 },
  { month: "Feb", revenue: 750000 },
  { month: "Mar", revenue: 842500 },
];

const requestsChartData = [
  { day: "Mon", requests: 8, fulfilled: 6 },
  { day: "Tue", requests: 12, fulfilled: 10 },
  { day: "Wed", requests: 6, fulfilled: 5 },
  { day: "Thu", requests: 15, fulfilled: 11 },
  { day: "Fri", requests: 10, fulfilled: 9 },
  { day: "Sat", requests: 4, fulfilled: 3 },
  { day: "Sun", requests: 3, fulfilled: 2 },
];

export default function Dashboard() {
  const { data: kpis, isLoading } = useAdminKPIs();

  const kpiCards = [
    { label: "New Requests", value: kpis?.newRequests?.toString() || "0", change: 0, changeLabel: "pending", type: "primary" as const },
    { label: "Pending Vetting", value: kpis?.pendingVetting?.toString() || "0", change: 0, changeLabel: "agencies", type: "warning" as const },
    { label: "Active Bookings", value: kpis?.activeBookings?.toString() || "0", change: 0, changeLabel: "current", type: "success" as const },
    { label: "Revenue MTD", value: kpis ? `₹${kpis.revenueMTD.toLocaleString("en-IN")}` : "₹0", change: 0, changeLabel: "this month", type: "primary" as const },
  ];

  return (
    <AdminLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-heading font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Overview of your platform's key performance indicators
          </p>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
              {kpiCards.map((kpi) => (
                <Card key={kpi.label} className="shadow-card border-border/50 overflow-hidden relative">
                  <div className={`absolute top-0 left-0 w-1 h-full ${typeStyles[kpi.type]}`} />
                  <CardContent className="p-5 pl-6">
                    <p className="text-sm font-medium text-muted-foreground">{kpi.label}</p>
                    <div className="flex items-end justify-between mt-2">
                      <p className="text-3xl font-heading font-bold text-foreground">{kpi.value}</p>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">{kpi.changeLabel}</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              <Card className="shadow-card border-border/50">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base font-heading font-semibold">Revenue Trend</CardTitle>
                    <div className="flex items-center gap-1 text-xs text-success font-medium">
                      <TrendingUp className="h-3.5 w-3.5" />
                      Live data coming soon
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={260}>
                    <AreaChart data={revenueChartData}>
                      <defs>
                        <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(199, 89%, 42%)" stopOpacity={0.2} />
                          <stop offset="95%" stopColor="hsl(199, 89%, 42%)" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(214, 20%, 90%)" />
                      <XAxis dataKey="month" tick={{ fontSize: 12, fill: "hsl(215, 14%, 50%)" }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 12, fill: "hsl(215, 14%, 50%)" }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${(v / 100000).toFixed(1)}L`} />
                      <Tooltip formatter={(value: number) => [`₹${value.toLocaleString("en-IN")}`, "Revenue"]} />
                      <Area type="monotone" dataKey="revenue" stroke="hsl(199, 89%, 42%)" strokeWidth={2.5} fillOpacity={1} fill="url(#colorRevenue)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card className="shadow-card border-border/50">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base font-heading font-semibold">Weekly Requests vs Fulfilled</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={260}>
                    <BarChart data={requestsChartData} barGap={4}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(214, 20%, 90%)" />
                      <XAxis dataKey="day" tick={{ fontSize: 12, fill: "hsl(215, 14%, 50%)" }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 12, fill: "hsl(215, 14%, 50%)" }} axisLine={false} tickLine={false} />
                      <Tooltip />
                      <Bar dataKey="requests" fill="hsl(199, 89%, 42%)" radius={[4, 4, 0, 0]} name="Requests" />
                      <Bar dataKey="fulfilled" fill="hsl(158, 64%, 40%)" radius={[4, 4, 0, 0]} name="Fulfilled" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            <Card className="shadow-card border-border/50">
              <CardHeader>
                <CardTitle className="text-base font-heading font-semibold">System Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="mt-1.5 h-2 w-2 rounded-full shrink-0 gradient-success" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-foreground">Database connected — {kpis?.totalRequests || 0} care requests, {kpis?.totalAgencies || 0} agencies registered</p>
                      <p className="text-xs text-muted-foreground mt-0.5">Lovable Cloud active</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="mt-1.5 h-2 w-2 rounded-full shrink-0 gradient-primary" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-foreground">Authentication system active with role-based access control</p>
                      <p className="text-xs text-muted-foreground mt-0.5">4 roles: Admin, B2C Family, B2B Manager, Nurse</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </AdminLayout>
  );
}
