import AdminLayout from "@/components/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function SettingsPage() {
  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-heading font-bold text-foreground">Settings</h1>
          <p className="text-sm text-muted-foreground mt-1">Platform configuration and preferences</p>
        </div>
        <Card className="shadow-card border-border/50">
          <CardHeader>
            <CardTitle className="text-base font-heading font-semibold">General Settings</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Settings page coming soon. This will include platform configuration, commission rates, notification preferences, and more.</p>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
