import { useNavigate } from "react-router-dom";
import {
  ArrowLeft, Star, Shield, Phone, Mail, MapPin,
  Clock, Award, CheckCircle2, Calendar, Stethoscope, User
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import UserHeader from "@/components/UserHeader";

interface AssignedCaregiver {
  id: string;
  name: string;
  photo: string;
  specialization: string;
  experience: string;
  rating: number;
  totalReviews: number;
  certifications: string[];
  languages: string[];
  phone: string;
  agency: string;
  verifiedDate: string;
  backgroundCheck: "cleared" | "pending";
  booking: {
    id: string;
    patient: string;
    shift: string;
    status: "active" | "upcoming" | "completed";
    startDate: string;
    endDate: string | null;
    location: string;
  };
}

const mockCareTeam: AssignedCaregiver[] = [
  {
    id: "CG001",
    name: "Priya Nair",
    photo: "PN",
    specialization: "Post-Surgery Care",
    experience: "8 years",
    rating: 4.9,
    totalReviews: 47,
    certifications: ["ANM Registration", "Wound Care Certified", "CPR/BLS"],
    languages: ["English", "Hindi", "Marathi"],
    phone: "+91 98765 43210",
    agency: "Sahyadri Nursing Bureau",
    verifiedDate: "Jan 2026",
    backgroundCheck: "cleared",
    booking: {
      id: "BK045",
      patient: "Sunita Rane",
      shift: "Morning (7 AM – 2 PM)",
      status: "active",
      startDate: "10 Mar 2026",
      endDate: "24 Mar 2026",
      location: "Karve Nagar, Pune",
    },
  },
  {
    id: "CG002",
    name: "Ravi Kumar",
    photo: "RK",
    specialization: "Elderly Care",
    experience: "5 years",
    rating: 4.7,
    totalReviews: 32,
    certifications: ["GNM", "Geriatric Care Specialist"],
    languages: ["English", "Hindi"],
    phone: "+91 87654 32109",
    agency: "CareFirst Nursing Services",
    verifiedDate: "Feb 2026",
    backgroundCheck: "cleared",
    booking: {
      id: "BK042",
      patient: "Ramesh Rane",
      shift: "Night (10 PM – 7 AM)",
      status: "upcoming",
      startDate: "15 Mar 2026",
      endDate: null,
      location: "Kothrud, Pune",
    },
  },
  {
    id: "CG003",
    name: "Anita Devi",
    photo: "AD",
    specialization: "Chronic Illness Management",
    experience: "10 years",
    rating: 4.8,
    totalReviews: 63,
    certifications: ["BSc Nursing", "Diabetes Management", "Palliative Care"],
    languages: ["English", "Hindi", "Marathi"],
    phone: "+91 76543 21098",
    agency: "MedConnect Services",
    verifiedDate: "Dec 2025",
    backgroundCheck: "cleared",
    booking: {
      id: "BK038",
      patient: "Ramesh Rane",
      shift: "Night (10 PM – 7 AM)",
      status: "completed",
      startDate: "1 Feb 2026",
      endDate: "28 Feb 2026",
      location: "Kothrud, Pune",
    },
  },
];

const bookingStatusConfig = {
  active: { label: "Active Now", className: "bg-success/10 text-success border-success/20" },
  upcoming: { label: "Upcoming", className: "bg-info/10 text-info border-info/20" },
  completed: { label: "Completed", className: "bg-muted text-muted-foreground border-border" },
};

export default function CareTeamView() {
  const navigate = useNavigate();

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

        <div className="space-y-6">
          {mockCareTeam.map((cg) => {
            const bs = bookingStatusConfig[cg.booking.status];
            return (
              <Card key={cg.id} className="shadow-card border-border/50 overflow-hidden">
                <CardContent className="p-0">
                  {/* Header with avatar and core info */}
                  <div className="p-5 md:p-6">
                    <div className="flex items-start gap-4">
                      <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-heading font-bold text-xl shrink-0">
                        {cg.photo}
                      </div>
                      <div className="flex-1 min-w-0 space-y-1.5">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-heading font-bold text-lg text-foreground">{cg.name}</h3>
                          <Badge variant="outline" className={bs.className}>{bs.label}</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{cg.specialization} · {cg.experience}</p>
                        <div className="flex items-center gap-3 flex-wrap">
                          <span className="flex items-center gap-1 text-sm">
                            <Star className="h-4 w-4 text-warning fill-warning" />
                            <span className="font-semibold text-foreground">{cg.rating}</span>
                            <span className="text-muted-foreground">({cg.totalReviews} reviews)</span>
                          </span>
                          <span className="flex items-center gap-1 text-xs text-success">
                            <Shield className="h-3.5 w-3.5" /> Background Verified
                          </span>
                        </div>
                      </div>
                      <Button variant="outline" size="sm" className="shrink-0 hidden sm:flex">
                        <Phone className="h-4 w-4 mr-1" /> Contact
                      </Button>
                    </div>
                  </div>

                  <Separator />

                  {/* Details grid */}
                  <div className="p-5 md:p-6 grid grid-cols-1 md:grid-cols-3 gap-5">
                    {/* Booking info */}
                    <div className="space-y-2">
                      <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Assignment</h4>
                      <div className="space-y-1.5 text-sm">
                        <p className="flex items-center gap-1.5 text-foreground">
                          <User className="h-3.5 w-3.5 text-muted-foreground" />
                          Patient: <span className="font-medium">{cg.booking.patient}</span>
                        </p>
                        <p className="flex items-center gap-1.5 text-foreground">
                          <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                          {cg.booking.shift}
                        </p>
                        <p className="flex items-center gap-1.5 text-foreground">
                          <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                          {cg.booking.startDate}{cg.booking.endDate ? ` – ${cg.booking.endDate}` : " – Ongoing"}
                        </p>
                        <p className="flex items-center gap-1.5 text-foreground">
                          <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
                          {cg.booking.location}
                        </p>
                      </div>
                    </div>

                    {/* Credentials */}
                    <div className="space-y-2">
                      <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Credentials</h4>
                      <div className="space-y-1.5">
                        {cg.certifications.map((cert) => (
                          <p key={cert} className="text-sm flex items-center gap-1.5 text-foreground">
                            <Award className="h-3.5 w-3.5 text-primary" />
                            {cert}
                          </p>
                        ))}
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        <CheckCircle2 className="h-3 w-3 inline mr-1 text-success" />
                        Verified since {cg.verifiedDate}
                      </p>
                    </div>

                    {/* Agency & Languages */}
                    <div className="space-y-2">
                      <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Details</h4>
                      <div className="space-y-1.5 text-sm">
                        <p className="text-foreground">
                          <span className="text-muted-foreground">Agency:</span> {cg.agency}
                        </p>
                        <p className="text-foreground">
                          <span className="text-muted-foreground">Languages:</span> {cg.languages.join(", ")}
                        </p>
                        <p className="text-foreground flex items-center gap-1.5">
                          <Phone className="h-3.5 w-3.5 text-muted-foreground" />
                          {cg.phone}
                        </p>
                      </div>
                      {cg.booking.status === "completed" && (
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
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
