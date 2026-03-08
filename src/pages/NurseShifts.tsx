import { useNavigate } from "react-router-dom";
import {
  ArrowLeft, Clock, CheckCircle2, XCircle, MapPin,
  CalendarDays, IndianRupee, AlertCircle
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { toast } from "@/components/ui/sonner";
import UserHeader from "@/components/UserHeader";
import { useMyCaregiver, useNurseBookings } from "@/hooks/useSupabaseData";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { format, parseISO } from "date-fns";

const statusConfig: Record<string, { label: string; className: string; icon: typeof Clock }> = {
  pending: { label: "New Offer", className: "bg-warning/10 text-warning border-warning/20", icon: AlertCircle },
  confirmed: { label: "Accepted", className: "bg-success/10 text-success border-success/20", icon: CheckCircle2 },
  cancelled: { label: "Declined", className: "bg-destructive/10 text-destructive border-destructive/20", icon: XCircle },
  completed: { label: "Completed", className: "bg-muted text-muted-foreground border-border", icon: CheckCircle2 },
  in_progress: { label: "In Progress", className: "bg-primary/10 text-primary border-primary/20", icon: Clock },
};

type FilterTab = "all" | "offers" | "upcoming" | "completed";

export default function NurseShifts() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: caregiver } = useMyCaregiver();
  const { data: bookings, isLoading } = useNurseBookings(caregiver?.id);
  const [filter, setFilter] = useState<FilterTab>("all");

  const handleAction = async (id: string, newStatus: "confirmed" | "cancelled") => {
    const { error } = await supabase.from("bookings").update({ status: newStatus }).eq("id", id);
    if (error) {
      toast.error(error.message);
      return;
    }
    queryClient.invalidateQueries({ queryKey: ["nurse_bookings"] });
    toast.success(newStatus === "confirmed" ? "Shift accepted!" : "Shift declined");
  };

  const allBookings = bookings || [];
  const filtered = allBookings.filter((b) => {
    if (filter === "all") return true;
    if (filter === "offers") return b.status === "pending";
    if (filter === "upcoming") return b.status === "confirmed" || b.status === "in_progress";
    if (filter === "completed") return b.status === "completed";
    return true;
  });

  const offerCount = allBookings.filter((b) => b.status === "pending").length;

  return (
    <div className="min-h-screen bg-background">
      <UserHeader />
      <div className="max-w-4xl mx-auto p-4 md:p-8">
        <Button variant="ghost" size="sm" className="mb-4 text-muted-foreground" onClick={() => navigate("/nurse")}>
          <ArrowLeft className="h-4 w-4 mr-1" /> Back to Dashboard
        </Button>

        <div className="mb-6">
          <h1 className="text-2xl font-heading font-bold text-foreground">My Shifts</h1>
          <p className="text-sm text-muted-foreground">View shift offers and manage your schedule</p>
        </div>

        {/* Filter tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          {([
            { key: "all" as FilterTab, label: "All", count: allBookings.length },
            { key: "offers" as FilterTab, label: "Offers", count: offerCount },
            { key: "upcoming" as FilterTab, label: "Upcoming", count: allBookings.filter((b) => b.status === "confirmed" || b.status === "in_progress").length },
            { key: "completed" as FilterTab, label: "Completed", count: allBookings.filter((b) => b.status === "completed").length },
          ]).map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFilter(tab.key)}
              className={cn(
                "px-3 py-1.5 rounded-full text-xs font-medium border transition-colors",
                filter === tab.key
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-card text-muted-foreground border-border hover:border-primary/40"
              )}
            >
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>

        {/* Shift cards */}
        <div className="space-y-4">
          {isLoading ? (
            Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-28 w-full" />)
          ) : filtered.length === 0 ? (
            <div className="text-center py-16">
              <CalendarDays className="h-12 w-12 text-muted-foreground/40 mx-auto mb-3" />
              <p className="text-muted-foreground">No shifts found for this filter.</p>
            </div>
          ) : (
            filtered.map((booking) => {
              const sc = statusConfig[booking.status] || statusConfig.pending;
              const StatusIcon = sc.icon;
              const contactName = (booking as any).care_requests?.contact_name || "Patient";
              const location = (booking as any).care_requests?.care_location;
              const locationStr = location?.city ? `${location.area || ""}, ${location.city}`.replace(/^, /, "") : "—";
              const agencyName = (booking as any).agencies?.legal_business_name || "—";

              return (
                <Card key={booking.id} className={cn(
                  "shadow-card border-border/50",
                  booking.status === "pending" && "ring-1 ring-warning/30"
                )}>
                  <CardContent className="p-5">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                      <div className="space-y-2 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-heading font-semibold text-foreground">{contactName}</span>
                          <Badge variant="outline" className={sc.className}>
                            <StatusIcon className="h-3 w-3 mr-1" />{sc.label}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {(booking as any).care_requests?.service_category || "General Care"}
                        </p>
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
                          {booking.cost_per_shift && (
                            <span className="flex items-center gap-1"><IndianRupee className="h-3 w-3" />₹{Number(booking.cost_per_shift).toLocaleString()}</span>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">Agency: {agencyName}</p>
                      </div>

                      {booking.status === "pending" && (
                        <div className="flex gap-2 shrink-0">
                          <Button variant="outline" size="sm" onClick={() => handleAction(booking.id, "cancelled")}>
                            <XCircle className="h-4 w-4 mr-1" /> Decline
                          </Button>
                          <Button size="sm" className="gradient-success border-0 text-success-foreground" onClick={() => handleAction(booking.id, "confirmed")}>
                            <CheckCircle2 className="h-4 w-4 mr-1" /> Accept
                          </Button>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
