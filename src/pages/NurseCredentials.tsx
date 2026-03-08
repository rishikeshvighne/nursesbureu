import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft, Upload, FileText, CheckCircle2, AlertTriangle,
  Clock, Trash2, Plus, Shield
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { toast } from "@/components/ui/sonner";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import UserHeader from "@/components/UserHeader";
import {
  useMyCaregiver, useCaregiverCredentials,
  useCreateCredential, useDeleteCredential
} from "@/hooks/useSupabaseData";

const statusConfig: Record<string, { label: string; icon: typeof CheckCircle2; className: string }> = {
  verified: { label: "Verified", icon: CheckCircle2, className: "bg-success/10 text-success border-success/20" },
  pending: { label: "Pending Review", icon: Clock, className: "bg-warning/10 text-warning border-warning/20" },
  expired: { label: "Expired", icon: AlertTriangle, className: "bg-destructive/10 text-destructive border-destructive/20" },
};

export default function NurseCredentials() {
  const navigate = useNavigate();
  const { data: caregiver } = useMyCaregiver();
  const { data: credentials, isLoading } = useCaregiverCredentials(caregiver?.id);
  const createCredential = useCreateCredential();
  const deleteCredential = useDeleteCredential();
  const [showUpload, setShowUpload] = useState(false);
  const [newCred, setNewCred] = useState({ name: "", type: "certification", issuer: "", expiryDate: "" });

  const handleUpload = () => {
    if (!newCred.name.trim()) {
      toast.error("Please enter a document name");
      return;
    }
    if (!caregiver) return;
    createCredential.mutate({
      caregiver_id: caregiver.id,
      credential_type: newCred.type,
      document_name: newCred.name,
      issue_date: new Date().toISOString().split("T")[0],
      expiry_date: newCred.expiryDate || undefined,
    }, {
      onSuccess: () => {
        setNewCred({ name: "", type: "certification", issuer: "", expiryDate: "" });
        setShowUpload(false);
      },
    });
  };

  const handleDelete = (id: string) => {
    deleteCredential.mutate(id);
  };

  const allCreds = credentials || [];
  const verifiedCount = allCreds.filter((c) => c.verification_status === "verified").length;
  const expiringCount = allCreds.filter((c) => {
    if (!c.expiry_date) return false;
    return new Date(c.expiry_date) < new Date(Date.now() + 90 * 24 * 60 * 60 * 1000);
  }).length;

  return (
    <div className="min-h-screen bg-background">
      <UserHeader />
      <div className="max-w-4xl mx-auto p-4 md:p-8">
        <Button variant="ghost" size="sm" className="mb-4 text-muted-foreground" onClick={() => navigate("/nurse")}>
          <ArrowLeft className="h-4 w-4 mr-1" /> Back to Dashboard
        </Button>

        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-heading font-bold text-foreground">My Credentials</h1>
            <p className="text-sm text-muted-foreground">Upload and manage your licenses, certifications, and documents</p>
          </div>
          <Button size="sm" className="gradient-primary border-0 text-primary-foreground" onClick={() => setShowUpload(true)}>
            <Plus className="h-4 w-4 mr-1" /> Upload New
          </Button>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          <Card className="shadow-card border-border/50">
            <CardContent className="p-3 text-center">
              {isLoading ? <Skeleton className="h-8 w-8 mx-auto" /> : (
                <p className="text-2xl font-heading font-bold text-foreground">{allCreds.length}</p>
              )}
              <p className="text-xs text-muted-foreground">Total</p>
            </CardContent>
          </Card>
          <Card className="shadow-card border-border/50">
            <CardContent className="p-3 text-center">
              {isLoading ? <Skeleton className="h-8 w-8 mx-auto" /> : (
                <p className="text-2xl font-heading font-bold text-success">{verifiedCount}</p>
              )}
              <p className="text-xs text-muted-foreground">Verified</p>
            </CardContent>
          </Card>
          <Card className="shadow-card border-border/50">
            <CardContent className="p-3 text-center">
              {isLoading ? <Skeleton className="h-8 w-8 mx-auto" /> : (
                <p className={cn("text-2xl font-heading font-bold", expiringCount > 0 ? "text-warning" : "text-foreground")}>{expiringCount}</p>
              )}
              <p className="text-xs text-muted-foreground">Expiring Soon</p>
            </CardContent>
          </Card>
        </div>

        {expiringCount > 0 && (
          <div className="flex items-center gap-3 p-4 rounded-lg bg-warning/10 border border-warning/20 mb-6">
            <AlertTriangle className="h-5 w-5 text-warning shrink-0" />
            <div>
              <p className="text-sm font-medium text-foreground">{expiringCount} credential(s) expiring soon</p>
              <p className="text-xs text-muted-foreground">Please renew expiring documents to maintain your active status.</p>
            </div>
          </div>
        )}

        {/* Credential list */}
        <div className="space-y-3">
          {isLoading ? (
            Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-24 w-full" />)
          ) : allCreds.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="h-10 w-10 text-muted-foreground/40 mx-auto mb-2" />
              <p className="text-muted-foreground text-sm">No credentials uploaded yet.</p>
            </div>
          ) : (
            allCreds.map((cred) => {
              const sc = statusConfig[cred.verification_status] || statusConfig.pending;
              const StatusIcon = sc.icon;
              return (
                <Card key={cred.id} className="shadow-card border-border/50">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex gap-3 flex-1">
                        <div className={cn(
                          "h-10 w-10 rounded-lg flex items-center justify-center shrink-0",
                          cred.credential_type === "license" ? "bg-primary/10" : cred.credential_type === "background" ? "bg-info/10" : "bg-success/10"
                        )}>
                          {cred.credential_type === "license" ? (
                            <Shield className="h-5 w-5 text-primary" />
                          ) : (
                            <FileText className="h-5 w-5 text-success" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-medium text-foreground text-sm">{cred.document_name}</span>
                            <Badge variant="outline" className={cn("text-xs", sc.className)}>
                              <StatusIcon className="h-3 w-3 mr-1" />{sc.label}
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground mt-1">Type: {cred.credential_type}</p>
                          <div className="flex gap-3 text-xs text-muted-foreground mt-1">
                            {cred.issue_date && <span>Issued: {new Date(cred.issue_date).toLocaleDateString("en-IN")}</span>}
                            {cred.expiry_date && (
                              <span className={new Date(cred.expiry_date) < new Date() ? "text-destructive font-medium" : ""}>
                                Expires: {new Date(cred.expiry_date).toLocaleDateString("en-IN")}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => handleDelete(cred.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>

        {/* Upload Dialog */}
        <Dialog open={showUpload} onOpenChange={setShowUpload}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="font-heading">Upload Credential</DialogTitle>
              <DialogDescription>Add a new license, certification, or document</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Document Name *</Label>
                <Input value={newCred.name} onChange={(e) => setNewCred((p) => ({ ...p, name: e.target.value }))} placeholder="e.g. BSc Nursing Certificate" maxLength={100} />
              </div>
              <div className="space-y-2">
                <Label>Type</Label>
                <Select value={newCred.type} onValueChange={(v) => setNewCred((p) => ({ ...p, type: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="license">License / Registration</SelectItem>
                    <SelectItem value="certification">Certification</SelectItem>
                    <SelectItem value="background">Background Check</SelectItem>
                    <SelectItem value="medical">Medical Record</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Expiry Date (if applicable)</Label>
                <Input type="date" value={newCred.expiryDate} onChange={(e) => setNewCred((p) => ({ ...p, expiryDate: e.target.value }))} />
              </div>
              <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
                <Upload className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">Click to upload or drag & drop</p>
                <p className="text-xs text-muted-foreground mt-1">PDF, JPG, PNG (max 5MB)</p>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowUpload(false)}>Cancel</Button>
              <Button onClick={handleUpload} disabled={createCredential.isPending}>Upload & Submit</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
