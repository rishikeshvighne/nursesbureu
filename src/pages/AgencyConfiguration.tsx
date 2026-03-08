import { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft, MapPin, IndianRupee, Plus, X, Save,
  CheckCircle2, Settings2, RotateCcw, Loader2
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import UserHeader from "@/components/UserHeader";
import { useMyAgency, useAgencyConfig, useUpsertAgencyConfig, useUpdateAgency } from "@/hooks/useSupabaseData";

const areaLabels: Record<string, string> = {
  "411001": "Shivajinagar", "411004": "Deccan / FC Road", "411029": "Kothrud",
  "411038": "Kothrud (West)", "411052": "Karve Nagar", "411021": "Warje",
  "411007": "Aundh", "411006": "Koregaon Park", "411014": "Hadapsar",
  "411033": "Baner", "411044": "Wakad",
};

export default function AgencyConfiguration() {
  const navigate = useNavigate();
  const { data: agency, isLoading: loadingAgency } = useMyAgency();
  const { data: config } = useAgencyConfig(agency?.id);
  const upsertConfig = useUpsertAgencyConfig();
  const updateAgency = useUpdateAgency();

  const [selectedPincodes, setSelectedPincodes] = useState<string[]>([]);
  const [pincodeInput, setPincodeInput] = useState("");
  const [autoAccept, setAutoAccept] = useState(false);
  const [isDirty, setDirty] = useState(false);

  useEffect(() => {
    if (agency?.service_area) {
      setSelectedPincodes(Array.isArray(agency.service_area) ? agency.service_area as string[] : []);
    }
    if (config) {
      setAutoAccept(config.auto_accept_enabled || false);
    }
  }, [agency, config]);

  const addPincode = (pincode: string) => {
    if (pincode && !selectedPincodes.includes(pincode)) {
      setSelectedPincodes(prev => [...prev, pincode]);
      setDirty(true);
    }
    setPincodeInput("");
  };

  const removePincode = (pincode: string) => {
    setSelectedPincodes(prev => prev.filter(p => p !== pincode));
    setDirty(true);
  };

  const handleSave = async () => {
    if (!agency) return;
    await updateAgency.mutateAsync({ id: agency.id, updates: { service_area: selectedPincodes } });
    await upsertConfig.mutateAsync({ agency_id: agency.id, auto_accept_enabled: autoAccept });
    setDirty(false);
  };

  if (loadingAgency) {
    return (
      <div className="min-h-screen bg-background">
        <UserHeader />
        <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
      </div>
    );
  }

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
            <p className="text-sm text-muted-foreground">Define your service area and settings</p>
          </div>
          {isDirty && (
            <Button className="gradient-primary border-0 text-primary-foreground" size="sm" onClick={handleSave} disabled={upsertConfig.isPending || updateAgency.isPending}>
              <Save className="h-4 w-4 mr-1" /> Save Changes
            </Button>
          )}
        </div>

        <div className="space-y-6">
          {/* Service Area */}
          <Card className="shadow-card border-border/50">
            <CardHeader>
              <CardTitle className="text-base font-heading font-semibold flex items-center gap-2">
                <MapPin className="h-5 w-5 text-primary" /> Service Area
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input placeholder="Add pincode (e.g., 411001)" value={pincodeInput} onChange={e => setPincodeInput(e.target.value.replace(/\D/g, "").slice(0, 6))} className="max-w-[200px]" maxLength={6} onKeyDown={e => e.key === "Enter" && pincodeInput.length === 6 && addPincode(pincodeInput)} />
                <Button variant="outline" size="sm" onClick={() => pincodeInput.length === 6 && addPincode(pincodeInput)} disabled={pincodeInput.length !== 6}>
                  <Plus className="h-4 w-4 mr-1" /> Add
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {selectedPincodes.length === 0 ? (
                  <p className="text-sm text-muted-foreground py-2">No pincodes selected.</p>
                ) : (
                  selectedPincodes.sort().map(pin => (
                    <Badge key={pin} variant="secondary" className="text-xs px-2 py-1 flex items-center gap-1.5">
                      <MapPin className="h-3 w-3" />
                      {pin} {areaLabels[pin] && <span className="text-muted-foreground">· {areaLabels[pin]}</span>}
                      <button onClick={() => removePincode(pin)} className="ml-0.5 hover:text-destructive transition-colors"><X className="h-3 w-3" /></button>
                    </Badge>
                  ))
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                <CheckCircle2 className="h-3 w-3 inline mr-1 text-success" />{selectedPincodes.length} pincode(s) in your service area
              </p>
            </CardContent>
          </Card>

          {/* Settings */}
          <Card className="shadow-card border-border/50">
            <CardHeader>
              <CardTitle className="text-base font-heading font-semibold flex items-center gap-2">
                <Settings2 className="h-5 w-5 text-primary" /> Settings
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">Auto-accept requests</p>
                  <p className="text-xs text-muted-foreground">Automatically accept matching care requests</p>
                </div>
                <Switch checked={autoAccept} onCheckedChange={(v) => { setAutoAccept(v); setDirty(true); }} />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
