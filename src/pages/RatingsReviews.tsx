import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft, Star, Send, MessageSquare,
  User, Calendar, Clock, Loader2
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { toast } from "@/components/ui/sonner";
import UserHeader from "@/components/UserHeader";
import { useBookings, useRatings, useCreateRating } from "@/hooks/useSupabaseData";

const ratingLabels = ["", "Poor", "Fair", "Good", "Very Good", "Excellent"];

function StarRating({ value, onChange, size = "md" }: { value: number; onChange?: (v: number) => void; size?: "sm" | "md" }) {
  const sizeClass = size === "sm" ? "h-4 w-4" : "h-6 w-6";
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map(i => (
        <button key={i} onClick={() => onChange?.(i)} disabled={!onChange} className={cn("transition-colors", onChange && "cursor-pointer hover:scale-110")}>
          <Star className={cn(sizeClass, i <= value ? "text-warning fill-warning" : "text-border")} />
        </button>
      ))}
    </div>
  );
}

export default function RatingsReviews() {
  const navigate = useNavigate();
  const { data: bookings, isLoading: bookingsLoading } = useBookings();
  const { data: ratings, isLoading: ratingsLoading } = useRatings();
  const createRating = useCreateRating();

  const [reviewTarget, setReviewTarget] = useState<string | null>(null);
  const [overallRating, setOverallRating] = useState(0);
  const [comment, setComment] = useState("");

  const isLoading = bookingsLoading || ratingsLoading;

  // Only completed bookings
  const completedBookings = (bookings || []).filter(b => b.status === "completed");

  // Map ratings by booking_id
  const ratingMap = new Map<string, any>();
  (ratings || []).forEach(r => ratingMap.set(r.booking_id, r));

  const handleSubmitReview = (bookingId: string) => {
    if (overallRating === 0) {
      toast.error("Please provide an overall rating.");
      return;
    }
    const booking = completedBookings.find(b => b.id === bookingId);
    createRating.mutate({
      booking_id: bookingId,
      caregiver_id: booking?.caregiver_id || undefined,
      agency_id: booking?.agency_id || undefined,
      rating: overallRating,
      review_text: comment || undefined,
    }, {
      onSuccess: () => {
        setReviewTarget(null);
        setOverallRating(0);
        setComment("");
        toast.success("Review submitted successfully!");
      }
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const unreviewedCount = completedBookings.filter(b => !ratingMap.has(b.id)).length;

  return (
    <div className="min-h-screen bg-background">
      <UserHeader />
      <div className="max-w-3xl mx-auto p-4 md:p-8">
        <Button variant="ghost" size="sm" className="mb-4 text-muted-foreground" onClick={() => navigate("/family")}>
          <ArrowLeft className="h-4 w-4 mr-1" /> Back to Dashboard
        </Button>

        <div className="mb-6">
          <h1 className="text-2xl font-heading font-bold text-foreground">Ratings & Reviews</h1>
          <p className="text-sm text-muted-foreground">Rate your completed care sessions and view past reviews</p>
        </div>

        {unreviewedCount > 0 && (
          <Card className="shadow-card border-warning/30 bg-warning/5 mb-6">
            <CardContent className="p-4 flex items-center gap-3">
              <Star className="h-5 w-5 text-warning shrink-0" />
              <div>
                <p className="text-sm font-medium text-foreground">You have {unreviewedCount} unreviewed session(s)</p>
                <p className="text-xs text-muted-foreground">Your feedback helps us maintain care quality standards</p>
              </div>
            </CardContent>
          </Card>
        )}

        {completedBookings.length === 0 && (
          <p className="text-center text-muted-foreground py-12">No completed bookings to review yet.</p>
        )}

        <div className="space-y-5">
          {completedBookings.map(booking => {
            const existingRating = ratingMap.get(booking.id);
            const agencyName = (booking as any).agencies?.legal_business_name || "Agency";
            const caregiverName = (booking as any).caregivers?.full_name || "Caregiver";

            return (
              <Card key={booking.id} className="shadow-card border-border/50 overflow-hidden">
                <CardContent className="p-5 md:p-6 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-heading font-bold text-sm shrink-0">
                          {caregiverName.split(" ").map((n: string) => n[0]).join("").slice(0, 2)}
                        </div>
                        <div>
                          <h3 className="font-heading font-semibold text-foreground">{caregiverName}</h3>
                          <p className="text-xs text-muted-foreground">{agencyName}</p>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-3 text-xs text-muted-foreground mt-2">
                        <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />{new Date(booking.created_at).toLocaleDateString("en-IN")}</span>
                        {booking.total_cost && <span className="flex items-center gap-1">₹{Number(booking.total_cost).toLocaleString("en-IN")}</span>}
                      </div>
                    </div>
                    <Badge variant="outline" className="bg-muted text-muted-foreground border-border shrink-0">Completed</Badge>
                  </div>

                  <Separator />

                  {existingRating && (
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <StarRating value={existingRating.rating} size="sm" />
                        <span className="text-sm font-semibold text-foreground">{ratingLabels[existingRating.rating]}</span>
                        <span className="text-xs text-muted-foreground">· {new Date(existingRating.created_at).toLocaleDateString("en-IN")}</span>
                      </div>
                      {existingRating.review_text && (
                        <div className="bg-accent/20 rounded-lg p-3 border border-border/50">
                          <p className="text-sm text-foreground leading-relaxed">
                            <MessageSquare className="h-3.5 w-3.5 inline mr-1.5 text-muted-foreground" />
                            {existingRating.review_text}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {!existingRating && reviewTarget !== booking.id && (
                    <Button className="gradient-primary border-0 text-primary-foreground w-full" onClick={() => setReviewTarget(booking.id)}>
                      <Star className="h-4 w-4 mr-2" /> Rate this Care Session
                    </Button>
                  )}

                  {!existingRating && reviewTarget === booking.id && (
                    <div className="space-y-4 pt-2">
                      <div className="text-center space-y-2">
                        <p className="text-sm font-medium text-foreground">How was your overall experience?</p>
                        <StarRating value={overallRating} onChange={setOverallRating} />
                        {overallRating > 0 && <p className="text-sm text-primary font-medium">{ratingLabels[overallRating]}</p>}
                      </div>
                      <div>
                        <label className="text-sm font-medium text-foreground">Your comments (optional)</label>
                        <textarea
                          className="mt-1.5 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring min-h-[80px] resize-none"
                          placeholder="Share your experience…"
                          value={comment}
                          onChange={e => setComment(e.target.value)}
                          maxLength={500}
                        />
                        <p className="text-xs text-muted-foreground text-right mt-1">{comment.length}/500</p>
                      </div>
                      <div className="flex gap-3">
                        <Button variant="outline" className="flex-1" onClick={() => setReviewTarget(null)}>Cancel</Button>
                        <Button className="gradient-primary border-0 text-primary-foreground flex-1" onClick={() => handleSubmitReview(booking.id)} disabled={createRating.isPending}>
                          <Send className="h-4 w-4 mr-2" /> Submit Review
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
