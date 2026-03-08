import { 
  Users, CalendarDays, ClipboardCheck, TrendingUp,
  UserPlus, Bell, MapPin, IndianRupee, Settings2, TicketCheck, Loader2
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import UserHeader from "@/components/UserHeader";
import { useMyAgency, useCaregivers, useBookings, useCareRequests } from "@/hooks/useSupabaseData";

export default function AgencyDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data: agency, isLoading: loadingAgency } = useMyAgency();
  const { data: caregivers } = useCaregivers(agency?.id);
  const { data: bookings } = useBookings();
  const { data: careRequests } = useCareRequests();

  const activeStaff = caregivers?.filter(c => c.status === "active").length || 0;
  const pendingRequests = careRequests?.filter(r => ["pending", "matched"].includes(r.status)).length || 0;
  const monthBookings = bookings?.length || 0;

  return (
    <div className="min-h-screen bg-background">
      <UserHeader />
      <div className="border-b border-border bg-card px-4 md:px-8 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-xl font-heading font-bold text-foreground">Agency Dashboard</h1>
            <p className="text-sm text-muted-foreground">Welcome back, {user?.name}</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm"><Bell className="h-4 w-4 mr-1" />Notifications</Button>
            <Button className="gradient-primary border-0 text-primary-foreground" size="sm"><UserPlus className="h-4 w-4 mr-1" />Add Caregiver</Button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto p-4 md:p-8 space-y-6">
        {loadingAgency ? (
          <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        ) : !agency ? (
          <Card className="shadow-card border-border/50">
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">No agency found for your account. Please contact support.</p>
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: "Active Staff", value: String(activeStaff), icon: Users, type: "gradient-primary" },
                { label: "Pending Requests", value: String(pendingRequests), icon: ClipboardCheck, type: "gradient-warning" },
                { label: "Bookings", value: String(monthBookings), icon: CalendarDays, type: "gradient-success" },
                { label: "Status", value: agency.status, icon: TrendingUp, type: "gradient-primary" },
              ].map((stat) => (
                <Card key={stat.label} className="shadow-card border-border/50">
                  <CardContent className="p-4 flex items-center gap-3">
                    <div className={`h-10 w-10 rounded-lg ${stat.type} flex items-center justify-center shrink-0`}>
                      <stat.icon className="h-5 w-5 text-primary-foreground" />
                    </div>
                    <div>
                      <p className="text-2xl font-heading font-bold text-foreground capitalize">{stat.value}</p>
                      <p className="text-xs text-muted-foreground">{stat.label}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Incoming Requests */}
            <Card className="shadow-card border-border/50">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base font-heading font-semibold flex items-center gap-2">
                    <ClipboardCheck className="h-5 w-5 text-primary" /> Incoming Care Requests
                  </CardTitle>
                  <Badge variant="secondary">{pendingRequests} pending</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {careRequests?.filter(r => ["pending", "matched"].includes(r.status)).slice(0, 5).map((req) => (
                  <div key={req.id} className="flex items-start justify-between p-4 rounded-lg bg-accent/30 border border-border/50">
                    <div className="space-y-1.5 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium text-foreground">{req.service_category}</span>
                        <Badge variant="outline" className="text-xs">{req.status}</Badge>
                      </div>
                      <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5" />{new Date(req.start_date).toLocaleDateString("en-IN")}</span>
                        <span>{req.care_duration}</span>
                      </div>
                    </div>
                  </div>
                )) || null}
                {(!careRequests || careRequests.filter(r => ["pending", "matched"].includes(r.status)).length === 0) && (
                  <p className="text-center py-8 text-muted-foreground text-sm">No pending care requests.</p>
                )}
              </CardContent>
            </Card>
          </>
        )}

        {/* Quick Links */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {[
            { icon: ClipboardCheck, title: "Fulfillment Queue", desc: "View & accept requests", action: () => navigate("/agency/queue") },
            { icon: Users, title: "Staff Roster", desc: "Manage your caregivers", action: () => navigate("/agency/staff") },
            { icon: CalendarDays, title: "Availability Calendar", desc: "Update caregiver schedules", action: () => navigate("/agency/calendar") },
            { icon: IndianRupee, title: "Earnings & Payouts", desc: "View financial summary", action: () => navigate("/agency/earnings") },
            { icon: Settings2, title: "Configuration", desc: "Service area & rates", action: () => navigate("/agency/config") },
            { icon: TicketCheck, title: "Support Ticket", desc: "Report an issue", action: () => navigate("/agency/support") },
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
