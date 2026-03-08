import { useNavigate } from "react-router-dom";
import {
  CalendarDays, Clock, CheckCircle2, AlertCircle,
  ClipboardList, User, FileText, MapPin, LogIn
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/contexts/AuthContext";
import UserHeader from "@/components/UserHeader";
import { useMyCaregiver, useNurseBookings } from "@/hooks/useSupabaseData";
import { format, isToday, isThisWeek, parseISO } from "date-fns";

const shiftStatusConfig: Record<string, { label: string; className: string }> = {
  confirmed: { label: "Confirmed", className: "bg-success/10 text-success border-success/20" },
  pending: { label: "Pending", className: "bg-warning/10 text-warning border-warning/20" },
  in_progress: { label: "In Progress", className: "bg-primary/10 text-primary border-primary/20" },
};

export default function NurseDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data: caregiver, isLoading: cgLoading } = useMyCaregiver();
  const { data: bookings, isLoading: bkLoading } = useNurseBookings(caregiver?.id);

  const isLoading = cgLoading || bkLoading;

  const upcomingBookings = (bookings || []).filter(b =>
    ["confirmed", "pending", "in_progress"].includes(b.status)
  );
  const completedCount = (bookings || []).filter(b => b.status === "completed").length;
  const todayCount = upcomingBookings.filter(b => b.shift_start && isToday(parseISO(b.shift_start))).length;
  const weekCount = upcomingBookings.filter(b => b.shift_start && isThisWeek(parseISO(b.shift_start))).length;
  const pendingCount = upcomingBookings.filter(b => b.status === "pending").length;

  return (
    <div className="min-h-screen bg-background">
      <UserHeader />
      <div className="border-b border-border bg-card px-4 md:px-8 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-xl font-heading font-bold text-foreground">Welcome, {user?.name?.split(" ")[0]}</h1>
            <p className="text-sm text-muted-foreground">Manage your shifts, profile & credentials</p>
          </div>
          <Button className="gradient-primary border-0 text-primary-foreground" size="sm" onClick={() => navigate("/nurse/check-in")}>
            <LogIn className="h-4 w-4 mr-1" /> Check In
          </Button>
        </div>
      </div>

      <div className="max-w-5xl mx-auto p-4 md:p-8 space-y-6">
        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Today's Shifts", value: todayCount, icon: Clock, type: "gradient-primary" },
            { label: "This Week", value: weekCount, icon: CalendarDays, type: "gradient-success" },
            { label: "Pending Offers", value: pendingCount, icon: AlertCircle, type: "gradient-warning" },
            { label: "Completed", value: completedCount, icon: CheckCircle2, type: "bg-muted" },
          ].map((stat) => (
            <Card key={stat.label} className="shadow-card border-border/50">
              <CardContent className="p-4 flex items-center gap-3">
                <div className={`h-10 w-10 rounded-lg ${stat.type} flex items-center justify-center shrink-0`}>
                  <stat.icon className="h-5 w-5 text-primary-foreground" />
                </div>
                <div>
                  {isLoading ? (
                    <Skeleton className="h-7 w-8" />
                  ) : (
                    <p className="text-2xl font-heading font-bold text-foreground">{stat.value}</p>
                  )}
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Upcoming Shifts */}
        <Card className="shadow-card border-border/50">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-heading font-semibold flex items-center gap-2">
                <CalendarDays className="h-5 w-5 text-primary" /> Upcoming Shifts
              </CardTitle>
              <Button variant="outline" size="sm" onClick={() => navigate("/nurse/shifts")}>
                View All
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {isLoading ? (
              Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-20 w-full" />)
            ) : upcomingBookings.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">No upcoming shifts</p>
            ) : (
              upcomingBookings.slice(0, 5).map((booking) => {
                const sc = shiftStatusConfig[booking.status] || shiftStatusConfig.pending;
                const contactName = (booking as any).care_requests?.contact_name || "Patient";
                const location = (booking as any).care_requests?.care_location;
                const locationStr = location?.city ? `${location.area || ""}, ${location.city}`.replace(/^, /, "") : "—";
                return (
                  <div key={booking.id} className="flex items-start justify-between p-4 rounded-lg bg-accent/30 border border-border/50">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-foreground">{contactName}</span>
                        <Badge variant="outline" className={sc.className}>{sc.label}</Badge>
                      </div>
                      <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                        {booking.shift_start && (
                          <span className="flex items-center gap-1">
                            <CalendarDays className="h-3 w-3" />{format(parseISO(booking.shift_start), "d MMM yyyy")}
                          </span>
                        )}
                        {booking.shift_start && booking.shift_end && (
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {format(parseISO(booking.shift_start), "h:mm a")} – {format(parseISO(booking.shift_end), "h:mm a")}
                          </span>
                        )}
                        <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{locationStr}</span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[
            { icon: ClipboardList, title: "My Shifts", desc: "View & manage shifts", action: () => navigate("/nurse/shifts") },
            { icon: User, title: "My Profile", desc: "Update your details", action: () => navigate("/nurse/profile") },
            { icon: FileText, title: "Credentials", desc: "Manage certifications", action: () => navigate("/nurse/credentials") },
            { icon: LogIn, title: "Check In/Out", desc: "Digital attendance", action: () => navigate("/nurse/check-in") },
          ].map((item) => (
            <Card key={item.title} className="shadow-card border-border/50 hover:shadow-elevated transition-shadow cursor-pointer" onClick={item.action}>
              <CardContent className="p-5 text-center space-y-2">
                <item.icon className="h-8 w-8 text-primary mx-auto" />
                <h3 className="font-heading font-semibold text-foreground text-sm">{item.title}</h3>
                <p className="text-xs text-muted-foreground">{item.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
