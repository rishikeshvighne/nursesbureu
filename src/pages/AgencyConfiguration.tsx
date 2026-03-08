import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft, MapPin, IndianRupee, Plus, X, Save,
  Percent, Calculator, CheckCircle2, AlertTriangle,
  Settings2, Trash2, RotateCcw
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { toast } from "@/components/ui/sonner";
import UserHeader from "@/components/UserHeader";

// Pune pincodes grouped by area
const puneAreas: Record<string, { name: string; pincodes: string[] }> = {
  central: { name: "Central Pune", pincodes: ["411001", "411002", "411004", "411005", "411011", "411030"] },
  west: { name: "West Pune", pincodes: ["411004", "411029", "411038", "411052", "411021", "411007"] },
  east: { name: "East Pune", pincodes: ["411006", "411014", "411036", "411028", "411013"] },
  north: { name: "North Pune", pincodes: ["411003", "411012", "411027", "411033", "411034"] },
  south: { name: "South Pune", pincodes: ["411037", "411041", "411043", "411048", "411009"] },
  pcmc: { name: "Pimpri-Chinchwad", pincodes: ["411017", "411018", "411019", "411044", "411062"] },
};

const areaLabels: Record<string, string> = {
  "411001": "Shivajinagar",
  "411002": "Kasba Peth",
  "411004": "Deccan / FC Road",
  "411005": "Shaniwar Peth",
  "411011": "Bibvewadi",
  "411030": "Erandwane",
  "411029": "Kothrud",
  "411038": "Kothrud (West)",
  "411052": "Karve Nagar",
  "411021": "Warje",
  "411007": "Aundh",
  "411006": "Koregaon Park",
  "411014": "Hadapsar",
  "411036": "Magarpatta",
  "411028": "Viman Nagar",
  "411013": "Kalyani Nagar",
  "411003": "Camp",
  "411012": "Khadki",
  "411027": "Pashan",
  "411033": "Baner",
  "411034": "Hinjewadi",
  "411037": "Kondhwa",
  "411041": "NIBM",
  "411043": "Wanowrie",
  "411048": "Katraj",
  "411009": "Sinhagad Road",
  "411017": "Pimpri",
  "411018": "Chinchwad",
  "411019": "Nigdi",
  "411044": "Wakad",
  "411062": "Ravet",
};

interface RateTier {
  id: string;
  serviceCategory: string;
  shiftType: string;
  dailyRate: number;
  nightSurcharge: number;
  weekendSurcharge: number;
  enabled: boolean;
}

const defaultTiers: RateTier[] = [
  { id: "T1", serviceCategory: "Elderly Care", shiftType: "12-hour Day", dailyRate: 2200, nightSurcharge: 0, weekendSurcharge: 200, enabled: true },
  { id: "T2", serviceCategory: "Elderly Care", shiftType: "12-hour Night", dailyRate: 2200, nightSurcharge: 400, weekendSurcharge: 200, enabled: true },
  { id: "T3", serviceCategory: "Elderly Care", shiftType: "24-hour Live-in", dailyRate: 3000, nightSurcharge: 0, weekendSurcharge: 300, enabled: true },
  { id: "T4", serviceCategory: "Post-Surgery Care", shiftType: "12-hour Day", dailyRate: 2800, nightSurcharge: 0, weekendSurcharge: 300, enabled: true },
  { id: "T5", serviceCategory: "Post-Surgery Care", shiftType: "12-hour Night", dailyRate: 2800, nightSurcharge: 500, weekendSurcharge: 300, enabled: true },
  { id: "T6", serviceCategory: "Post-Surgery Care", shiftType: "24-hour Live-in", dailyRate: 3500, nightSurcharge: 0, weekendSurcharge: 400, enabled: true },
  { id: "T7", serviceCategory: "Physiotherapy", shiftType: "4-hour Session", dailyRate: 1800, nightSurcharge: 0, weekendSurcharge: 200, enabled: true },
  { id: "T8", serviceCategory: "Mother & Baby Care", shiftType: "12-hour Night", dailyRate: 2400, nightSurcharge: 300, weekendSurcharge: 200, enabled: true },
  { id: "T9", serviceCategory: "Palliative Care", shiftType: "24-hour Live-in", dailyRate: 3500, nightSurcharge: 0, weekendSurcharge: 400, enabled: true },
  { id: "T10", serviceCategory: "Chronic Illness", shiftType: "12-hour Day", dailyRate: 2500, nightSurcharge: 0, weekendSurcharge: 250, enabled: false },
];

const PLATFORM_COMMISSION = 12.5; // percentage

export default function AgencyConfiguration() {
  const navigate = useNavigate();

  // Service area state
  const [selectedPincodes, setSelectedPincodes] = useState<string[]>(["411029", "411038", "411052", "411021"]);
  const [pincodeInput, setPincodeInput] = useState("");
  const [selectedRegion, setSelectedRegion] = useState("all");

  // Rate card state
  const [tiers, setTiers] = useState<RateTier[]>(defaultTiers);
  const [editingTier, setEditingTier] = useState<string | null>(null);

  // Calculator state
  const [calcCategory, setCalcCategory] = useState("Post-Surgery Care");
  const [calcShift, setCalcShift] = useState("12-hour Day");
  const [calcDays, setCalcDays] = useState(7);
  const [calcWeekend, setCalcWeekend] = useState(false);

  const [isDirty, setDirty] = useState(false);

  const markDirty = () => setDirty(true);

  // Pincode management
  const addPincode = (pincode: string) => {
    if (pincode && !selectedPincodes.includes(pincode)) {
      setSelectedPincodes(prev => [...prev, pincode]);
      markDirty();
    }
    setPincodeInput("");
  };

  const removePincode = (pincode: string) => {
    setSelectedPincodes(prev => prev.filter(p => p !== pincode));
    markDirty();
  };

  const toggleRegion = (region: string) => {
    const regionPincodes = puneAreas[region].pincodes;
    const allSelected = regionPincodes.every(p => selectedPincodes.includes(p));
    if (allSelected) {
      setSelectedPincodes(prev => prev.filter(p => !regionPincodes.includes(p)));
    } else {
      setSelectedPincodes(prev => [...new Set([...prev, ...regionPincodes])]);
    }
    markDirty();
  };

  // Rate tier management
  const updateTier = (id: string, field: keyof RateTier, value: number | boolean) => {
    setTiers(prev => prev.map(t => t.id === id ? { ...t, [field]: value } : t));
    markDirty();
  };

  // Calculator
  const calcResult = useMemo(() => {
    const tier = tiers.find(t => t.serviceCategory === calcCategory && t.shiftType === calcShift);
    if (!tier) return null;
    const baseDaily = tier.dailyRate + (calcWeekend ? tier.weekendSurcharge : 0);
    const grossTotal = baseDaily * calcDays;
    const commission = Math.round(grossTotal * PLATFORM_COMMISSION / 100);
    const netPayout = grossTotal - commission;
    return { baseDaily, grossTotal, commission, netPayout, tier };
  }, [tiers, calcCategory, calcShift, calcDays, calcWeekend]);

  const categories = [...new Set(tiers.map(t => t.serviceCategory))];
  const shiftTypes = [...new Set(tiers.filter(t => t.serviceCategory === calcCategory).map(t => t.shiftType))];

  const handleSave = () => {
    toast.success("Configuration saved!", { description: "Service area and rate card updated successfully." });
    setDirty(false);
  };

  const handleReset = () => {
    setSelectedPincodes(["411029", "411038", "411052", "411021"]);
    setTiers(defaultTiers);
    setDirty(false);
    toast.info("Configuration reset to defaults.");
  };

  return (
    <div className="min-h-screen bg-background">
      <UserHeader />
      <div className="max-w-5xl mx-auto p-4 md:p-8">
        <Button variant="ghost" size="sm" className="mb-4 text-muted-foreground" onClick={() => navigate("/agency")}>
          <ArrowLeft className="h-4 w-4 mr-1" /> Back to Dashboard
        </Button>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-3">
          <div>
            <h1 className="text-2xl font-heading font-bold text-foreground flex items-center gap-2">
              <Settings2 className="h-6 w-6 text-primary" /> Agency Configuration
            </h1>
            <p className="text-sm text-muted-foreground">Define your service area, set rates, and calculate payouts</p>
          </div>
          {isDirty && (
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={handleReset}>
                <RotateCcw className="h-4 w-4 mr-1" /> Reset
              </Button>
              <Button className="gradient-primary border-0 text-primary-foreground" size="sm" onClick={handleSave}>
                <Save className="h-4 w-4 mr-1" /> Save Changes
              </Button>
            </div>
          )}
        </div>

        <div className="space-y-6">
          {/* ===== SERVICE AREA ===== */}
          <Card className="shadow-card border-border/50">
            <CardHeader>
              <CardTitle className="text-base font-heading font-semibold flex items-center gap-2">
                <MapPin className="h-5 w-5 text-primary" /> Service Area
              </CardTitle>
              <p className="text-xs text-muted-foreground">Select pincodes where your agency provides services</p>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Region quick-select */}
              <div className="flex flex-wrap gap-2">
                {Object.entries(puneAreas).map(([key, area]) => {
                  const count = area.pincodes.filter(p => selectedPincodes.includes(p)).length;
                  const allSelected = area.pincodes.every(p => selectedPincodes.includes(p));
                  return (
                    <button
                      key={key}
                      onClick={() => toggleRegion(key)}
                      className={cn(
                        "px-3 py-1.5 rounded-full text-xs font-medium border transition-colors",
                        allSelected
                          ? "bg-primary text-primary-foreground border-primary"
                          : count > 0
                            ? "bg-primary/10 text-primary border-primary/30"
                            : "bg-card text-muted-foreground border-border hover:border-primary/40"
                      )}
                    >
                      {area.name} {count > 0 && `(${count})`}
                    </button>
                  );
                })}
              </div>

              {/* Manual pincode input */}
              <div className="flex gap-2">
                <Input
                  placeholder="Add pincode (e.g., 411001)"
                  value={pincodeInput}
                  onChange={e => setPincodeInput(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  className="max-w-[200px]"
                  maxLength={6}
                  onKeyDown={e => e.key === "Enter" && pincodeInput.length === 6 && addPincode(pincodeInput)}
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => pincodeInput.length === 6 && addPincode(pincodeInput)}
                  disabled={pincodeInput.length !== 6}
                >
                  <Plus className="h-4 w-4 mr-1" /> Add
                </Button>
              </div>

              {/* Selected pincodes */}
              <div className="flex flex-wrap gap-2">
                {selectedPincodes.length === 0 ? (
                  <p className="text-sm text-muted-foreground py-2">No pincodes selected. Add pincodes to define your service area.</p>
                ) : (
                  selectedPincodes.sort().map(pin => (
                    <Badge
                      key={pin}
                      variant="secondary"
                      className="text-xs px-2 py-1 flex items-center gap-1.5"
                    >
                      <MapPin className="h-3 w-3" />
                      {pin} {areaLabels[pin] && <span className="text-muted-foreground">· {areaLabels[pin]}</span>}
                      <button onClick={() => removePincode(pin)} className="ml-0.5 hover:text-destructive transition-colors">
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))
                )}
              </div>

              <p className="text-xs text-muted-foreground">
                <CheckCircle2 className="h-3 w-3 inline mr-1 text-success" />
                {selectedPincodes.length} pincode(s) in your service area
              </p>
            </CardContent>
          </Card>

          {/* ===== RATE CARD ===== */}
          <Card className="shadow-card border-border/50">
            <CardHeader>
              <CardTitle className="text-base font-heading font-semibold flex items-center gap-2">
                <IndianRupee className="h-5 w-5 text-primary" /> Tiered Rate Card
              </CardTitle>
              <p className="text-xs text-muted-foreground">
                Platform commission: <span className="font-semibold text-foreground">{PLATFORM_COMMISSION}%</span> — set your gross rates below
              </p>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border text-left">
                      <th className="pb-2 font-heading font-semibold text-muted-foreground text-xs">Service Category</th>
                      <th className="pb-2 font-heading font-semibold text-muted-foreground text-xs">Shift Type</th>
                      <th className="pb-2 font-heading font-semibold text-muted-foreground text-xs text-right">Daily Rate (₹)</th>
                      <th className="pb-2 font-heading font-semibold text-muted-foreground text-xs text-right">Night +</th>
                      <th className="pb-2 font-heading font-semibold text-muted-foreground text-xs text-right">Weekend +</th>
                      <th className="pb-2 font-heading font-semibold text-muted-foreground text-xs text-right">Net Payout</th>
                      <th className="pb-2 font-heading font-semibold text-muted-foreground text-xs text-center w-16">Active</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/50">
                    {tiers.map(tier => {
                      const netDaily = Math.round(tier.dailyRate * (1 - PLATFORM_COMMISSION / 100));
                      const isEditing = editingTier === tier.id;
                      return (
                        <tr
                          key={tier.id}
                          className={cn(
                            "transition-colors",
                            !tier.enabled && "opacity-50",
                            isEditing && "bg-accent/30"
                          )}
                        >
                          <td className="py-2.5 pr-3">
                            <span className="font-medium text-foreground">{tier.serviceCategory}</span>
                          </td>
                          <td className="py-2.5 pr-3 text-muted-foreground">{tier.shiftType}</td>
                          <td className="py-2.5 pr-3 text-right">
                            {isEditing ? (
                              <Input
                                type="number"
                                value={tier.dailyRate}
                                onChange={e => updateTier(tier.id, "dailyRate", Number(e.target.value))}
                                className="w-20 h-7 text-right text-xs ml-auto"
                                min={500}
                                max={10000}
                              />
                            ) : (
                              <button
                                onClick={() => setEditingTier(tier.id)}
                                className="font-semibold text-foreground hover:text-primary transition-colors"
                              >
                                ₹{tier.dailyRate.toLocaleString("en-IN")}
                              </button>
                            )}
                          </td>
                          <td className="py-2.5 pr-3 text-right text-muted-foreground">
                            {isEditing ? (
                              <Input
                                type="number"
                                value={tier.nightSurcharge}
                                onChange={e => updateTier(tier.id, "nightSurcharge", Number(e.target.value))}
                                className="w-16 h-7 text-right text-xs ml-auto"
                                min={0}
                              />
                            ) : (
                              tier.nightSurcharge > 0 ? `₹${tier.nightSurcharge}` : "—"
                            )}
                          </td>
                          <td className="py-2.5 pr-3 text-right text-muted-foreground">
                            {isEditing ? (
                              <Input
                                type="number"
                                value={tier.weekendSurcharge}
                                onChange={e => updateTier(tier.id, "weekendSurcharge", Number(e.target.value))}
                                className="w-16 h-7 text-right text-xs ml-auto"
                                min={0}
                              />
                            ) : (
                              tier.weekendSurcharge > 0 ? `₹${tier.weekendSurcharge}` : "—"
                            )}
                          </td>
                          <td className="py-2.5 pr-3 text-right">
                            <span className="font-semibold text-success">₹{netDaily.toLocaleString("en-IN")}</span>
                          </td>
                          <td className="py-2.5 text-center">
                            <Switch
                              checked={tier.enabled}
                              onCheckedChange={v => updateTier(tier.id, "enabled", v)}
                              className="scale-75"
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {editingTier && (
                <div className="mt-3 flex justify-end">
                  <Button size="sm" variant="outline" onClick={() => setEditingTier(null)}>
                    <CheckCircle2 className="h-4 w-4 mr-1" /> Done Editing
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* ===== PAYOUT CALCULATOR ===== */}
          <Card className="shadow-card border-border/50">
            <CardHeader>
              <CardTitle className="text-base font-heading font-semibold flex items-center gap-2">
                <Calculator className="h-5 w-5 text-primary" /> Net Payout Calculator
              </CardTitle>
              <p className="text-xs text-muted-foreground">Estimate your earnings for a booking</p>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Inputs */}
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-medium text-muted-foreground">Service Category</label>
                    <Select value={calcCategory} onValueChange={v => { setCalcCategory(v); setCalcShift(tiers.find(t => t.serviceCategory === v)?.shiftType || ""); }}>
                      <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {categories.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground">Shift Type</label>
                    <Select value={calcShift} onValueChange={setCalcShift}>
                      <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {shiftTypes.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground">Number of Days</label>
                    <Input
                      type="number"
                      value={calcDays}
                      onChange={e => setCalcDays(Math.max(1, Math.min(90, Number(e.target.value))))}
                      className="mt-1"
                      min={1}
                      max={90}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <label className="text-sm text-foreground">Include weekend surcharge?</label>
                    <Switch checked={calcWeekend} onCheckedChange={setCalcWeekend} />
                  </div>
                </div>

                {/* Results */}
                <div>
                  {calcResult ? (
                    <div className="rounded-xl bg-accent/30 border border-border/50 p-5 space-y-3">
                      <h4 className="font-heading font-semibold text-foreground text-sm">Estimated Earnings</h4>

                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Daily Rate</span>
                          <span className="text-foreground">₹{calcResult.tier.dailyRate.toLocaleString("en-IN")}</span>
                        </div>
                        {calcWeekend && calcResult.tier.weekendSurcharge > 0 && (
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Weekend Surcharge</span>
                            <span className="text-foreground">+₹{calcResult.tier.weekendSurcharge.toLocaleString("en-IN")}</span>
                          </div>
                        )}
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Effective Daily</span>
                          <span className="font-medium text-foreground">₹{calcResult.baseDaily.toLocaleString("en-IN")}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">× {calcDays} days</span>
                          <span className="text-foreground">₹{calcResult.grossTotal.toLocaleString("en-IN")}</span>
                        </div>

                        <Separator />

                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Gross Total</span>
                          <span className="font-semibold text-foreground">₹{calcResult.grossTotal.toLocaleString("en-IN")}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-destructive/80 flex items-center gap-1">
                            <Percent className="h-3 w-3" /> Platform Commission ({PLATFORM_COMMISSION}%)
                          </span>
                          <span className="text-destructive">−₹{calcResult.commission.toLocaleString("en-IN")}</span>
                        </div>

                        <Separator />

                        <div className="flex justify-between items-center">
                          <span className="font-heading font-semibold text-foreground">Net Payout</span>
                          <span className="text-xl font-heading font-bold text-success">₹{calcResult.netPayout.toLocaleString("en-IN")}</span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-xl bg-accent/30 border border-border/50 p-5 flex flex-col items-center justify-center h-full text-center">
                      <AlertTriangle className="h-8 w-8 text-warning mb-2" />
                      <p className="text-sm text-muted-foreground">No rate tier found for this combination.</p>
                      <p className="text-xs text-muted-foreground mt-1">Add the tier in the rate card above.</p>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Mobile sticky save bar */}
      {isDirty && (
        <div className="fixed bottom-0 left-0 right-0 p-3 bg-card border-t border-border shadow-elevated md:hidden z-40">
          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" onClick={handleReset}>
              <RotateCcw className="h-4 w-4 mr-1" /> Reset
            </Button>
            <Button className="flex-1 gradient-primary border-0 text-primary-foreground" onClick={handleSave}>
              <Save className="h-4 w-4 mr-1" /> Save
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
