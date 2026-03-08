import { ArrowUpRight, ArrowDownRight, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { kpiData, revenueChartData, requestsChartData } from "@/data/mockData";
import AdminLayout from "@/components/AdminLayout";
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

export default function Dashboard() {
  return (
    <AdminLayout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-heading font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Overview of your platform's key performance indicators
          </p>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
          {kpiData.map((kpi) => (
            <Card key={kpi.label} className="shadow-card border-border/50 overflow-hidden relative">
              <div className={`absolute top-0 left-0 w-1 h-full ${typeStyles[kpi.type]}`} />
              <CardContent className="p-5 pl-6">
                <p className="text-sm font-medium text-muted-foreground">{kpi.label}</p>
                <div className="flex items-end justify-between mt-2">
                  <p className="text-3xl font-heading font-bold text-foreground">{kpi.value}</p>
                  <div className={`flex items-center gap-1 text-xs font-medium ${kpi.change >= 0 ? "text-success" : "text-destructive"}`}>
                    {kpi.change >= 0 ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
                    {Math.abs(kpi.change)}%
                  </div>
                </div>
                <p className="text-xs text-muted-foreground mt-1">{kpi.changeLabel}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {/* Revenue Chart */}
          <Card className="shadow-card border-border/50">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-heading font-semibold">Revenue Trend</CardTitle>
                <div className="flex items-center gap-1 text-xs text-success font-medium">
                  <TrendingUp className="h-3.5 w-3.5" />
                  +22% this month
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

          {/* Requests Chart */}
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

        {/* Recent Activity */}
        <Card className="shadow-card border-border/50">
          <CardHeader>
            <CardTitle className="text-base font-heading font-semibold">Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { time: "2 min ago", text: "New care request submitted by Suresh Rane", type: "primary" },
                { time: "15 min ago", text: "Agency CareFirst Nursing Services submitted vetting documents", type: "warning" },
                { time: "1 hour ago", text: "Booking #BK042 fulfilled by Sahyadri Nursing Bureau", type: "success" },
                { time: "3 hours ago", text: "Support ticket TK006 escalated to urgent priority", type: "danger" },
                { time: "5 hours ago", text: "New B2B manager registered: Anita Sharma (LifeLine Staffing)", type: "primary" },
              ].map((activity, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className={`mt-1.5 h-2 w-2 rounded-full shrink-0 ${typeStyles[activity.type as keyof typeof typeStyles]}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-foreground">{activity.text}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
