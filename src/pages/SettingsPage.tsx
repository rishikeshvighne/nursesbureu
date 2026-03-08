import { useState } from "react";
import AdminLayout from "@/components/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/components/ui/sonner";
import {
  Percent, Bell, Globe, Shield, Mail, Clock,
  Save, RotateCcw, IndianRupee, FileText, Users
} from "lucide-react";

// ─── state shape ────────────────────────────────────
interface SettingsState {
  // Commission
  b2cCommission: string;
  b2bCommission: string;
  cancellationFee: string;
  payoutCycle: string;
  minPayout: string;

  // Notifications
  emailNewBooking: boolean;
  emailCancellation: boolean;
  emailPayoutReady: boolean;
  emailWeeklyReport: boolean;
  smsUrgentAlerts: boolean;
  smsBookingReminders: boolean;
  digestFrequency: string;

  // Platform
  platformName: string;
  supportEmail: string;
  maxBookingDays: string;
  defaultCurrency: string;
  maintenanceMode: boolean;
  autoApproveAgencies: boolean;
  requireIdVerification: boolean;
  termsUrl: string;
  privacyUrl: string;
}

const defaults: SettingsState = {
  b2cCommission: "12",
  b2bCommission: "8",
  cancellationFee: "5",
  payoutCycle: "weekly",
  minPayout: "500",

  emailNewBooking: true,
  emailCancellation: true,
  emailPayoutReady: true,
  emailWeeklyReport: false,
  smsUrgentAlerts: true,
  smsBookingReminders: false,
  digestFrequency: "daily",

  platformName: "NurseBureau",
  supportEmail: "support@nursebureau.in",
  maxBookingDays: "90",
  defaultCurrency: "INR",
  maintenanceMode: false,
  autoApproveAgencies: false,
  requireIdVerification: true,
  termsUrl: "https://nursebureau.in/terms",
  privacyUrl: "https://nursebureau.in/privacy",
};

export default function SettingsPage() {
  const [settings, setSettings] = useState<SettingsState>(defaults);
  const [dirty, setDirty] = useState(false);

  const update = <K extends keyof SettingsState>(key: K, value: SettingsState[K]) => {
    setSettings((s) => ({ ...s, [key]: value }));
    setDirty(true);
  };

  const handleSave = () => {
    setDirty(false);
    toast.success("Settings saved successfully");
  };

  const handleReset = () => {
    setSettings(defaults);
    setDirty(false);
    toast.info("Settings reset to defaults");
  };

  // ─── helpers ──────────────────────────────────────
  const SectionIcon = ({ icon: Icon, label }: { icon: typeof Percent; label: string }) => (
    <div className="flex items-center gap-2">
      <div className="h-8 w-8 rounded-lg gradient-primary flex items-center justify-center">
        <Icon className="h-4 w-4 text-primary-foreground" />
      </div>
      <span>{label}</span>
    </div>
  );

  return (
    <AdminLayout>
      <div className="space-y-6 max-w-4xl">
        {/* Page header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-heading font-bold text-foreground">Settings</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Platform configuration, commission rates &amp; notification preferences
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleReset} disabled={!dirty}>
              <RotateCcw className="h-4 w-4 mr-1" /> Reset
            </Button>
            <Button size="sm" onClick={handleSave} disabled={!dirty}>
              <Save className="h-4 w-4 mr-1" /> Save Changes
            </Button>
          </div>
        </div>

        {/* ─── Commission Rates ─────────────────────── */}
        <Card className="shadow-card border-border/50">
          <CardHeader>
            <CardTitle className="text-base font-heading font-semibold">
              <SectionIcon icon={Percent} label="Commission &amp; Payouts" />
            </CardTitle>
            <CardDescription>Configure platform fees charged to families and agencies</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="b2c">B2C Family Commission (%)</Label>
                <div className="relative">
                  <Input
                    id="b2c"
                    type="number"
                    min="0"
                    max="50"
                    value={settings.b2cCommission}
                    onChange={(e) => update("b2cCommission", e.target.value)}
                    className="pr-8"
                  />
                  <Percent className="absolute right-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                </div>
                <p className="text-xs text-muted-foreground">Applied to each B2C booking total</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="b2b">B2B Agency Commission (%)</Label>
                <div className="relative">
                  <Input
                    id="b2b"
                    type="number"
                    min="0"
                    max="50"
                    value={settings.b2bCommission}
                    onChange={(e) => update("b2bCommission", e.target.value)}
                    className="pr-8"
                  />
                  <Percent className="absolute right-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                </div>
                <p className="text-xs text-muted-foreground">Deducted from agency payouts</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="cancel">Cancellation Fee (%)</Label>
                <div className="relative">
                  <Input
                    id="cancel"
                    type="number"
                    min="0"
                    max="100"
                    value={settings.cancellationFee}
                    onChange={(e) => update("cancellationFee", e.target.value)}
                    className="pr-8"
                  />
                  <Percent className="absolute right-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                </div>
                <p className="text-xs text-muted-foreground">Charged on late cancellations (&lt;24 hrs)</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="minPayout">Minimum Payout Amount</Label>
                <div className="relative">
                  <Input
                    id="minPayout"
                    type="number"
                    min="0"
                    value={settings.minPayout}
                    onChange={(e) => update("minPayout", e.target.value)}
                    className="pl-8"
                  />
                  <IndianRupee className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                </div>
              </div>
            </div>

            <Separator />

            <div className="space-y-2 max-w-xs">
              <Label>Payout Cycle</Label>
              <Select value={settings.payoutCycle} onValueChange={(v) => update("payoutCycle", v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="daily">Daily</SelectItem>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="biweekly">Bi-weekly</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">How often agencies receive their payouts</p>
            </div>
          </CardContent>
        </Card>

        {/* ─── Notification Preferences ─────────────── */}
        <Card className="shadow-card border-border/50">
          <CardHeader>
            <CardTitle className="text-base font-heading font-semibold">
              <SectionIcon icon={Bell} label="Notification Preferences" />
            </CardTitle>
            <CardDescription>Control which alerts the admin team receives</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Email */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium text-foreground">Email Notifications</span>
              </div>
              <div className="space-y-4 pl-6">
                {([
                  ["emailNewBooking", "New booking created", "Get notified when a family submits a new care request"],
                  ["emailCancellation", "Booking cancelled", "Alert when a booking is cancelled by either party"],
                  ["emailPayoutReady", "Payout ready", "Notification when a payout batch is processed"],
                  ["emailWeeklyReport", "Weekly summary report", "Receive a weekly digest of platform activity"],
                ] as const).map(([key, title, desc]) => (
                  <div key={key} className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm font-medium text-foreground">{title}</p>
                      <p className="text-xs text-muted-foreground">{desc}</p>
                    </div>
                    <Switch
                      checked={settings[key]}
                      onCheckedChange={(v) => update(key, v)}
                    />
                  </div>
                ))}
              </div>
            </div>

            <Separator />

            {/* SMS */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Bell className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium text-foreground">SMS Alerts</span>
              </div>
              <div className="space-y-4 pl-6">
                {([
                  ["smsUrgentAlerts", "Urgent alerts", "Critical issues like staff no-shows or complaints"],
                  ["smsBookingReminders", "Booking reminders", "SMS reminders sent to families before bookings"],
                ] as const).map(([key, title, desc]) => (
                  <div key={key} className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm font-medium text-foreground">{title}</p>
                      <p className="text-xs text-muted-foreground">{desc}</p>
                    </div>
                    <Switch
                      checked={settings[key]}
                      onCheckedChange={(v) => update(key, v)}
                    />
                  </div>
                ))}
              </div>
            </div>

            <Separator />

            <div className="space-y-2 max-w-xs">
              <Label>Digest Frequency</Label>
              <Select value={settings.digestFrequency} onValueChange={(v) => update("digestFrequency", v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="realtime">Real-time</SelectItem>
                  <SelectItem value="daily">Daily digest</SelectItem>
                  <SelectItem value="weekly">Weekly digest</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* ─── Platform Configuration ──────────────── */}
        <Card className="shadow-card border-border/50">
          <CardHeader>
            <CardTitle className="text-base font-heading font-semibold">
              <SectionIcon icon={Globe} label="Platform Configuration" />
            </CardTitle>
            <CardDescription>General platform settings and policies</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="platformName">Platform Name</Label>
                <Input
                  id="platformName"
                  value={settings.platformName}
                  onChange={(e) => update("platformName", e.target.value)}
                  maxLength={50}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="supportEmail">Support Email</Label>
                <Input
                  id="supportEmail"
                  type="email"
                  value={settings.supportEmail}
                  onChange={(e) => update("supportEmail", e.target.value)}
                  maxLength={255}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="maxBooking">Max Advance Booking (days)</Label>
                <div className="relative">
                  <Input
                    id="maxBooking"
                    type="number"
                    min="1"
                    max="365"
                    value={settings.maxBookingDays}
                    onChange={(e) => update("maxBookingDays", e.target.value)}
                    className="pr-10"
                  />
                  <Clock className="absolute right-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Default Currency</Label>
                <Select value={settings.defaultCurrency} onValueChange={(v) => update("defaultCurrency", v)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="INR">INR (₹)</SelectItem>
                    <SelectItem value="USD">USD ($)</SelectItem>
                    <SelectItem value="GBP">GBP (£)</SelectItem>
                    <SelectItem value="EUR">EUR (€)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Separator />

            {/* Toggles */}
            <div className="space-y-5">
              <h4 className="text-sm font-medium text-foreground flex items-center gap-2">
                <Shield className="h-4 w-4 text-muted-foreground" /> Security &amp; Approvals
              </h4>

              {([
                ["maintenanceMode", "Maintenance Mode", "Temporarily disable the platform for all users", true],
                ["autoApproveAgencies", "Auto-approve Agencies", "Skip manual vetting for new agency sign-ups", false],
                ["requireIdVerification", "Require ID Verification", "Caregivers must upload government ID before activation", false],
              ] as const).map(([key, title, desc, destructive]) => (
                <div key={key} className="flex items-start justify-between gap-4 pl-6">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium text-foreground">{title}</p>
                      {destructive && settings[key] && (
                        <Badge variant="destructive" className="text-[10px] px-1.5 py-0">Active</Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">{desc}</p>
                  </div>
                  <Switch
                    checked={settings[key] as boolean}
                    onCheckedChange={(v) => update(key, v)}
                  />
                </div>
              ))}
            </div>

            <Separator />

            {/* Legal links */}
            <div>
              <h4 className="text-sm font-medium text-foreground flex items-center gap-2 mb-4">
                <FileText className="h-4 w-4 text-muted-foreground" /> Legal &amp; Compliance
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pl-6">
                <div className="space-y-2">
                  <Label htmlFor="terms">Terms of Service URL</Label>
                  <Input
                    id="terms"
                    value={settings.termsUrl}
                    onChange={(e) => update("termsUrl", e.target.value)}
                    maxLength={500}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="privacy">Privacy Policy URL</Label>
                  <Input
                    id="privacy"
                    value={settings.privacyUrl}
                    onChange={(e) => update("privacyUrl", e.target.value)}
                    maxLength={500}
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Sticky save bar on mobile when dirty */}
        {dirty && (
          <div className="fixed bottom-0 left-0 right-0 sm:hidden bg-card border-t border-border p-4 z-40 flex gap-2">
            <Button variant="outline" className="flex-1" onClick={handleReset}>
              <RotateCcw className="h-4 w-4 mr-1" /> Reset
            </Button>
            <Button className="flex-1" onClick={handleSave}>
              <Save className="h-4 w-4 mr-1" /> Save
            </Button>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
