import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft, Star, Send, CheckCircle2, MessageSquare,
  User, Calendar, Stethoscope, Clock
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { toast } from "@/components/ui/sonner";
import UserHeader from "@/components/UserHeader";

interface CompletedBooking {
  id: string;
  caregiver: string;
  caregiverId: string;
  agency: string;
  serviceType: string;
  patient: string;
  period: string;
  totalShifts: number;
  location: string;
  hasReview: boolean;
  review?: {
    rating: number;
    comment: string;
    submittedAt: string;
    categories: { label: string; rating: number }[];
  };
}

const mockCompleted: CompletedBooking[] = [
  {
    id: "BK038", caregiver: "Anita Devi", caregiverId: "CG003", agency: "MedConnect",
    serviceType: "Chronic Illness Management", patient: "Ramesh Rane",
    period: "1 Feb – 28 Feb 2026", totalShifts: 28, location: "Kothrud, Pune",
    hasReview: true,
    review: {
      rating: 5, comment: "Anita was absolutely wonderful. She took excellent care of my father and was always punctual. Her knowledge of diabetes management was outstanding. Highly recommend!",
      submittedAt: "2 Mar 2026",
      categories: [
        { label: "Professionalism", rating: 5 },
        { label: "Skill & Knowledge", rating: 5 },
        { label: "Punctuality", rating: 5 },
        { label: "Communication", rating: 4 },
      ],
    },
  },
  {
    id: "BK033", caregiver: "Suman Patil", caregiverId: "CG004", agency: "LifeLine Staffing",
    serviceType: "Physiotherapy", patient: "Ramesh Rane",
    period: "20 Jan – 26 Jan 2026", totalShifts: 7, location: "Kothrud, Pune",
    hasReview: true,
    review: {
      rating: 4, comment: "Good physiotherapy sessions. Suman was patient and caring. Would have appreciated more detailed daily reports.",
      submittedAt: "28 Jan 2026",
      categories: [
        { label: "Professionalism", rating: 4 },
        { label: "Skill & Knowledge", rating: 4 },
        { label: "Punctuality", rating: 5 },
        { label: "Communication", rating: 3 },
      ],
    },
  },
  {
    id: "BK029", caregiver: "Deepa Sharma", caregiverId: "CG005", agency: "CareFirst Nursing",
    serviceType: "Mother & Baby Care", patient: "Neha Rane",
    period: "1 Dec – 30 Dec 2025", totalShifts: 30, location: "Karve Nagar, Pune",
    hasReview: false,
  },
];

const ratingLabels = ["", "Poor", "Fair", "Good", "Very Good", "Excellent"];

function StarRating({ value, onChange, size = "md" }: { value: number; onChange?: (v: number) => void; size?: "sm" | "md" }) {
  const sizeClass = size === "sm" ? "h-4 w-4" : "h-6 w-6";
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map(i => (
        <button
          key={i}
          onClick={() => onChange?.(i)}
          disabled={!onChange}
          className={cn("transition-colors", onChange && "cursor-pointer hover:scale-110")}
        >
          <Star className={cn(sizeClass, i <= value ? "text-warning fill-warning" : "text-border")} />
        </button>
      ))}
    </div>
  );
}

export default function RatingsReviews() {
  const navigate = useNavigate();

  // Review form state for unreviewed booking
  const [reviewTarget, setReviewTarget] = useState<string | null>(null);
  const [overallRating, setOverallRating] = useState(0);
  const [categoryRatings, setCategoryRatings] = useState({
    professionalism: 0, skill: 0, punctuality: 0, communication: 0,
  });
  const [comment, setComment] = useState("");

  const handleSubmitReview = (bookingId: string) => {
    if (overallRating === 0) {
      toast.error("Please provide an overall rating.");
      return;
    }
    toast.success("Review submitted successfully!", {
      description: "Thank you for your feedback. It helps us improve care quality.",
    });
    setReviewTarget(null);
    setOverallRating(0);
    setCategoryRatings({ professionalism: 0, skill: 0, punctuality: 0, communication: 0 });
    setComment("");
  };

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

        {/* Pending Reviews Alert */}
        {mockCompleted.some(b => !b.hasReview) && (
          <Card className="shadow-card border-warning/30 bg-warning/5 mb-6">
            <CardContent className="p-4 flex items-center gap-3">
              <Star className="h-5 w-5 text-warning shrink-0" />
              <div>
                <p className="text-sm font-medium text-foreground">You have {mockCompleted.filter(b => !b.hasReview).length} unreviewed session(s)</p>
                <p className="text-xs text-muted-foreground">Your feedback helps us maintain care quality standards</p>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="space-y-5">
          {mockCompleted.map(booking => (
            <Card key={booking.id} className="shadow-card border-border/50 overflow-hidden">
              <CardContent className="p-5 md:p-6 space-y-4">
                {/* Booking summary */}
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-heading font-bold text-sm shrink-0">
                        {booking.caregiver.split(" ").map(n => n[0]).join("")}
                      </div>
                      <div>
                        <h3 className="font-heading font-semibold text-foreground">{booking.caregiver}</h3>
                        <p className="text-xs text-muted-foreground">{booking.agency} · {booking.serviceType}</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-3 text-xs text-muted-foreground mt-2">
                      <span className="flex items-center gap-1"><User className="h-3 w-3" />{booking.patient}</span>
                      <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />{booking.period}</span>
                      <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{booking.totalShifts} shifts</span>
                    </div>
                  </div>
                  <Badge variant="outline" className="bg-muted text-muted-foreground border-border shrink-0">
                    Completed
                  </Badge>
                </div>

                <Separator />

                {/* Existing review */}
                {booking.hasReview && booking.review && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <StarRating value={booking.review.rating} size="sm" />
                      <span className="text-sm font-semibold text-foreground">{ratingLabels[booking.review.rating]}</span>
                      <span className="text-xs text-muted-foreground">· {booking.review.submittedAt}</span>
                    </div>

                    {/* Category ratings */}
                    <div className="grid grid-cols-2 gap-2">
                      {booking.review.categories.map(cat => (
                        <div key={cat.label} className="flex items-center justify-between bg-accent/30 rounded-lg px-3 py-1.5">
                          <span className="text-xs text-muted-foreground">{cat.label}</span>
                          <div className="flex items-center gap-1">
                            <Star className="h-3 w-3 text-warning fill-warning" />
                            <span className="text-xs font-medium text-foreground">{cat.rating}</span>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="bg-accent/20 rounded-lg p-3 border border-border/50">
                      <p className="text-sm text-foreground leading-relaxed">
                        <MessageSquare className="h-3.5 w-3.5 inline mr-1.5 text-muted-foreground" />
                        {booking.review.comment}
                      </p>
                    </div>
                  </div>
                )}

                {/* Review form for unreviewed */}
                {!booking.hasReview && reviewTarget !== booking.id && (
                  <Button
                    className="gradient-primary border-0 text-primary-foreground w-full"
                    onClick={() => setReviewTarget(booking.id)}
                  >
                    <Star className="h-4 w-4 mr-2" /> Rate this Care Session
                  </Button>
                )}

                {!booking.hasReview && reviewTarget === booking.id && (
                  <div className="space-y-4 pt-2">
                    {/* Overall rating */}
                    <div className="text-center space-y-2">
                      <p className="text-sm font-medium text-foreground">How was your overall experience?</p>
                      <StarRating value={overallRating} onChange={setOverallRating} />
                      {overallRating > 0 && (
                        <p className="text-sm text-primary font-medium">{ratingLabels[overallRating]}</p>
                      )}
                    </div>

                    {/* Category ratings */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {([
                        { key: "professionalism" as const, label: "Professionalism" },
                        { key: "skill" as const, label: "Skill & Knowledge" },
                        { key: "punctuality" as const, label: "Punctuality" },
                        { key: "communication" as const, label: "Communication" },
                      ]).map(cat => (
                        <div key={cat.key} className="flex items-center justify-between bg-accent/30 rounded-lg px-3 py-2">
                          <span className="text-sm text-muted-foreground">{cat.label}</span>
                          <StarRating
                            value={categoryRatings[cat.key]}
                            onChange={v => setCategoryRatings(prev => ({ ...prev, [cat.key]: v }))}
                            size="sm"
                          />
                        </div>
                      ))}
                    </div>

                    {/* Comment */}
                    <div>
                      <label className="text-sm font-medium text-foreground">Your comments (optional)</label>
                      <textarea
                        className="mt-1.5 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring min-h-[80px] resize-none"
                        placeholder="Share your experience with this caregiver…"
                        value={comment}
                        onChange={e => setComment(e.target.value)}
                        maxLength={500}
                      />
                      <p className="text-xs text-muted-foreground text-right mt-1">{comment.length}/500</p>
                    </div>

                    <div className="flex gap-3">
                      <Button variant="outline" className="flex-1" onClick={() => setReviewTarget(null)}>
                        Cancel
                      </Button>
                      <Button
                        className="gradient-primary border-0 text-primary-foreground flex-1"
                        onClick={() => handleSubmitReview(booking.id)}
                      >
                        <Send className="h-4 w-4 mr-2" /> Submit Review
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
