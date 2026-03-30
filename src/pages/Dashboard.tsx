import { Loader2, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import AdminLayout from "@/components/AdminLayout";
import { useAdminKPIs } from "@/hooks/useSupabaseData";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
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

function useRevenueChart() {
  return useQuery({
    queryKey: ["admin_revenue_chart"],
    queryFn: async () => {
      const { data } = await supabase
        .from("payments")
        .select("amount, created_at, payment_status")
        .eq("payment_status", "completed")
        .order("created_at", { ascending: true });

      if (!data || data.length === 0) return [];

      const monthMap = new Map<string, number>();
      data.forEach(p => {
        const d = new Date(p.created_at);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
        monthMap.set(key, (monthMap.get(key) || 0) + Number(p.amount));
      });

      const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      return Array.from(monthMap.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .slice(-6)
        .map(([key, revenue]) => ({
          month: months[parseInt(key.split("-")[1]) - 1],
          revenue,
        }));
    },
  });
}

function useRequestsChart() {
  return useQuery({
    queryKey: ["admin_requests_chart"],
    queryFn: async () => {
      const now = new Date();
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

      const [{ data: requests }, { data: bookings }] = await Promise.all([
        supabase.from("care_requests").select("created_at").gte("created_at", weekAgo.toISOString()),
        supabase.from("bookings").select("created_at").gte("created_at", weekAgo.toISOString()),
      ]);

      const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      const reqByDay = new Map<number, number>();
      const fulByDay = new Map<number, number>();

      (requests || []).forEach(r => {
        const day = new Date(r.created_at).getDay();
        reqByDay.set(day, (reqByDay.get(day) || 0) + 1);
      });
      (bookings || []).forEach(b => {
        const day = new Date(b.created_at).getDay();
        fulByDay.set(day, (fulByDay.get(day) || 0) + 1);
      });

      // Start from Monday
      return [1, 2, 3, 4, 5, 6, 0].map(d => ({
        day: days[d],
        requests: reqByDay.get(d) || 0,
        fulfilled: fulByDay.get(d) || 0,
      }));
    },
  });
}

export default function Dashboard() {
  const { data: kpis, isLoading } = useAdminKPIs();
  const { data: revenueData } = useRevenueChart();
  const { data: requestsData } = useRequestsChart();

  const kpiCards = [
    { label: "New Requests", value: kpis?.newRequests?.toString() || "0", changeLabel: "pending", type: "primary" as const },
    { label: "Pending Vetting", value: kpis?.pendingVetting?.toString() || "0", changeLabel: "agencies", type: "warning" as const },
    { label: "Active Bookings", value: kpis?.activeBookings?.toString() || "0", changeLabel: "current", type: "success" as const },
    { label: "Revenue MTD", value: kpis ? `₹${kpis.revenueMTD.toLocaleString("en-IN")}` : "₹0", changeLabel: "this month", type: "primary" as const },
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
                      Live data
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {revenueData && revenueData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={260}>
                      <AreaChart data={revenueData}>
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
                  ) : (
                    <div className="flex items-center justify-center h-[260px] text-muted-foreground text-sm">
                      No payment data yet. Revenue will appear here as payments are processed.
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="shadow-card border-border/50">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base font-heading font-semibold">Weekly Requests vs Fulfilled</CardTitle>
                </CardHeader>
                <CardContent>
                  {requestsData && requestsData.some(d => d.requests > 0 || d.fulfilled > 0) ? (
                    <ResponsiveContainer width="100%" height={260}>
                      <BarChart data={requestsData} barGap={4}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(214, 20%, 90%)" />
                        <XAxis dataKey="day" tick={{ fontSize: 12, fill: "hsl(215, 14%, 50%)" }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fontSize: 12, fill: "hsl(215, 14%, 50%)" }} axisLine={false} tickLine={false} />
                        <Tooltip />
                        <Bar dataKey="requests" fill="hsl(199, 89%, 42%)" radius={[4, 4, 0, 0]} name="Requests" />
                        <Bar dataKey="fulfilled" fill="hsl(158, 64%, 40%)" radius={[4, 4, 0, 0]} name="Fulfilled" />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="flex items-center justify-center h-[260px] text-muted-foreground text-sm">
                      No activity this week. Charts will populate as requests come in.
                    </div>
                  )}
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