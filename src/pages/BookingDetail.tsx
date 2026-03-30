import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Star, Clock, IndianRupee, User, Building2, Calendar, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import UserHeader from "@/components/UserHeader";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { useCreateRating } from "@/hooks/useSupabaseData";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";

const statusColors: Record<string, string> = {
  pending: "bg-warning/10 text-warning border-warning/20",
  confirmed: "bg-info/10 text-info border-info/20",
  in_progress: "bg-success/10 text-success border-success/20",
  completed: "bg-muted text-muted-foreground border-border",
  cancelled: "bg-destructive/10 text-destructive border-destructive/20",
};

export default function BookingDetail() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { user } = useAuth();
  const createRating = useCreateRating();

  const { data: booking, isLoading } = useQuery({
    queryKey: ["booking_detail", id],
    queryFn: async () => {
      if (!id) return null;
      const { data, error } = await supabase
        .from("bookings")
        .select("*, agencies(legal_business_name, phone), caregivers(full_name, designation, languages), care_requests(service_category, contact_name, care_location)")
        .eq("id", id)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });

  const [reviewRating, setReviewRating] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  const handleSubmitReview = async () => {
    if (reviewRating === 0) {
      toast({ title: "Please select a rating", variant: "destructive" });
      return;
    }
    if (!booking) return;
    await createRating.mutateAsync({
      booking_id: booking.id,
      caregiver_id: booking.caregiver_id || undefined,
      agency_id: booking.agency_id,
      rating: reviewRating,
      review_text: reviewText || undefined,
    });
    setReviewSubmitted(true);
  };

  const fmt = (n: number) => `₹${n.toLocaleString("en-IN")}`;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <UserHeader />
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="min-h-screen bg-background">
        <UserHeader />
        <div className="max-w-4xl mx-auto p-4 md:p-8 text-center">
          <p className="text-muted-foreground">Booking not found.</p>
          <Button variant="outline" className="mt-4" onClick={() => navigate("/family")}>Back to Dashboard</Button>
        </div>
      </div>
    );
  }

  const caregiverName = (booking as any).caregivers?.full_name || "Unassigned";
  const caregiverDesignation = (booking as any).caregivers?.designation || "";
  const agencyName = (booking as any).agencies?.legal_business_name || "—";
  const agencyPhone = (booking as any).agencies?.phone || "";
  const careRequest = (booking as any).care_requests;
  const sc = statusColors[booking.status] || statusColors.pending;

  return (
    <div className="min-h-screen bg-background">
      <UserHeader />
      <div className="max-w-4xl mx-auto p-4 md:p-8">
        <Button variant="ghost" size="sm" className="mb-4 text-muted-foreground" onClick={() => navigate("/family")}>
          <ArrowLeft className="h-4 w-4 mr-1" /> Back to Dashboard
        </Button>

        <div className="flex items-center gap-3 mb-6">
          <h1 className="text-2xl font-heading font-bold text-foreground">Booking Details</h1>
          <Badge variant="outline" className={sc}>{booking.status.replace("_", " ").replace(/\b\w/g, c => c.toUpperCase())}</Badge>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Care Team */}
            <Card className="shadow-card border-border/50">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-heading">Care Team</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="h-10 w-10 rounded-full gradient-primary flex items-center justify-center shrink-0">
                    <User className="h-5 w-5 text-primary-foreground" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{caregiverName}</p>
                    <p className="text-xs text-muted-foreground">{caregiverDesignation}</p>
                  </div>
                </div>
                <Separator />
                <div className="flex items-start gap-3">
                  <div className="h-10 w-10 rounded-full bg-accent flex items-center justify-center shrink-0">
                    <Building2 className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{agencyName}</p>
                    {agencyPhone && <p className="text-xs text-muted-foreground">{agencyPhone}</p>}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Schedule Info */}
            <Card className="shadow-card border-border/50">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-heading flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-primary" /> Schedule
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  {booking.shift_start && (
                    <div className="flex justify-between p-3 rounded-lg bg-accent/30 border border-border/50">
                      <span className="text-muted-foreground">Start</span>
                      <span className="font-medium text-foreground">{new Date(booking.shift_start).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</span>
                    </div>
                  )}
                  {booking.shift_end && (
                    <div className="flex justify-between p-3 rounded-lg bg-accent/30 border border-border/50">
                      <span className="text-muted-foreground">End</span>
                      <span className="font-medium text-foreground">{new Date(booking.shift_end).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</span>
                    </div>
                  )}
                  {careRequest?.service_category && (
                    <div className="flex justify-between p-3 rounded-lg bg-accent/30 border border-border/50">
                      <span className="text-muted-foreground">Service</span>
                      <span className="font-medium text-foreground">{careRequest.service_category}</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Review Section */}
            {booking.status === "completed" && (
              <Card className="shadow-card border-border/50">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base font-heading flex items-center gap-2">
                    <Star className="h-4 w-4 text-warning" /> Post-Service Review
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {reviewSubmitted ? (
                    <div className="text-center py-4">
                      <div className="flex justify-center gap-1 mb-2">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star key={s} className={cn("h-6 w-6", s <= reviewRating ? "text-warning fill-warning" : "text-muted")} />
                        ))}
                      </div>
                      <p className="text-sm text-success font-medium">Review submitted. Thank you!</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div>
                        <p className="text-sm text-muted-foreground mb-2">Rate your experience</p>
                        <div className="flex gap-1">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <button key={s} onClick={() => setReviewRating(s)} className="p-1">
                              <Star className={cn("h-7 w-7 transition-colors", s <= reviewRating ? "text-warning fill-warning" : "text-muted-foreground hover:text-warning")} />
                            </button>
                          ))}
                        </div>
                      </div>
                      <Textarea placeholder="Share your experience (optional)…" value={reviewText} onChange={(e) => setReviewText(e.target.value)} className="resize-none" maxLength={500} />
                      <Button onClick={handleSubmitReview} disabled={createRating.isPending} className="gradient-primary border-0 text-primary-foreground">
                        {createRating.isPending ? "Submitting..." : "Submit Review"}
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right Column — Financials */}
          <div className="space-y-6">
            <Card className="shadow-card border-border/50">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-heading flex items-center gap-2">
                  <IndianRupee className="h-4 w-4 text-primary" /> Financial Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="text-sm space-y-2">
                  {careRequest?.service_category && (
                    <div className="flex justify-between"><span className="text-muted-foreground">Service</span><span className="font-medium">{careRequest.service_category}</span></div>
                  )}
                  {booking.cost_per_shift != null && Number(booking.cost_per_shift) > 0 && (
                    <div className="flex justify-between"><span className="text-muted-foreground">Cost per Shift</span><span className="font-medium">{fmt(Number(booking.cost_per_shift))}</span></div>
                  )}
                </div>

                <Separator />

                <div className="flex justify-between text-sm font-bold">
                  <span>Total Cost</span>
                  <span className="text-foreground">{fmt(Number(booking.total_cost) || 0)}</span>
                </div>
                {booking.notes && (
                  <p className="text-xs text-muted-foreground mt-2">{booking.notes}</p>
                )}
              </CardContent>
            </Card>

            <Card className="shadow-card border-border/50">
              <CardContent className="p-4">
                <p className="text-xs text-muted-foreground">
                  <Clock className="h-3 w-3 inline mr-1" />
                  Booking created {new Date(booking.created_at).toLocaleDateString("en-IN")}
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}