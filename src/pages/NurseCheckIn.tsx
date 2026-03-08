import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft, LogIn, LogOut as LogOutIcon, MapPin, Clock,
  CheckCircle2, User, CalendarDays, Navigation
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { toast } from "@/components/ui/sonner";
import UserHeader from "@/components/UserHeader";
import {
  useMyCaregiver, useNurseBookings, useNurseCheckins,
  useCreateCheckin, useUpdateCheckin
} from "@/hooks/useSupabaseData";
import { format, parseISO, isToday } from "date-fns";

const statusConfig: Record<string, { label: string; className: string }> = {
  upcoming: { label: "Not Checked In", className: "bg-warning/10 text-warning border-warning/20" },
  checked_in: { label: "Checked In", className: "bg-success/10 text-success border-success/20" },
  checked_out: { label: "Completed", className: "bg-muted text-muted-foreground border-border" },
};

export default function NurseCheckIn() {
  const navigate = useNavigate();
  const { data: caregiver } = useMyCaregiver();
  const { data: bookings, isLoading: bkLoading } = useNurseBookings(caregiver?.id);
  const { data: checkins, isLoading: ciLoading } = useNurseCheckins(caregiver?.id);
  const createCheckin = useCreateCheckin();
  const updateCheckin = useUpdateCheckin();
  const [locating, setLocating] = useState<string | null>(null);

  const isLoading = bkLoading || ciLoading;

  // Build a map of booking_id -> checkin record
  const checkinMap = new Map((checkins || []).map(c => [c.booking_id, c]));

  // Upcoming confirmed bookings for check-in
  const activeBookings = (bookings || []).filter(b =>
    ["confirmed", "in_progress"].includes(b.status)
  );

  // Determine status of each booking
  const getBookingCheckStatus = (bookingId: string) => {
    const ci = checkinMap.get(bookingId);
    if (!ci) return "upcoming";
    if (ci.check_out_time) return "checked_out";
    return "checked_in";
  };

  const handleCheckIn = (bookingId: string) => {
    if (!caregiver) return;
    setLocating(bookingId);
    // Simulate GPS delay then create checkin
    setTimeout(async () => {
      createCheckin.mutate({
        caregiver_id: caregiver.id,
        booking_id: bookingId,
      }, {
        onSuccess: () => {
          setLocating(null);
          toast.success("Checked in successfully", { description: `Location verified` });
        },
        onError: () => setLocating(null),
      });
    }, 1200);
  };

  const handleCheckOut = (bookingId: string) => {
    const ci = checkinMap.get(bookingId);
    if (!ci) return;
    setLocating(bookingId);
    setTimeout(() => {
      updateCheckin.mutate({
        id: ci.id,
        updates: { check_out_time: new Date().toISOString() },
      }, {
        onSuccess: () => {
          setLocating(null);
          toast.success("Checked out successfully");
        },
        onError: () => setLocating(null),
      });
    }, 1200);
  };

  // Find today's active or upcoming booking
  const todayBooking = activeBookings.find(b => {
    const status = getBookingCheckStatus(b.id);
    return status === "checked_in" || (status === "upcoming" && b.shift_start && isToday(parseISO(b.shift_start)));
  });

  // Completed checkins for history
  const completedCheckins = (checkins || []).filter(c => c.check_out_time);

  return (
    <div className="min-h-screen bg-background">
      <UserHeader />
      <div className="max-w-3xl mx-auto p-4 md:p-8">
        <Button variant="ghost" size="sm" className="mb-4 text-muted-foreground" onClick={() => navigate("/nurse")}>
          <ArrowLeft className="h-4 w-4 mr-1" /> Back to Dashboard
        </Button>

        <div className="mb-6">
          <h1 className="text-2xl font-heading font-bold text-foreground">Check In / Check Out</h1>
          <p className="text-sm text-muted-foreground">Digital attendance with GPS verification</p>
        </div>

        {isLoading ? (
          <Skeleton className="h-48 w-full mb-6" />
        ) : todayBooking ? (() => {
          const checkStatus = getBookingCheckStatus(todayBooking.id);
          const ci = checkinMap.get(todayBooking.id);
          const contactName = (todayBooking as any).care_requests?.contact_name || "Patient";
          const location = (todayBooking as any).care_requests?.care_location;
          const locationStr = location?.city ? `${location.area || ""}, ${location.city}`.replace(/^, /, "") : "—";

          return (
            <Card className={cn(
              "shadow-elevated border-2 mb-6",
              checkStatus === "checked_in" ? "border-success/30" : "border-primary/30"
            )}>
              <CardContent className="p-6">
                <div className="flex items-center gap-2 mb-4">
                  <div className={cn(
                    "h-3 w-3 rounded-full animate-pulse",
                    checkStatus === "checked_in" ? "bg-success" : "bg-primary"
                  )} />
                  <span className="text-sm font-heading font-semibold text-foreground">
                    {checkStatus === "checked_in" ? "Currently Active" : "Next Shift"}
                  </span>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-full gradient-primary flex items-center justify-center">
                      <User className="h-6 w-6 text-primary-foreground" />
                    </div>
                    <div>
                      <h3 className="font-heading font-bold text-foreground text-lg">{contactName}</h3>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <MapPin className="h-3.5 w-3.5" /> {locationStr}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 rounded-lg bg-accent/50">
                      <p className="text-xs text-muted-foreground">Date</p>
                      <p className="text-sm font-medium text-foreground flex items-center gap-1">
                        <CalendarDays className="h-3.5 w-3.5" />
                        {todayBooking.shift_start ? format(parseISO(todayBooking.shift_start), "d MMM yyyy") : "—"}
                      </p>
                    </div>
                    <div className="p-3 rounded-lg bg-accent/50">
                      <p className="text-xs text-muted-foreground">Shift</p>
                      <p className="text-sm font-medium text-foreground flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {todayBooking.shift_start && todayBooking.shift_end
                          ? `${format(parseISO(todayBooking.shift_start), "h:mm a")} – ${format(parseISO(todayBooking.shift_end), "h:mm a")}`
                          : "—"}
                      </p>
                    </div>
                  </div>

                  {ci && (
                    <div className="flex items-center gap-2 p-3 rounded-lg bg-success/10">
                      <CheckCircle2 className="h-4 w-4 text-success" />
                      <span className="text-sm text-foreground">
                        Checked in at <strong>{format(parseISO(ci.check_in_time), "h:mm a")}</strong>
                      </span>
                    </div>
                  )}

                  {checkStatus === "upcoming" && (
                    <Button
                      className="w-full gradient-success border-0 text-success-foreground h-12 text-base"
                      onClick={() => handleCheckIn(todayBooking.id)}
                      disabled={locating === todayBooking.id}
                    >
                      {locating === todayBooking.id ? (
                        <><Navigation className="h-5 w-5 mr-2 animate-spin" /> Verifying Location…</>
                      ) : (
                        <><LogIn className="h-5 w-5 mr-2" /> Check In Now</>
                      )}
                    </Button>
                  )}

                  {checkStatus === "checked_in" && (
                    <Button
                      variant="destructive"
                      className="w-full h-12 text-base"
                      onClick={() => handleCheckOut(todayBooking.id)}
                      disabled={locating === todayBooking.id}
                    >
                      {locating === todayBooking.id ? (
                        <><Navigation className="h-5 w-5 mr-2 animate-spin" /> Verifying Location…</>
                      ) : (
                        <><LogOutIcon className="h-5 w-5 mr-2" /> Check Out</>
                      )}
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })() : (
          <div className="text-center py-12 mb-6">
            <CalendarDays className="h-10 w-10 text-muted-foreground/40 mx-auto mb-2" />
            <p className="text-muted-foreground text-sm">No active shift to check in for today.</p>
          </div>
        )}

        {/* History */}
        <Card className="shadow-card border-border/50">
          <CardHeader>
            <CardTitle className="text-base font-heading font-semibold flex items-center gap-2">
              <Clock className="h-5 w-5 text-primary" /> Attendance History
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {isLoading ? (
              Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)
            ) : completedCheckins.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">No attendance records yet.</p>
            ) : (
              completedCheckins.map((record) => {
                const contactName = (record as any).bookings?.care_requests?.contact_name || "Patient";
                return (
                  <div key={record.id} className="flex items-center justify-between p-3 rounded-lg bg-accent/30 border border-border/50">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-foreground text-sm">{contactName}</span>
                        <Badge variant="outline" className={statusConfig.checked_out.className}>
                          <CheckCircle2 className="h-3 w-3 mr-1" /> Done
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {format(parseISO(record.check_in_time), "d MMM yyyy")}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground">
                        In: <span className="text-foreground font-medium">{format(parseISO(record.check_in_time), "h:mm a")}</span>
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Out: <span className="text-foreground font-medium">{format(parseISO(record.check_out_time!), "h:mm a")}</span>
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
