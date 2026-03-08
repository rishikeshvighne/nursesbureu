import { 
  ClipboardList, Calendar, FileText, Phone, MapPin, 
  Clock, CheckCircle2, AlertCircle, Plus, Users, Star, IndianRupee
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import UserHeader from "@/components/UserHeader";

const mockBookings = [
  { id: "BK045", caregiver: "Priya Nair", agency: "Sahyadri Nursing", status: "active", shift: "Morning (7AM–2PM)", date: "8 Mar 2026", location: "Kothrud, Pune" },
  { id: "BK042", caregiver: "Ravi Kumar", agency: "CareFirst Services", status: "confirmed", shift: "Night (10PM–7AM)", date: "9 Mar 2026", location: "Karve Nagar, Pune" },
  { id: "BK038", caregiver: "Anita Devi", agency: "MedConnect", status: "completed", shift: "Full Day", date: "5 Mar 2026", location: "Koregaon Park, Pune" },
];

const statusConfig = {
  active: { label: "Active", className: "bg-success/10 text-success border-success/20" },
  confirmed: { label: "Confirmed", className: "bg-info/10 text-info border-info/20" },
  completed: { label: "Completed", className: "bg-muted text-muted-foreground border-border" },
};

export default function FamilyDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      <UserHeader />
      {/* Sub header */}
      <div className="border-b border-border bg-card px-4 md:px-8 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-xl font-heading font-bold text-foreground">Welcome, {user?.name?.split(" ")[0]}</h1>
            <p className="text-sm text-muted-foreground">Manage your care requests and bookings</p>
          </div>
          <Button className="gradient-primary border-0 text-primary-foreground" onClick={() => navigate("/family/new-request")}>
            <Plus className="h-4 w-4 mr-2" />New Care Request
          </Button>
        </div>
      </div>

      <div className="max-w-5xl mx-auto p-4 md:p-8 space-y-6">
        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Active Bookings", value: "1", icon: CheckCircle2, type: "gradient-success" },
            { label: "Pending Requests", value: "2", icon: Clock, type: "gradient-warning" },
            { label: "Upcoming Shifts", value: "3", icon: Calendar, type: "gradient-primary" },
            { label: "Open Tickets", value: "0", icon: AlertCircle, type: "bg-muted" },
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

        {/* Active Bookings */}
        <Card className="shadow-card border-border/50">
          <CardHeader>
            <CardTitle className="text-base font-heading font-semibold flex items-center gap-2">
              <ClipboardList className="h-5 w-5 text-primary" />
              Your Bookings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {mockBookings.map((booking) => {
              const sc = statusConfig[booking.status as keyof typeof statusConfig];
              return (
                <div key={booking.id} className="flex items-start justify-between p-4 rounded-lg bg-accent/30 border border-border/50">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-foreground">{booking.caregiver}</span>
                      <Badge variant="outline" className={sc.className}>{sc.label}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{booking.agency}</p>
                    <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />{booking.date}</span>
                      <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{booking.shift}</span>
                      <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{booking.location}</span>
                    </div>
                  </div>
                  <span className="text-xs font-mono text-muted-foreground">{booking.id}</span>
                </div>
              );
            })}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {[
            { icon: ClipboardList, title: "My Requests", desc: "Track care request progress", action: () => navigate("/family/my-requests") },
            { icon: Users, title: "Care Team", desc: "View assigned caregivers", action: () => navigate("/family/care-team") },
            { icon: IndianRupee, title: "Billing & Payments", desc: "Invoices and receipts", action: () => navigate("/family/billing") },
            { icon: Star, title: "Ratings & Reviews", desc: "Rate completed care", action: () => navigate("/family/ratings") },
            { icon: Phone, title: "Emergency Contact", desc: "Reach our 24/7 helpline", action: () => {} },
            { icon: FileText, title: "Support Ticket", desc: "Report an issue", action: () => navigate("/family/support") },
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
