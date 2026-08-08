import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  BadgeCheck,
  Building2,
  Check,
  Eye,
  FileText,
  Loader2,
  Mail,
  MapPin,
  Pencil,
  Phone,
  ShieldCheck,
  X,
} from "lucide-react";
import { toast } from "sonner";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import ErrorBoundary from "@/components/ErrorBoundary";

/* ---------------------------------- types --------------------------------- */

export type DocStatus = "PENDING" | "APPROVED" | "REJECTED" | "MISSING";
export type OverallStatus = "Pending" | "Partial" | "Approved" | "Rejected";

export interface AgencyDocument {
  id: string;
  name: string;
  status: DocStatus;
  uploadedAt: string | null;
  rejectionReason?: string;
}

export interface ReviewAgency {
  id: string;
  legal_business_name: string;
  contact_person: string;
  email: string;
  phone: string;
  service_area: unknown;
  created_at: string;
  status: string;
}

const docStatusConfig: Record<DocStatus, { label: string; className: string }> = {
  PENDING: { label: "Pending", className: "bg-muted text-muted-foreground border-border" },
  APPROVED: { label: "Approved", className: "bg-success/10 text-success border-success/30" },
  REJECTED: { label: "Rejected", className: "bg-destructive/10 text-destructive border-destructive/30" },
  MISSING: { label: "Missing", className: "bg-warning/10 text-warning border-warning/30" },
};

const overallStatusConfig: Record<OverallStatus, string> = {
  Pending: "bg-muted text-muted-foreground border-border",
  Partial: "bg-warning/10 text-warning border-warning/30",
  Approved: "bg-success/10 text-success border-success/30",
  Rejected: "bg-destructive/10 text-destructive border-destructive/30",
};

const REQUIRED_DOCUMENTS = [
  "Business License",
  "Insurance Certificate",
  "Tax ID (GSTIN / PAN)",
  "Owner Government ID",
  "Proof of Address",
];

function buildInitialDocuments(agency: ReviewAgency): AgencyDocument[] {
  return REQUIRED_DOCUMENTS.map((name, index) => ({
    id: `${agency.id}-doc-${index + 1}`,
    name,
    status: "PENDING" as DocStatus,
    uploadedAt: agency.created_at,
  }));
}

/* --------------------------------- schema --------------------------------- */

const profileSchema = z.object({
  contact_person: z
    .string()
    .trim()
    .min(2, { message: "Contact name must be at least 2 characters" })
    .max(100, { message: "Contact name must be under 100 characters" }),
  email: z
    .string()
    .trim()
    .email({ message: "Enter a valid email address" })
    .max(255, { message: "Email must be under 255 characters" }),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9\s-]{8,16}$/, { message: "Enter a valid phone number" }),
  service_area: z
    .string()
    .trim()
    .min(1, { message: "Add at least one service area" })
    .max(300, { message: "Service areas must be under 300 characters" }),
});

type ProfileValues = z.infer<typeof profileSchema>;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/* ------------------------------ profile panel ----------------------------- */

function AgencyProfilePanel({
  agency,
  onSaved,
}: {
  agency: ReviewAgency;
  onSaved: (values: ProfileValues) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const defaults = useMemo<ProfileValues>(
    () => ({
      contact_person: agency.contact_person ?? "",
      email: agency.email ?? "",
      phone: agency.phone ?? "",
      service_area: Array.isArray(agency.service_area)
        ? (agency.service_area as unknown[]).map(String).join(", ")
        : "",
    }),
    [agency],
  );

  const form = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: defaults,
    mode: "onBlur",
  });

  useEffect(() => {
    form.reset(defaults);
    setEditing(false);
  }, [defaults, form]);

  const onSubmit = async (values: ProfileValues) => {
    setSaving(true);
    try {
      await wait(1000); // simulated network request
      onSaved(values);
      form.reset(values);
      setEditing(false);
      toast.success("Agency profile updated", {
        description: "Changes were saved successfully.",
      });
    } catch {
      toast.error("Network error: Failed to save agency profile. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const values = form.watch();
  const areaList = values.service_area
    .split(",")
    .map((a) => a.trim())
    .filter(Boolean);

  const fields: Array<{
    name: keyof ProfileValues;
    label: string;
    icon: typeof Mail;
    placeholder: string;
  }> = [
    { name: "contact_person", label: "Contact name", icon: Building2, placeholder: "Full name" },
    { name: "email", label: "Email", icon: Mail, placeholder: "name@example.com" },
    { name: "phone", label: "Phone number", icon: Phone, placeholder: "+91 98765 43210" },
    { name: "service_area", label: "Service areas", icon: MapPin, placeholder: "Kothrud, Baner, Hinjewadi" },
  ];

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
        <div className="flex items-center justify-between">
          <h3 className="font-heading text-sm font-semibold text-foreground">Agency details</h3>
          {!editing && (
            <Button type="button" variant="outline" size="sm" onClick={() => setEditing(true)}>
              <Pencil className="mr-1 h-4 w-4" />
              Edit
            </Button>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {fields.map((field) => (
            <FormField
              key={field.name}
              control={form.control}
              name={field.name}
              render={({ field: rhf }) => (
                <FormItem className={field.name === "service_area" ? "sm:col-span-2" : undefined}>
                  <FormLabel className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <field.icon className="h-3.5 w-3.5" />
                    {field.label}
                  </FormLabel>
                  {editing ? (
                    <FormControl>
                      <Input {...rhf} placeholder={field.placeholder} disabled={saving} />
                    </FormControl>
                  ) : field.name === "service_area" ? (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {areaList.length ? (
                        areaList.map((area) => (
                          <Badge key={area} variant="secondary" className="gap-1">
                            <MapPin className="h-3 w-3" />
                            {area}
                          </Badge>
                        ))
                      ) : (
                        <span className="text-sm text-muted-foreground">Not provided</span>
                      )}
                    </div>
                  ) : (
                    <p className="pt-1 text-sm font-medium text-foreground">
                      {rhf.value || <span className="text-muted-foreground">Not provided</span>}
                    </p>
                  )}
                  <FormMessage />
                </FormItem>
              )}
            />
          ))}
        </div>

        <Separator />

        <div className="grid gap-4 sm:grid-cols-2 text-sm">
          <div>
            <p className="text-xs text-muted-foreground">Agency ID</p>
            <p className="font-mono text-sm text-foreground">{agency.id.slice(0, 8)}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Registered on</p>
            <p className="font-medium text-foreground">
              {new Date(agency.created_at).toLocaleDateString("en-IN")}
            </p>
          </div>
        </div>

        {editing && (
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={saving}
              onClick={() => {
                form.reset(defaults);
                setEditing(false);
              }}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 className="mr-1 h-4 w-4 animate-spin" />}
              Save changes
            </Button>
          </div>
        )}
      </form>
    </Form>
  );
}

/* --------------------------- verification panel --------------------------- */

function DocumentVerificationPanel({
  documents,
  setDocuments,
  onApproveAgency,
  approvingAgency,
  agencyApproved,
}: {
  documents: AgencyDocument[];
  setDocuments: React.Dispatch<React.SetStateAction<AgencyDocument[]>>;
  onApproveAgency: () => void;
  approvingAgency: boolean;
  agencyApproved: boolean;
}) {
  const [pendingIds, setPendingIds] = useState<string[]>([]);
  const [rejectTarget, setRejectTarget] = useState<AgencyDocument | null>(null);
  const [reason, setReason] = useState("");
  const [reasonError, setReasonError] = useState("");

  const allApproved = documents.length > 0 && documents.every((d) => d.status === "APPROVED");

  /** Optimistically applies a status, reverting if the simulated API call fails. */
  const updateDocStatus = async (doc: AgencyDocument, status: DocStatus, rejectionReason?: string) => {
    const previous = { status: doc.status, rejectionReason: doc.rejectionReason };
    setPendingIds((ids) => [...ids, doc.id]);
    setDocuments((docs) =>
      docs.map((d) => (d.id === doc.id ? { ...d, status, rejectionReason } : d)),
    );

    try {
      await wait(600);
      // Simulated 10% failure rate on document audit actions.
      if (Math.random() < 0.1) throw new Error("Simulated network failure");
      toast.success(
        status === "APPROVED" ? `${doc.name} approved` : `${doc.name} rejected`,
      );
    } catch {
      setDocuments((docs) =>
        docs.map((d) => (d.id === doc.id ? { ...d, ...previous } : d)),
      );
      toast.error("Network error: Failed to update document status. Please try again.");
    } finally {
      setPendingIds((ids) => ids.filter((id) => id !== doc.id));
    }
  };

  const confirmRejection = async () => {
    const trimmed = reason.trim();
    if (trimmed.length < 5) {
      setReasonError("Please provide a reason of at least 5 characters.");
      return;
    }
    if (trimmed.length > 500) {
      setReasonError("Reason must be under 500 characters.");
      return;
    }
    const target = rejectTarget;
    setRejectTarget(null);
    setReason("");
    setReasonError("");
    if (target) await updateDocStatus(target, "REJECTED", trimmed);
  };

  const approvedCount = documents.filter((d) => d.status === "APPROVED").length;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h3 className="font-heading text-sm font-semibold text-foreground">Required documents</h3>
        <span className="text-xs text-muted-foreground">
          {approvedCount}/{documents.length} approved
        </span>
      </div>

      <div className="rounded-lg border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Document</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-center">Preview</TableHead>
              <TableHead className="text-right">Audit actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {documents.map((doc) => {
              const sc = docStatusConfig[doc.status];
              const busy = pendingIds.includes(doc.id);
              return (
                <TableRow key={doc.id}>
                  <TableCell className="align-top">
                    <div className="flex items-start gap-2">
                      <FileText className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium text-foreground">{doc.name}</p>
                        {doc.rejectionReason && (
                          <p className="mt-0.5 text-xs text-destructive">{doc.rejectionReason}</p>
                        )}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="align-top">
                    <Badge variant="outline" className={sc.className}>
                      {busy ? <Loader2 className="mr-1 h-3 w-3 animate-spin" /> : null}
                      {sc.label}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-center align-top">
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Preview ${doc.name}`}
                      disabled={doc.status === "MISSING"}
                      onClick={() =>
                        toast(`Opening ${doc.name}`, {
                          description: "Document viewer is not available in this preview.",
                        })
                      }
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                  </TableCell>
                  <TableCell className="align-top">
                    <div className="flex justify-end gap-1.5">
                      <Button
                        variant="outline"
                        size="icon"
                        aria-label={`Approve ${doc.name}`}
                        className="border-success/40 text-success hover:bg-success/10 hover:text-success"
                        disabled={busy || doc.status === "APPROVED" || doc.status === "MISSING"}
                        onClick={() => updateDocStatus(doc, "APPROVED")}
                      >
                        <Check className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        aria-label={`Reject ${doc.name}`}
                        className="border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
                        disabled={busy || doc.status === "MISSING"}
                        onClick={() => {
                          setRejectTarget(doc);
                          setReason("");
                          setReasonError("");
                        }}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      <div className="rounded-lg border border-border bg-accent/30 p-4">
        <div className="flex items-center gap-2 text-sm">
          <ShieldCheck className={`h-4 w-4 ${allApproved ? "text-success" : "text-muted-foreground"}`} />
          <p className="text-muted-foreground">
            {agencyApproved
              ? "This agency has been approved."
              : allApproved
                ? "All documents verified — the agency can now be approved."
                : "Every document must be approved before the agency can be approved."}
          </p>
        </div>
        <Button
          className="mt-3 w-full"
          disabled={!allApproved || approvingAgency || agencyApproved}
          onClick={onApproveAgency}
        >
          {approvingAgency ? (
            <Loader2 className="mr-1 h-4 w-4 animate-spin" />
          ) : (
            <BadgeCheck className="mr-1 h-4 w-4" />
          )}
          Approve Agency
        </Button>
      </div>

      <Dialog open={!!rejectTarget} onOpenChange={(open) => !open && setRejectTarget(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading">Reject document</DialogTitle>
            <DialogDescription>
              A rejection reason is required for {rejectTarget?.name}. It will be shared with the agency.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Input
              autoFocus
              value={reason}
              maxLength={500}
              placeholder="e.g. Document is expired or unreadable"
              onChange={(e) => {
                setReason(e.target.value);
                if (reasonError) setReasonError("");
              }}
            />
            {reasonError && <p className="text-sm text-destructive">{reasonError}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectTarget(null)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmRejection}>
              Confirm rejection
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* -------------------------------- container ------------------------------- */

export default function AgencyReviewSheet({
  agency,
  open,
  onOpenChange,
  onApproveAgency,
  approvingAgency = false,
}: {
  agency: ReviewAgency | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onApproveAgency: (id: string) => void;
  approvingAgency?: boolean;
}) {
  const [localAgency, setLocalAgency] = useState<ReviewAgency | null>(agency);
  const [documents, setDocuments] = useState<AgencyDocument[]>([]);

  useEffect(() => {
    setLocalAgency(agency);
    setDocuments(agency ? buildInitialDocuments(agency) : []);
  }, [agency]);

  const overall: OverallStatus = useMemo(() => {
    if (localAgency?.status === "approved") return "Approved";
    if (localAgency?.status === "rejected") return "Rejected";
    if (!documents.length) return "Pending";
    if (documents.some((d) => d.status === "REJECTED")) return "Rejected";
    if (documents.every((d) => d.status === "APPROVED")) return "Approved";
    if (documents.some((d) => d.status === "APPROVED")) return "Partial";
    return "Pending";
  }, [documents, localAgency?.status]);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="flex w-full flex-col gap-0 overflow-y-auto p-0 sm:max-w-xl"
      >
        {localAgency && (
          <>
            <SheetHeader className="space-y-2 border-b border-border p-6 text-left">
              <div className="flex flex-wrap items-center gap-3">
                <SheetTitle className="font-heading text-xl">
                  {localAgency.legal_business_name}
                </SheetTitle>
                <Badge variant="outline" className={overallStatusConfig[overall]}>
                  {overall}
                </Badge>
              </div>
              <SheetDescription className="font-mono text-xs">
                Agency ID: {localAgency.id.slice(0, 8)}
              </SheetDescription>
            </SheetHeader>

            <Tabs defaultValue="profile" className="flex-1 p-6">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="profile">Agency Profile</TabsTrigger>
                <TabsTrigger value="documents">Document Verification</TabsTrigger>
              </TabsList>

              <TabsContent value="profile" className="mt-6">
                <ErrorBoundary section="Agency Profile">
                  <AgencyProfilePanel
                    agency={localAgency}
                    onSaved={(values) =>
                      setLocalAgency((prev) =>
                        prev
                          ? {
                              ...prev,
                              contact_person: values.contact_person,
                              email: values.email,
                              phone: values.phone,
                              service_area: values.service_area
                                .split(",")
                                .map((a) => a.trim())
                                .filter(Boolean),
                            }
                          : prev,
                      )
                    }
                  />
                </ErrorBoundary>
              </TabsContent>

              <TabsContent value="documents" className="mt-6">
                <ErrorBoundary section="Document Verification">
                  <DocumentVerificationPanel
                    documents={documents}
                    setDocuments={setDocuments}
                    approvingAgency={approvingAgency}
                    agencyApproved={localAgency.status === "approved"}
                    onApproveAgency={() => onApproveAgency(localAgency.id)}
                  />
                </ErrorBoundary>
              </TabsContent>
            </Tabs>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
