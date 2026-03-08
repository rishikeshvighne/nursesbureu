import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft, Upload, FileText, CheckCircle2, AlertTriangle,
  Clock, Trash2, Plus, Shield
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { toast } from "@/components/ui/sonner";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import UserHeader from "@/components/UserHeader";

interface Credential {
  id: string;
  name: string;
  type: string;
  issuer: string;
  issueDate: string;
  expiryDate: string | null;
  status: "verified" | "pending" | "expiring" | "expired";
  fileName: string;
}

const statusConfig: Record<string, { label: string; icon: typeof CheckCircle2; className: string }> = {
  verified: { label: "Verified", icon: CheckCircle2, className: "bg-success/10 text-success border-success/20" },
  pending: { label: "Pending Review", icon: Clock, className: "bg-warning/10 text-warning border-warning/20" },
  expiring: { label: "Expiring Soon", icon: AlertTriangle, className: "bg-warning/10 text-warning border-warning/20" },
  expired: { label: "Expired", icon: AlertTriangle, className: "bg-destructive/10 text-destructive border-destructive/20" },
};

const initialCredentials: Credential[] = [
  { id: "CR001", name: "ANM Registration", type: "license", issuer: "Maharashtra State Nursing Council", issueDate: "2018-01-15", expiryDate: "2027-01-15", status: "verified", fileName: "anm_registration.pdf" },
  { id: "CR002", name: "Wound Care Certification", type: "certification", issuer: "Indian Nursing Council", issueDate: "2022-06-01", expiryDate: "2026-06-01", status: "expiring", fileName: "wound_care_cert.pdf" },
  { id: "CR003", name: "CPR/BLS Certification", type: "certification", issuer: "American Heart Association", issueDate: "2024-03-10", expiryDate: "2026-03-10", status: "expiring", fileName: "cpr_bls.pdf" },
  { id: "CR004", name: "Police Verification", type: "background", issuer: "Pune City Police", issueDate: "2025-08-20", expiryDate: null, status: "verified", fileName: "police_clearance.pdf" },
  { id: "CR005", name: "Geriatric Care Training", type: "certification", issuer: "TATA Memorial Hospital", issueDate: "2025-11-01", expiryDate: null, status: "pending", fileName: "geriatric_training.pdf" },
];

export default function NurseCredentials() {
  const navigate = useNavigate();
  const [credentials, setCredentials] = useState<Credential[]>(initialCredentials);
  const [showUpload, setShowUpload] = useState(false);
  const [newCred, setNewCred] = useState({ name: "", type: "certification", issuer: "", expiryDate: "" });

  const handleUpload = () => {
    if (!newCred.name.trim() || !newCred.issuer.trim()) {
      toast.error("Please fill in all required fields");
      return;
    }
    const cred: Credential = {
      id: `CR${String(credentials.length + 1).padStart(3, "0")}`,
      name: newCred.name,
      type: newCred.type,
      issuer: newCred.issuer,
      issueDate: new Date().toISOString().split("T")[0],
      expiryDate: newCred.expiryDate || null,
      status: "pending",
      fileName: `${newCred.name.toLowerCase().replace(/\s+/g, "_")}.pdf`,
    };
    setCredentials((prev) => [cred, ...prev]);
    setNewCred({ name: "", type: "certification", issuer: "", expiryDate: "" });
    setShowUpload(false);
    toast.success("Credential uploaded — pending review");
  };

  const handleDelete = (id: string) => {
    setCredentials((prev) => prev.filter((c) => c.id !== id));
    toast.info("Credential removed");
  };

  const verifiedCount = credentials.filter((c) => c.status === "verified").length;
  const expiringCount = credentials.filter((c) => c.status === "expiring" || c.status === "expired").length;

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
              <p className="text-2xl font-heading font-bold text-foreground">{credentials.length}</p>
              <p className="text-xs text-muted-foreground">Total</p>
            </CardContent>
          </Card>
          <Card className="shadow-card border-border/50">
            <CardContent className="p-3 text-center">
              <p className="text-2xl font-heading font-bold text-success">{verifiedCount}</p>
              <p className="text-xs text-muted-foreground">Verified</p>
            </CardContent>
          </Card>
          <Card className="shadow-card border-border/50">
            <CardContent className="p-3 text-center">
              <p className={cn("text-2xl font-heading font-bold", expiringCount > 0 ? "text-warning" : "text-foreground")}>{expiringCount}</p>
              <p className="text-xs text-muted-foreground">Expiring/Expired</p>
            </CardContent>
          </Card>
        </div>

        {/* Expiring alert */}
        {expiringCount > 0 && (
          <div className="flex items-center gap-3 p-4 rounded-lg bg-warning/10 border border-warning/20 mb-6">
            <AlertTriangle className="h-5 w-5 text-warning shrink-0" />
            <div>
              <p className="text-sm font-medium text-foreground">{expiringCount} credential(s) need attention</p>
              <p className="text-xs text-muted-foreground">Please renew expiring documents to maintain your active status.</p>
            </div>
          </div>
        )}

        {/* Credential list */}
        <div className="space-y-3">
          {credentials.map((cred) => {
            const sc = statusConfig[cred.status];
            return (
              <Card key={cred.id} className="shadow-card border-border/50">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex gap-3 flex-1">
                      <div className={cn(
                        "h-10 w-10 rounded-lg flex items-center justify-center shrink-0",
                        cred.type === "license" ? "bg-primary/10" : cred.type === "background" ? "bg-info/10" : "bg-success/10"
                      )}>
                        {cred.type === "license" ? (
                          <Shield className="h-5 w-5 text-primary" />
                        ) : cred.type === "background" ? (
                          <FileText className="h-5 w-5 text-info" />
                        ) : (
                          <FileText className="h-5 w-5 text-success" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-medium text-foreground text-sm">{cred.name}</span>
                          <Badge variant="outline" className={cn("text-xs", sc.className)}>
                            <sc.icon className="h-3 w-3 mr-1" />{sc.label}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">Issued by: {cred.issuer}</p>
                        <div className="flex gap-3 text-xs text-muted-foreground mt-1">
                          <span>Issued: {new Date(cred.issueDate).toLocaleDateString("en-IN")}</span>
                          {cred.expiryDate && (
                            <span className={cred.status === "expired" ? "text-destructive font-medium" : ""}>
                              Expires: {new Date(cred.expiryDate).toLocaleDateString("en-IN")}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-muted-foreground/70 mt-1 flex items-center gap-1">
                          <FileText className="h-3 w-3" /> {cred.fileName}
                        </p>
                      </div>
                    </div>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => handleDelete(cred.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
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
                <Label>Issuing Authority *</Label>
                <Input value={newCred.issuer} onChange={(e) => setNewCred((p) => ({ ...p, issuer: e.target.value }))} placeholder="e.g. Maharashtra State Nursing Council" maxLength={200} />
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
              <Button onClick={handleUpload}>Upload & Submit</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
