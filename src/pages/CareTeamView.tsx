import { useNavigate } from "react-router-dom";
import {
  ArrowLeft, Star, Shield, Phone, MapPin,
  Clock, Award, CheckCircle2, Calendar, User, Loader2
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import UserHeader from "@/components/UserHeader";
import { useBookings } from "@/hooks/useSupabaseData";

const bookingStatusConfig: Record<string, { label: string; className: string }> = {
  confirmed: { label: "Upcoming", className: "bg-info/10 text-info border-info/20" },
  in_progress: { label: "Active Now", className: "bg-success/10 text-success border-success/20" },
  completed: { label: "Completed", className: "bg-muted text-muted-foreground border-border" },
  pending: { label: "Pending", className: "bg-warning/10 text-warning border-warning/20" },
  cancelled: { label: "Cancelled", className: "bg-destructive/10 text-destructive border-destructive/20" },
};

export default function CareTeamView() {
  const navigate = useNavigate();
  const { data: bookings, isLoading } = useBookings();

  // Only show bookings that have a caregiver assigned
  const assignedBookings = bookings?.filter(b => b.caregiver_id) || [];

  return (
    <div className="min-h-screen bg-background">
      <UserHeader />
      <div className="max-w-4xl mx-auto p-4 md:p-8">
        <Button variant="ghost" size="sm" className="mb-4 text-muted-foreground" onClick={() => navigate("/family")}>
          <ArrowLeft className="h-4 w-4 mr-1" /> Back to Dashboard
        </Button>

        <div className="mb-6">
          <h1 className="text-2xl font-heading font-bold text-foreground">Your Care Team</h1>
          <p className="text-sm text-muted-foreground">View profiles of your assigned caregivers</p>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : assignedBookings.length === 0 ? (
          <Card className="shadow-card border-border/50">
            <CardContent className="p-8 text-center">
              <User className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">No caregivers assigned yet.</p>
              <p className="text-sm text-muted-foreground mt-1">Once a caregiver is matched to your booking, they will appear here.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {assignedBookings.map((booking) => {
              const caregiver = (booking as any).caregivers;
              const agency = (booking as any).agencies;
              const bs = bookingStatusConfig[booking.status] || bookingStatusConfig.pending;
              const caregiverName = caregiver?.full_name || "Assigned Caregiver";
              const initials = caregiverName.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase();

              return (
                <Card key={booking.id} className="shadow-card border-border/50 overflow-hidden">
                  <CardContent className="p-0">
                    <div className="p-5 md:p-6">
                      <div className="flex items-start gap-4">
                        <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-heading font-bold text-xl shrink-0">
                          {initials}
                        </div>
                        <div className="flex-1 min-w-0 space-y-1.5">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-heading font-bold text-lg text-foreground">{caregiverName}</h3>
                            <Badge variant="outline" className={bs.className}>{bs.label}</Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {caregiver?.designation || "Caregiver"}
                            {caregiver?.years_of_experience ? ` · ${caregiver.years_of_experience} years exp.` : ""}
                          </p>
                          <span className="flex items-center gap-1 text-xs text-success">
                            <Shield className="h-3.5 w-3.5" />
                            {caregiver?.background_check_status === "cleared" ? "Background Verified" : "Verification Pending"}
                          </span>
                        </div>
                      </div>
                    </div>

                    <Separator />

                    <div className="p-5 md:p-6 grid grid-cols-1 md:grid-cols-3 gap-5">
                      <div className="space-y-2">
                        <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Assignment</h4>
                        <div className="space-y-1.5 text-sm">
                          {booking.shift_start && (
                            <p className="flex items-center gap-1.5 text-foreground">
                              <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                              {new Date(booking.shift_start).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                              {booking.shift_end ? ` – ${new Date(booking.shift_end).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}` : " – Ongoing"}
                            </p>
                          )}
                          {booking.notes && (
                            <p className="flex items-center gap-1.5 text-foreground">
                              <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                              {booking.notes}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Languages</h4>
                        <div className="space-y-1.5">
                          {Array.isArray(caregiver?.languages) && caregiver.languages.length > 0 ? (
                            <p className="text-sm text-foreground">{(caregiver.languages as string[]).join(", ")}</p>
                          ) : (
                            <p className="text-sm text-muted-foreground">Not specified</p>
                          )}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Agency</h4>
                        <div className="space-y-1.5 text-sm">
                          <p className="text-foreground">{agency?.legal_business_name || "—"}</p>
                          {booking.status === "completed" && (
                            <Button
                              variant="outline"
                              size="sm"
                              className="mt-2 text-xs"
                              onClick={() => navigate("/family/ratings")}
                            >
                              <Star className="h-3.5 w-3.5 mr-1" /> Rate this Caregiver
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}