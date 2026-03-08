import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft, MapPin, IndianRupee, Clock, AlertTriangle,
  CheckCircle2, Filter, Search, ChevronDown,
  Stethoscope, CalendarDays, Loader2
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { toast } from "@/components/ui/sonner";
import UserHeader from "@/components/UserHeader";
import { useCareRequests } from "@/hooks/useSupabaseData";

export default function FulfillmentQueue() {
  const navigate = useNavigate();
  const { data: allRequests, isLoading } = useCareRequests();
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const pendingRequests = (allRequests || []).filter(r => ["pending", "matched"].includes(r.status));

  const filtered = pendingRequests.filter(req => {
    const matchSearch = req.service_category.toLowerCase().includes(search.toLowerCase()) ||
      req.contact_name.toLowerCase().includes(search.toLowerCase());
    const matchCategory = categoryFilter === "all" || req.service_category === categoryFilter;
    return matchSearch && matchCategory;
  });

  const categories = [...new Set(pendingRequests.map(r => r.service_category))];

  return (
    <div className="min-h-screen bg-background">
      <UserHeader />
      <div className="max-w-6xl mx-auto p-4 md:p-8">
        <Button variant="ghost" size="sm" className="mb-4 text-muted-foreground" onClick={() => navigate("/agency")}>
          <ArrowLeft className="h-4 w-4 mr-1" /> Back to Dashboard
        </Button>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-3">
          <div>
            <h1 className="text-2xl font-heading font-bold text-foreground">Fulfillment Queue</h1>
            <p className="text-sm text-muted-foreground">Incoming care requests matching your service area</p>
          </div>
          <Card className="shadow-card border-border/50 px-4 py-2">
            <div className="text-center">
              <p className="text-xl font-heading font-bold text-primary">{pendingRequests.length}</p>
              <p className="text-[11px] text-muted-foreground">Pending</p>
            </div>
          </Card>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 mb-5">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search patient or category…" className="pl-9" value={search} onChange={e => setSearch(e.target.value)} maxLength={100} />
          </div>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-full sm:w-48">
              <Stethoscope className="h-4 w-4 mr-2 text-muted-foreground" /><SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map(cat => <SelectItem key={cat} value={cat}>{cat}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        ) : filtered.length === 0 ? (
          <Card className="shadow-card border-border/50">
            <CardContent className="py-12 text-center">
              <CheckCircle2 className="h-10 w-10 text-success mx-auto mb-3" />
              <p className="font-heading font-semibold text-foreground">All caught up!</p>
              <p className="text-sm text-muted-foreground mt-1">No pending requests match your filters.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {filtered.map(req => {
              const isExpanded = expandedId === req.id;
              const location = req.care_location as any;

              return (
                <Collapsible key={req.id} open={isExpanded} onOpenChange={() => setExpandedId(isExpanded ? null : req.id)}>
                  <Card className={cn("shadow-card border-border/50 transition-all", isExpanded && "ring-1 ring-primary/30")}>
                    <CardContent className="p-0">
                      <div className="flex items-start justify-between p-4 md:p-5">
                        <div className="flex-1 space-y-2">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-heading font-semibold text-foreground">{req.service_category}</span>
                            <Badge variant="outline" className="text-[11px]">{req.care_duration}</Badge>
                          </div>
                          <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                            {location?.city && <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{location.city}</span>}
                            <span className="flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5" />{new Date(req.start_date).toLocaleDateString("en-IN")}</span>
                          </div>
                        </div>
                      </div>

                      <CollapsibleTrigger asChild>
                        <button className="w-full flex items-center justify-center gap-1 py-2 text-xs text-primary hover:bg-accent/30 transition-colors border-t border-border/50">
                          {isExpanded ? "Hide Details" : "View Details"}
                          <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", isExpanded && "rotate-180")} />
                        </button>
                      </CollapsibleTrigger>

                      <CollapsibleContent>
                        <div className="px-4 md:px-5 pb-4 space-y-4 border-t border-border/50 pt-4">
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                              <p className="text-xs font-medium text-muted-foreground mb-1">Patient</p>
                              <p className="text-sm font-medium text-foreground">{req.contact_name}</p>
                              <p className="text-xs text-muted-foreground">{req.patient_age ? `${req.patient_age} yrs` : ""} {req.patient_gender || ""}</p>
                            </div>
                            <div>
                              <p className="text-xs font-medium text-muted-foreground mb-1">Schedule</p>
                              <p className="text-sm text-foreground">Start: {new Date(req.start_date).toLocaleDateString("en-IN")}</p>
                              <p className="text-xs text-muted-foreground">Duration: {req.care_duration}</p>
                            </div>
                            <div>
                              <p className="text-xs font-medium text-muted-foreground mb-1">Contact</p>
                              <p className="text-sm text-foreground">{req.contact_phone}</p>
                            </div>
                          </div>
                          {req.qualitative_needs && (
                            <>
                              <Separator />
                              <div>
                                <p className="text-xs font-medium text-muted-foreground mb-2">Needs Summary</p>
                                <p className="text-sm text-foreground leading-relaxed bg-accent/20 rounded-lg p-3 border border-border/50">{req.qualitative_needs}</p>
                              </div>
                            </>
                          )}
                        </div>
                      </CollapsibleContent>
                    </CardContent>
                  </Card>
                </Collapsible>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
