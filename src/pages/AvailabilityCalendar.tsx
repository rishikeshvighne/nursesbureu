import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import UserHeader from "@/components/UserHeader";
import { useMyAgency, useCaregivers } from "@/hooks/useSupabaseData";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

type ShiftType = "morning" | "afternoon" | "night" | "full" | "off" | "leave";

const shiftConfig: Record<ShiftType, { label: string; short: string; className: string }> = {
  morning: { label: "Morning", short: "M", className: "bg-info/15 text-info border-info/25" },
  afternoon: { label: "Afternoon", short: "A", className: "bg-warning/15 text-warning border-warning/25" },
  night: { label: "Night", short: "N", className: "bg-primary/15 text-primary border-primary/25" },
  full: { label: "Full Day", short: "F", className: "bg-success/15 text-success border-success/25" },
  off: { label: "Off", short: "—", className: "bg-muted text-muted-foreground border-border" },
  leave: { label: "Leave", short: "L", className: "bg-destructive/10 text-destructive border-destructive/20" },
};

// Generate mock schedule data
const generateSchedule = (caregiverList: any[]): Record<string, ShiftType[]> => {
  const patterns: ShiftType[][] = [
    ["morning", "morning", "morning", "morning", "morning", "off", "off"],
    ["night", "night", "night", "off", "night", "night", "off"],
    ["afternoon", "afternoon", "off", "afternoon", "afternoon", "afternoon", "off"],
    ["full", "off", "full", "off", "full", "off", "off"],
    ["off", "off", "off", "off", "off", "leave", "leave"],
    ["morning", "afternoon", "morning", "afternoon", "off", "off", "morning"],
    ["night", "off", "night", "off", "night", "off", "off"],
    ["morning", "morning", "off", "morning", "morning", "morning", "off"],
  ];
  const schedule: Record<string, ShiftType[]> = {};
  caregiverList.forEach((cg, i) => {
    schedule[cg.id] = cg.status === "on_leave"
      ? Array(7).fill("leave")
      : patterns[i % patterns.length];
  });
  return schedule;
};

const weekDates = (offset: number): string[] => {
  const today = new Date();
  const monday = new Date(today);
  monday.setDate(today.getDate() - today.getDay() + 1 + offset * 7);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return `${d.getDate()} ${d.toLocaleString("en-IN", { month: "short" })}`;
  });
};

export default function AvailabilityCalendar() {
  const navigate = useNavigate();
  const [weekOffset, setWeekOffset] = useState(0);
  const { data: agency } = useMyAgency();
  const { data: caregiversData } = useCaregivers(agency?.id);
  const caregiverList = caregiversData || [];
  const schedule = generateSchedule(caregiverList);
  const dates = weekDates(weekOffset);

  const weekLabel = `${dates[0]} – ${dates[6]}`;

  const dayCounts = DAYS.map((_, di) =>
    Object.values(schedule).filter((s) => s[di] !== "off" && s[di] !== "leave").length
  );

  return (
    <div className="min-h-screen bg-background">
      <UserHeader />
      <div className="max-w-6xl mx-auto p-4 md:p-8">
        <Button variant="ghost" size="sm" className="mb-4 text-muted-foreground" onClick={() => navigate("/agency")}>
          <ArrowLeft className="h-4 w-4 mr-1" /> Back to Dashboard
        </Button>

        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-heading font-bold text-foreground">Availability Calendar</h1>
            <p className="text-sm text-muted-foreground">Weekly caregiver shift overview</p>
          </div>
        </div>

        {/* Week navigation */}
        <div className="flex items-center justify-between mb-4">
          <Button variant="outline" size="sm" onClick={() => setWeekOffset((w) => w - 1)}>
            <ChevronLeft className="h-4 w-4 mr-1" /> Prev
          </Button>
          <div className="text-center">
            <span className="font-heading font-semibold text-foreground text-sm">{weekLabel}</span>
            {weekOffset !== 0 && (
              <Button variant="link" size="sm" className="text-xs ml-2 h-auto p-0" onClick={() => setWeekOffset(0)}>
                Today
              </Button>
            )}
          </div>
          <Button variant="outline" size="sm" onClick={() => setWeekOffset((w) => w + 1)}>
            Next <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap gap-2 mb-4">
          {Object.entries(shiftConfig).map(([key, cfg]) => (
            <div key={key} className="flex items-center gap-1.5">
              <div className={cn("h-4 w-4 rounded text-[9px] font-bold flex items-center justify-center border", cfg.className)}>
                {cfg.short}
              </div>
              <span className="text-xs text-muted-foreground">{cfg.label}</span>
            </div>
          ))}
        </div>

        {/* Calendar grid */}
        <Card className="shadow-card border-border/50 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px]">
              <thead>
                <tr className="bg-muted/50 border-b border-border">
                  <th className="text-left px-4 py-3 font-heading text-sm text-muted-foreground w-44">Caregiver</th>
                  {DAYS.map((day, i) => (
                    <th key={day} className="px-2 py-3 text-center w-[80px]">
                      <span className="block text-xs font-heading text-muted-foreground">{day}</span>
                      <span className="block text-[10px] text-muted-foreground/70">{dates[i]}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {caregiverList.map((cg) => {
                  const shifts = schedule[cg.id];
                  return (
                    <tr key={cg.id} className="border-b border-border/50 hover:bg-accent/20">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="h-7 w-7 rounded-full bg-primary/10 flex items-center justify-center text-primary font-heading font-bold text-[10px] shrink-0">
                            {cg.full_name.split(" ").map((n: string) => n[0]).join("").slice(0, 2)}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-foreground leading-tight">{cg.full_name}</p>
                            <p className="text-[10px] text-muted-foreground">{cg.designation}</p>
                          </div>
                        </div>
                      </td>
                      {shifts.map((shift, di) => {
                        const cfg = shiftConfig[shift];
                        return (
                          <td key={di} className="px-2 py-3 text-center">
                            <div
                              className={cn(
                                "mx-auto h-8 w-12 rounded-md border flex items-center justify-center text-xs font-bold cursor-default transition-colors",
                                cfg.className
                              )}
                              title={`${cg.full_name} – ${cfg.label}`}
                            >
                              {cfg.short}
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="bg-muted/30 border-t border-border">
                  <td className="px-4 py-2 text-xs font-heading font-semibold text-muted-foreground">Available</td>
                  {dayCounts.map((count, i) => (
                    <td key={i} className="px-2 py-2 text-center">
                      <span className={cn(
                        "text-xs font-bold",
                        count >= 5 ? "text-success" : count >= 3 ? "text-warning" : "text-destructive"
                      )}>
                        {count}/{caregiverList.length}
                      </span>
                    </td>
                  ))}
                </tr>
              </tfoot>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}
