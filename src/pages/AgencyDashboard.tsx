import { 
  Users, CalendarDays, ClipboardCheck, TrendingUp,
  UserPlus, Bell, MapPin, IndianRupee, Settings2, TicketCheck
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import UserHeader from "@/components/UserHeader";

const mockRequests = [
  { id: "CR012", patient: "Suresh Rane", category: "Post-Surgical Care", location: "Kothrud", urgency: "high", payout: "₹2,800/day", posted: "2 hours ago" },
  { id: "CR015", patient: "Meena Joshi", category: "Elderly Care", location: "Karve Nagar", urgency: "medium", payout: "₹2,200/day", posted: "5 hours ago" },
  { id: "CR018", patient: "Ashok Phadke", category: "Physiotherapy", location: "Deccan", urgency: "low", payout: "₹1,800/day", posted: "1 day ago" },
];

const urgencyConfig = {
  high: { label: "High", className: "bg-destructive/10 text-destructive border-destructive/20" },
  medium: { label: "Medium", className: "bg-warning/10 text-warning border-warning/20" },
  low: { label: "Low", className: "bg-success/10 text-success border-success/20" },
};

export default function AgencyDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      <UserHeader />
      {/* Sub header */}
      <div className="border-b border-border bg-card px-4 md:px-8 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-xl font-heading font-bold text-foreground">Agency Dashboard</h1>
            <p className="text-sm text-muted-foreground">Welcome back, {user?.name}</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              <Bell className="h-4 w-4 mr-1" />Notifications
            </Button>
            <Button className="gradient-primary border-0 text-primary-foreground" size="sm">
              <UserPlus className="h-4 w-4 mr-1" />Add Caregiver
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto p-4 md:p-8 space-y-6">
        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Active Staff", value: "12", icon: Users, type: "gradient-primary" },
            { label: "Pending Requests", value: "3", icon: ClipboardCheck, type: "gradient-warning" },
            { label: "This Month's Bookings", value: "28", icon: CalendarDays, type: "gradient-success" },
            { label: "Revenue MTD", value: "₹1.8L", icon: TrendingUp, type: "gradient-primary" },
          ].map((stat) => (
            <Card key={stat.label} className="shadow-card border-border/50">
              <CardContent className="p-4 flex items-center gap-3">
                <div className={`h-10 w-10 rounded-lg ${stat.type} flex items-center justify-center shrink-0`}>
                  <stat.icon className="h-5 w-5 text-primary-foreground" />
                </div>
                <div>
                  <p className="text-2xl font-heading font-bold text-foreground">{stat.value}</p>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Incoming Requests (Fulfillment Queue) */}
        <Card className="shadow-card border-border/50">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-heading font-semibold flex items-center gap-2">
                <ClipboardCheck className="h-5 w-5 text-primary" />
                Incoming Care Requests
              </CardTitle>
              <Badge variant="secondary">{mockRequests.length} new</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {mockRequests.map((req) => {
              const uc = urgencyConfig[req.urgency as keyof typeof urgencyConfig];
              return (
                <div key={req.id} className="flex items-start justify-between p-4 rounded-lg bg-accent/30 border border-border/50">
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium text-foreground">{req.category}</span>
                      <Badge variant="outline" className={uc.className}>{uc.label} Urgency</Badge>
                    </div>
                    <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{req.location}</span>
                      <span className="flex items-center gap-1"><IndianRupee className="h-3.5 w-3.5" />{req.payout}</span>
                      <span>{req.posted}</span>
                    </div>
                  </div>
                  <div className="flex gap-2 shrink-0 ml-4">
                    <Button variant="outline" size="sm">Decline</Button>
                    <Button size="sm" className="gradient-success border-0 text-success-foreground">Accept</Button>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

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
