import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Star, Clock, IndianRupee, User, Building2, Calendar } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import UserHeader from "@/components/UserHeader";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface BookingData {
  id: string;
  status: "active" | "upcoming" | "completed";
  serviceType: string;
  patientName: string;
  startDate: string;
  endDate: string;
  shiftType: string;
  caregiver: { name: string; qualification: string; rating: number; phone: string };
  agency: { name: string; id: string; phone: string };
  shifts: { date: string; time: string; duration: string; status: string }[];
  financials: { label: string; amount: number }[];
  totalCost: number;
  amountPaid: number;
  hasReview: boolean;
}

const mockBookings: Record<string, BookingData> = {
  "BK045": {
    id: "BK045", status: "active", serviceType: "Post-Surgery Care", patientName: "Priya Nair",
    startDate: "2026-03-05", endDate: "2026-03-20", shiftType: "Full Day (12h)",
    caregiver: { name: "Sunita Rane", qualification: "GNM Nursing", rating: 4.8, phone: "+91 98765 11111" },
    agency: { name: "Sahyadri Nursing Bureau", id: "AG004", phone: "+91 65432 10987" },
    shifts: [
      { date: "2026-03-05", time: "7:00 AM – 7:00 PM", duration: "12h", status: "Completed" },
      { date: "2026-03-06", time: "7:00 AM – 7:00 PM", duration: "12h", status: "Completed" },
      { date: "2026-03-07", time: "7:00 AM – 7:00 PM", duration: "12h", status: "Completed" },
      { date: "2026-03-08", time: "7:00 AM – 7:00 PM", duration: "12h", status: "In Progress" },
      { date: "2026-03-09", time: "7:00 AM – 7:00 PM", duration: "12h", status: "Scheduled" },
    ],
    financials: [
      { label: "Shift Rate (per day)", amount: 2500 },
      { label: "Completed Shifts (3)", amount: 7500 },
      { label: "Today's Shift", amount: 2500 },
      { label: "Platform Fee", amount: 500 },
    ],
    totalCost: 37500, amountPaid: 15000, hasReview: false,
  },
  "BK042": {
    id: "BK042", status: "upcoming", serviceType: "Elderly Care", patientName: "Ravi Kumar",
    startDate: "2026-03-10", endDate: "2026-03-25", shiftType: "Morning (7h)",
    caregiver: { name: "Asha Patil", qualification: "ANM Nursing", rating: 4.5, phone: "+91 98765 22222" },
    agency: { name: "MedConnect Services", id: "AG005", phone: "+91 54321 09876" },
    shifts: [
      { date: "2026-03-10", time: "7:00 AM – 2:00 PM", duration: "7h", status: "Scheduled" },
      { date: "2026-03-11", time: "7:00 AM – 2:00 PM", duration: "7h", status: "Scheduled" },
    ],
    financials: [
      { label: "Shift Rate (per day)", amount: 1500 },
      { label: "Estimated Total (15 days)", amount: 22500 },
      { label: "Platform Fee", amount: 400 },
    ],
    totalCost: 22900, amountPaid: 22900, hasReview: false,
  },
  "BK038": {
    id: "BK038", status: "completed", serviceType: "Chronic Illness", patientName: "Anita Devi",
    startDate: "2026-02-15", endDate: "2026-03-01", shiftType: "Night (9h)",
    caregiver: { name: "Kavita Deshpande", qualification: "BSc Nursing", rating: 4.9, phone: "+91 98765 33333" },
    agency: { name: "Pune HomeCare Solutions", id: "AG002", phone: "+91 87654 32109" },
    shifts: [
      { date: "2026-02-15", time: "10:00 PM – 7:00 AM", duration: "9h", status: "Completed" },
      { date: "2026-02-16", time: "10:00 PM – 7:00 AM", duration: "9h", status: "Completed" },
      { date: "2026-02-28", time: "10:00 PM – 7:00 AM", duration: "9h", status: "Completed" },
    ],
    financials: [
      { label: "Shift Rate (per night)", amount: 2000 },
      { label: "Total Shifts (14)", amount: 28000 },
      { label: "Platform Fee", amount: 600 },
    ],
    totalCost: 28600, amountPaid: 28600, hasReview: false,
  },
};

const statusColors: Record<string, string> = {
  active: "bg-success/10 text-success border-success/20",
  upcoming: "bg-info/10 text-info border-info/20",
  completed: "bg-muted text-muted-foreground border-border",
};

const shiftStatusColors: Record<string, string> = {
  Completed: "text-success",
  "In Progress": "text-warning",
  Scheduled: "text-muted-foreground",
};

export default function BookingDetail() {
  const navigate = useNavigate();
  const { id } = useParams();
  const booking = mockBookings[id || ""] || mockBookings["BK045"];

  const [reviewRating, setReviewRating] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [reviewSubmitted, setReviewSubmitted] = useState(booking.hasReview);

  const handleSubmitReview = () => {
    if (reviewRating === 0) {
      toast({ title: "Please select a rating", variant: "destructive" });
      return;
    }
    setReviewSubmitted(true);
    toast({ title: "Review submitted!", description: "Thank you for your feedback." });
  };

  const fmt = (n: number) => `₹${n.toLocaleString("en-IN")}`;

  return (
    <div className="min-h-screen bg-background">
      <UserHeader />
      <div className="max-w-4xl mx-auto p-4 md:p-8">
        <Button variant="ghost" size="sm" className="mb-4 text-muted-foreground" onClick={() => navigate("/family")}>
          <ArrowLeft className="h-4 w-4 mr-1" /> Back to Dashboard
        </Button>

        <div className="flex items-center gap-3 mb-6">
          <h1 className="text-2xl font-heading font-bold text-foreground">Booking {booking.id}</h1>
          <Badge variant="outline" className={statusColors[booking.status]}>{booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}</Badge>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Caregiver & Agency */}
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
                    <p className="font-medium text-foreground">{booking.caregiver.name}</p>
                    <p className="text-xs text-muted-foreground">{booking.caregiver.qualification} · {booking.caregiver.phone}</p>
                    <div className="flex items-center gap-1 mt-1">
                      <Star className="h-3.5 w-3.5 text-warning fill-warning" />
                      <span className="text-xs font-medium">{booking.caregiver.rating}</span>
                    </div>
                  </div>
                </div>
                <Separator />
                <div className="flex items-start gap-3">
                  <div className="h-10 w-10 rounded-full bg-accent flex items-center justify-center shrink-0">
                    <Building2 className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{booking.agency.name}</p>
                    <p className="text-xs text-muted-foreground">{booking.agency.id} · {booking.agency.phone}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Shift Timeline */}
            <Card className="shadow-card border-border/50">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-heading flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-primary" /> Shift Timeline
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {booking.shifts.map((shift, i) => (
                    <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-accent/30 border border-border/50">
                      <div>
                        <p className="text-sm font-medium text-foreground">{new Date(shift.date).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })}</p>
                        <p className="text-xs text-muted-foreground">{shift.time} · {shift.duration}</p>
                      </div>
                      <span className={cn("text-xs font-medium", shiftStatusColors[shift.status])}>{shift.status}</span>
                    </div>
                  ))}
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
                      <Button onClick={handleSubmitReview} className="gradient-primary border-0 text-primary-foreground">Submit Review</Button>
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
                  <div className="flex justify-between"><span className="text-muted-foreground">Service</span><span className="font-medium">{booking.serviceType}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Shift</span><span className="font-medium">{booking.shiftType}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Period</span><span className="font-medium">{new Date(booking.startDate).toLocaleDateString("en-IN")} – {new Date(booking.endDate).toLocaleDateString("en-IN")}</span></div>
                </div>

                <Separator />

                <div className="text-sm space-y-2">
                  {booking.financials.map((f) => (
                    <div key={f.label} className="flex justify-between">
                      <span className="text-muted-foreground">{f.label}</span>
                      <span className="font-medium">{fmt(f.amount)}</span>
                    </div>
                  ))}
                </div>

                <Separator />

                <div className="flex justify-between text-sm font-bold">
                  <span>Total Cost</span>
                  <span className="text-foreground">{fmt(booking.totalCost)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Amount Paid</span>
                  <span className="text-success font-medium">{fmt(booking.amountPaid)}</span>
                </div>
                {booking.totalCost > booking.amountPaid && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Balance Due</span>
                    <span className="text-destructive font-medium">{fmt(booking.totalCost - booking.amountPaid)}</span>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="shadow-card border-border/50">
              <CardContent className="p-4">
                <p className="text-xs text-muted-foreground">
                  <Clock className="h-3 w-3 inline mr-1" />
                  Booking created {new Date(booking.startDate).toLocaleDateString("en-IN")}
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
