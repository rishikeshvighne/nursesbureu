import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft, LogIn, LogOut as LogOutIcon, MapPin, Clock,
  CheckCircle2, User, CalendarDays, Navigation
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toast } from "@/components/ui/sonner";
import UserHeader from "@/components/UserHeader";

interface CheckInRecord {
  id: string;
  shiftId: string;
  patient: string;
  location: string;
  date: string;
  checkInTime: string | null;
  checkOutTime: string | null;
  status: "upcoming" | "checked_in" | "checked_out";
  shiftType: string;
}

const initialRecords: CheckInRecord[] = [
  {
    id: "CI001", shiftId: "SH001", patient: "Sunita Rane", location: "Karve Nagar, Pune",
    date: "9 Mar 2026", checkInTime: null, checkOutTime: null, status: "upcoming", shiftType: "Morning (7 AM – 2 PM)",
  },
  {
    id: "CI002", shiftId: "SH002", patient: "Jayant Kulkarni", location: "Deccan, Pune",
    date: "8 Mar 2026", checkInTime: "10:02 PM", checkOutTime: "7:05 AM", status: "checked_out", shiftType: "Night (10 PM – 7 AM)",
  },
  {
    id: "CI003", shiftId: "SH005", patient: "Ramesh Rane", location: "Kothrud, Pune",
    date: "5 Mar 2026", checkInTime: "6:58 AM", checkOutTime: "2:03 PM", status: "checked_out", shiftType: "Morning (7 AM – 2 PM)",
  },
  {
    id: "CI004", shiftId: "SH006", patient: "Geeta Deshpande", location: "Baner, Pune",
    date: "6 Mar 2026", checkInTime: "9:55 PM", checkOutTime: "7:10 AM", status: "checked_out", shiftType: "Night (10 PM – 7 AM)",
  },
];

const statusConfig: Record<string, { label: string; className: string }> = {
  upcoming: { label: "Not Checked In", className: "bg-warning/10 text-warning border-warning/20" },
  checked_in: { label: "Checked In", className: "bg-success/10 text-success border-success/20" },
  checked_out: { label: "Completed", className: "bg-muted text-muted-foreground border-border" },
};

export default function NurseCheckIn() {
  const navigate = useNavigate();
  const [records, setRecords] = useState<CheckInRecord[]>(initialRecords);
  const [locating, setLocating] = useState<string | null>(null);

  const handleCheckIn = (id: string) => {
    setLocating(id);
    // Simulate GPS location check
    setTimeout(() => {
      const now = new Date();
      const time = now.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true }).toUpperCase();
      setRecords((prev) =>
        prev.map((r) => (r.id === id ? { ...r, checkInTime: time, status: "checked_in" as const } : r))
      );
      setLocating(null);
      toast.success("Checked in successfully", { description: `Location verified at ${time}` });
    }, 1500);
  };

  const handleCheckOut = (id: string) => {
    setLocating(id);
    setTimeout(() => {
      const now = new Date();
      const time = now.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true }).toUpperCase();
      setRecords((prev) =>
        prev.map((r) => (r.id === id ? { ...r, checkOutTime: time, status: "checked_out" as const } : r))
      );
      setLocating(null);
      toast.success("Checked out successfully", { description: `Shift ended at ${time}` });
    }, 1500);
  };

  const todayActive = records.find((r) => r.status === "checked_in");
  const todayUpcoming = records.find((r) => r.status === "upcoming");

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

        {/* Active shift / check-in card */}
        {(todayActive || todayUpcoming) && (
          <Card className={cn(
            "shadow-elevated border-2 mb-6",
            todayActive ? "border-success/30" : "border-primary/30"
          )}>
            <CardContent className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <div className={cn(
                  "h-3 w-3 rounded-full animate-pulse",
                  todayActive ? "bg-success" : "bg-primary"
                )} />
                <span className="text-sm font-heading font-semibold text-foreground">
                  {todayActive ? "Currently Active" : "Next Shift"}
                </span>
              </div>

              {(() => {
                const record = todayActive || todayUpcoming!;
                return (
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-12 rounded-full gradient-primary flex items-center justify-center">
                        <User className="h-6 w-6 text-primary-foreground" />
                      </div>
                      <div>
                        <h3 className="font-heading font-bold text-foreground text-lg">{record.patient}</h3>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <MapPin className="h-3.5 w-3.5" /> {record.location}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-3 rounded-lg bg-accent/50">
                        <p className="text-xs text-muted-foreground">Date</p>
                        <p className="text-sm font-medium text-foreground flex items-center gap-1">
                          <CalendarDays className="h-3.5 w-3.5" /> {record.date}
                        </p>
                      </div>
                      <div className="p-3 rounded-lg bg-accent/50">
                        <p className="text-xs text-muted-foreground">Shift</p>
                        <p className="text-sm font-medium text-foreground flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" /> {record.shiftType}
                        </p>
                      </div>
                    </div>

                    {record.checkInTime && (
                      <div className="flex items-center gap-2 p-3 rounded-lg bg-success/10">
                        <CheckCircle2 className="h-4 w-4 text-success" />
                        <span className="text-sm text-foreground">Checked in at <strong>{record.checkInTime}</strong></span>
                      </div>
                    )}

                    {record.status === "upcoming" && (
                      <Button
                        className="w-full gradient-success border-0 text-success-foreground h-12 text-base"
                        onClick={() => handleCheckIn(record.id)}
                        disabled={locating === record.id}
                      >
                        {locating === record.id ? (
                          <>
                            <Navigation className="h-5 w-5 mr-2 animate-spin" /> Verifying Location…
                          </>
                        ) : (
                          <>
                            <LogIn className="h-5 w-5 mr-2" /> Check In Now
                          </>
                        )}
                      </Button>
                    )}

                    {record.status === "checked_in" && (
                      <Button
                        variant="destructive"
                        className="w-full h-12 text-base"
                        onClick={() => handleCheckOut(record.id)}
                        disabled={locating === record.id}
                      >
                        {locating === record.id ? (
                          <>
                            <Navigation className="h-5 w-5 mr-2 animate-spin" /> Verifying Location…
                          </>
                        ) : (
                          <>
                            <LogOutIcon className="h-5 w-5 mr-2" /> Check Out
                          </>
                        )}
                      </Button>
                    )}
                  </div>
                );
              })()}
            </CardContent>
          </Card>
        )}

        {/* History */}
        <Card className="shadow-card border-border/50">
          <CardHeader>
            <CardTitle className="text-base font-heading font-semibold flex items-center gap-2">
              <Clock className="h-5 w-5 text-primary" /> Attendance History
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {records.filter((r) => r.status === "checked_out").map((record) => (
              <div key={record.id} className="flex items-center justify-between p-3 rounded-lg bg-accent/30 border border-border/50">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-foreground text-sm">{record.patient}</span>
                    <Badge variant="outline" className={statusConfig.checked_out.className}>
                      <CheckCircle2 className="h-3 w-3 mr-1" /> Done
                    </Badge>
                  </div>
                  <div className="flex gap-3 text-xs text-muted-foreground">
                    <span>{record.date}</span>
                    <span>{record.shiftType}</span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-muted-foreground">In: <span className="text-foreground font-medium">{record.checkInTime}</span></p>
                  <p className="text-xs text-muted-foreground">Out: <span className="text-foreground font-medium">{record.checkOutTime}</span></p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
