import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft, Send, Paperclip, Link, AlertCircle,
  CheckCircle2, TicketCheck, Upload, MessageSquare
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { toast } from "@/components/ui/sonner";
import { useAuth } from "@/contexts/AuthContext";
import UserHeader from "@/components/UserHeader";

interface TicketMessage {
  id: string;
  sender: string;
  senderRole: "user" | "admin";
  message: string;
  timestamp: string;
}

interface ExistingTicket {
  id: string;
  subject: string;
  status: "open" | "in_progress" | "resolved";
  createdAt: string;
  category: string;
  messages: TicketMessage[];
}

const ticketStatusConfig = {
  open: { label: "Open", className: "bg-warning/10 text-warning border-warning/20" },
  in_progress: { label: "In Progress", className: "bg-info/10 text-info border-info/20" },
  resolved: { label: "Resolved", className: "bg-success/10 text-success border-success/20" },
};

// B2C bookings
const familyBookings = [
  { id: "BK045", label: "BK045 — Priya Nair · Post-Surgery Care (Active)" },
  { id: "BK042", label: "BK042 — Ravi Kumar · Elderly Care (Upcoming)" },
  { id: "BK038", label: "BK038 — Anita Devi · Chronic Illness (Completed)" },
];

// B2B bookings
const agencyBookings = [
  { id: "BK045", label: "BK045 — Sunita Rane · Post-Surgery Care (Active)" },
  { id: "BK042", label: "BK042 — Ramesh Rane · Elderly Care (Upcoming)" },
  { id: "BK038", label: "BK038 — Ramesh Rane · Chronic Illness (Completed)" },
  { id: "BK033", label: "BK033 — Ashok Phadke · Physiotherapy (Completed)" },
];

const familyCategories = [
  { value: "billing", label: "Billing & Payments" },
  { value: "service_quality", label: "Service Quality" },
  { value: "scheduling", label: "Scheduling & Availability" },
  { value: "caregiver", label: "Caregiver Issue" },
  { value: "technical", label: "Technical / App Issue" },
  { value: "general", label: "General Inquiry" },
];

const agencyCategories = [
  { value: "billing", label: "Billing & Commission" },
  { value: "roster", label: "Staff Roster Issue" },
  { value: "scheduling", label: "Scheduling & Calendar" },
  { value: "fulfillment", label: "Fulfillment / Booking Issue" },
  { value: "technical", label: "Technical / App Issue" },
  { value: "general", label: "General Inquiry" },
];

const familyTickets: ExistingTicket[] = [
  { id: "TK001", subject: "Caregiver did not arrive for morning shift", status: "open", createdAt: "8 Mar 2026", category: "service_quality", messages: [
    { id: "m1", sender: "Suresh Rane", senderRole: "user", message: "My caregiver was supposed to arrive at 7 AM but hasn't shown up.", timestamp: "2026-03-08T08:30:00" },
    { id: "m2", sender: "Support Team", senderRole: "admin", message: "We apologize for the inconvenience. We are contacting the agency to arrange a replacement.", timestamp: "2026-03-08T09:00:00" },
  ]},
  { id: "TK002", subject: "Incorrect billing amount on invoice #1204", status: "in_progress", createdAt: "7 Mar 2026", category: "billing", messages: [
    { id: "m1", sender: "Sneha Deshpande", senderRole: "user", message: "I was charged ₹22,500 but my booking was only for ₹15,000.", timestamp: "2026-03-07T14:15:00" },
    { id: "m2", sender: "Support Team", senderRole: "admin", message: "We're reviewing the invoice. Please allow 24 hours for investigation.", timestamp: "2026-03-07T16:00:00" },
    { id: "m3", sender: "Sneha Deshpande", senderRole: "user", message: "Thank you, please update me once resolved.", timestamp: "2026-03-07T17:00:00" },
  ]},
];

const agencyTickets: ExistingTicket[] = [
  { id: "TK003", subject: "Need to reschedule weekly visits", status: "in_progress", createdAt: "6 Mar 2026", category: "scheduling", messages: [
    { id: "m1", sender: "Priya Patil", senderRole: "user", message: "We need to shift the Wednesday visits to Thursday for next 3 weeks.", timestamp: "2026-03-06T10:00:00" },
    { id: "m2", sender: "Support Team", senderRole: "admin", message: "Noted. We'll update the schedule and notify the families.", timestamp: "2026-03-07T09:30:00" },
  ]},
  { id: "TK005", subject: "Request for additional caregiver credentials", status: "resolved", createdAt: "4 Mar 2026", category: "general", messages: [
    { id: "m1", sender: "Rajesh Deshmukh", senderRole: "user", message: "Can we add GNM certification for our new staff members?", timestamp: "2026-03-04T11:20:00" },
    { id: "m2", sender: "Support Team", senderRole: "admin", message: "Credentials section updated. Your staff can now upload GNM certificates.", timestamp: "2026-03-06T14:00:00" },
  ]},
];

const priorityOptions = [
  { value: "low", label: "Low — General question" },
  { value: "medium", label: "Medium — Issue affecting service" },
  { value: "high", label: "High — Urgent issue" },
  { value: "urgent", label: "Urgent — Critical / Safety concern" },
];

export default function CreateSupportTicket() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const isFamily = user?.role === "b2c_family";
  const backPath = isFamily ? "/family" : "/agency";
  const categories = isFamily ? familyCategories : agencyCategories;
  const bookings = isFamily ? familyBookings : agencyBookings;
  const [allTickets, setAllTickets] = useState(isFamily ? familyTickets : agencyTickets);

  // Form state
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState("");
  const [priority, setPriority] = useState("");
  const [linkedBooking, setLinkedBooking] = useState("none");
  const [description, setDescription] = useState("");
  const [attachmentName, setAttachmentName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [viewingTicket, setViewingTicket] = useState<ExistingTicket | null>(null);
  const [replyText, setReplyText] = useState("");

  // Validation
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const errs: Record<string, string> = {};
    const trimSubject = subject.trim();
    const trimDesc = description.trim();

    if (!trimSubject) errs.subject = "Subject is required";
    else if (trimSubject.length < 5) errs.subject = "Subject must be at least 5 characters";
    else if (trimSubject.length > 200) errs.subject = "Subject must be under 200 characters";

    if (!category) errs.category = "Please select a category";
    if (!priority) errs.priority = "Please select a priority";

    if (!trimDesc) errs.description = "Please describe your issue";
    else if (trimDesc.length < 20) errs.description = "Please provide more detail (at least 20 characters)";
    else if (trimDesc.length > 2000) errs.description = "Description must be under 2000 characters";

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;

    setSubmitting(true);
    // Simulate API call
    setTimeout(() => {
      setSubmitting(false);
      const ticketId = `TK${String(Math.floor(Math.random() * 900) + 100)}`;
      toast.success(`Ticket ${ticketId} created successfully!`, {
        description: "Our support team will respond within 24 hours.",
      });
      // Reset form
      setSubject("");
      setCategory("");
      setPriority("");
      setLinkedBooking("none");
      setDescription("");
      setAttachmentName("");
      setErrors({});
    }, 800);
  };

  const handleReply = () => {
    if (!replyText.trim() || !viewingTicket) return;
    const newMsg: TicketMessage = {
      id: `m${viewingTicket.messages.length + 1}`,
      sender: user?.name || "You",
      senderRole: "user",
      message: replyText.trim(),
      timestamp: new Date().toISOString(),
    };
    const updated = { ...viewingTicket, messages: [...viewingTicket.messages, newMsg] };
    setViewingTicket(updated);
    setAllTickets((prev) => prev.map((t) => t.id === updated.id ? updated : t));
    setReplyText("");
    toast.success("Reply sent!");
  };

  return (
    <div className="min-h-screen bg-background">
      <UserHeader />
      <div className="max-w-3xl mx-auto p-4 md:p-8">
        <Button variant="ghost" size="sm" className="mb-4 text-muted-foreground" onClick={() => navigate(backPath)}>
          <ArrowLeft className="h-4 w-4 mr-1" /> Back to Dashboard
        </Button>

        <div className="mb-6">
          <h1 className="text-2xl font-heading font-bold text-foreground flex items-center gap-2">
            <TicketCheck className="h-6 w-6 text-primary" /> Create Support Ticket
          </h1>
          <p className="text-sm text-muted-foreground">Describe your issue and our team will get back to you</p>
        </div>

        <div className="space-y-6">
          {/* Ticket form */}
          <Card className="shadow-card border-border/50">
            <CardContent className="p-5 md:p-6 space-y-5">
              {/* Subject */}
              <div>
                <label className="text-sm font-medium text-foreground">Subject *</label>
                <Input
                  placeholder="Brief description of your issue"
                  value={subject}
                  onChange={e => { setSubject(e.target.value); if (errors.subject) setErrors(prev => ({ ...prev, subject: "" })); }}
                  className={cn("mt-1.5", errors.subject && "border-destructive")}
                  maxLength={200}
                />
                {errors.subject && <p className="text-xs text-destructive mt-1">{errors.subject}</p>}
                <p className="text-xs text-muted-foreground text-right mt-0.5">{subject.length}/200</p>
              </div>

              {/* Category + Priority */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-foreground">Category *</label>
                  <Select value={category} onValueChange={v => { setCategory(v); if (errors.category) setErrors(prev => ({ ...prev, category: "" })); }}>
                    <SelectTrigger className={cn("mt-1.5", errors.category && "border-destructive")}>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map(c => (
                        <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.category && <p className="text-xs text-destructive mt-1">{errors.category}</p>}
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground">Priority *</label>
                  <Select value={priority} onValueChange={v => { setPriority(v); if (errors.priority) setErrors(prev => ({ ...prev, priority: "" })); }}>
                    <SelectTrigger className={cn("mt-1.5", errors.priority && "border-destructive")}>
                      <SelectValue placeholder="Select priority" />
                    </SelectTrigger>
                    <SelectContent>
                      {priorityOptions.map(p => (
                        <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.priority && <p className="text-xs text-destructive mt-1">{errors.priority}</p>}
                </div>
              </div>

              {/* Link to booking */}
              <div>
                <label className="text-sm font-medium text-foreground flex items-center gap-1.5">
                  <Link className="h-3.5 w-3.5 text-muted-foreground" /> Link to Booking (optional)
                </label>
                <Select value={linkedBooking} onValueChange={setLinkedBooking}>
                  <SelectTrigger className="mt-1.5">
                    <SelectValue placeholder="Select a booking" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No linked booking</SelectItem>
                    {bookings.map(b => (
                      <SelectItem key={b.id} value={b.id}>{b.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground mt-1">
                  Linking helps our team investigate faster
                </p>
              </div>

              {/* Description */}
              <div>
                <label className="text-sm font-medium text-foreground">Description *</label>
                <textarea
                  className={cn(
                    "mt-1.5 w-full rounded-lg border bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring min-h-[120px] resize-none",
                    errors.description ? "border-destructive" : "border-input"
                  )}
                  placeholder="Please describe your issue in detail. Include any relevant dates, names, or booking IDs…"
                  value={description}
                  onChange={e => { setDescription(e.target.value); if (errors.description) setErrors(prev => ({ ...prev, description: "" })); }}
                  maxLength={2000}
                />
                {errors.description && <p className="text-xs text-destructive mt-1">{errors.description}</p>}
                <p className="text-xs text-muted-foreground text-right mt-0.5">{description.length}/2000</p>
              </div>

              {/* Attachment */}
              <div>
                <label className="text-sm font-medium text-foreground">Attachment (optional)</label>
                <div className="mt-1.5 flex items-center gap-3">
                  <label className="flex items-center gap-2 px-4 py-2 rounded-lg border border-dashed border-border hover:border-primary/40 cursor-pointer transition-colors text-sm text-muted-foreground">
                    <Upload className="h-4 w-4" />
                    {attachmentName || "Choose file"}
                    <input
                      type="file"
                      className="hidden"
                      accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                      onChange={e => setAttachmentName(e.target.files?.[0]?.name || "")}
                    />
                  </label>
                  {attachmentName && (
                    <button
                      onClick={() => setAttachmentName("")}
                      className="text-xs text-destructive hover:underline"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-1">PDF, JPG, PNG, DOC (max 5MB)</p>
              </div>

              <Separator />

              {/* Submit */}
              <div className="flex flex-col sm:flex-row gap-3 sm:justify-end">
                <Button variant="outline" onClick={() => navigate(backPath)}>
                  Cancel
                </Button>
                <Button
                  className="gradient-primary border-0 text-primary-foreground"
                  onClick={handleSubmit}
                  disabled={submitting}
                >
                  {submitting ? (
                    <>Submitting…</>
                  ) : (
                    <><Send className="h-4 w-4 mr-2" /> Submit Ticket</>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Existing tickets */}
          {allTickets.length > 0 && (
            <Card className="shadow-card border-border/50">
              <CardHeader>
                <CardTitle className="text-base font-heading font-semibold flex items-center gap-2">
                  <AlertCircle className="h-5 w-5 text-primary" />
                  Your Recent Tickets
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {allTickets.map(ticket => {
                  const sc = ticketStatusConfig[ticket.status];
                  return (
                    <div
                      key={ticket.id}
                      className="flex items-center justify-between p-3 rounded-lg bg-accent/30 border border-border/50 cursor-pointer hover:bg-accent/50 transition-colors"
                      onClick={() => { setViewingTicket(ticket); setReplyText(""); }}
                    >
                      <div className="space-y-0.5 min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-mono text-muted-foreground">{ticket.id}</span>
                          <Badge variant="outline" className={cn("text-[10px]", sc.className)}>{sc.label}</Badge>
                          <span className="text-xs text-muted-foreground">{ticket.messages.length} messages</span>
                        </div>
                        <p className="text-sm font-medium text-foreground truncate">{ticket.subject}</p>
                        <p className="text-xs text-muted-foreground">{ticket.createdAt}</p>
                      </div>
                      <MessageSquare className="h-4 w-4 text-muted-foreground shrink-0" />
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          )}

          {/* Ticket Detail Dialog with Messaging */}
          <Dialog open={!!viewingTicket} onOpenChange={() => setViewingTicket(null)}>
            <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="font-heading">{viewingTicket?.subject}</DialogTitle>
                <DialogDescription className="flex items-center gap-2">
                  Ticket {viewingTicket?.id}
                  {viewingTicket && (
                    <Badge variant="outline" className={cn("text-[10px]", ticketStatusConfig[viewingTicket.status].className)}>
                      {ticketStatusConfig[viewingTicket.status].label}
                    </Badge>
                  )}
                </DialogDescription>
              </DialogHeader>
              {viewingTicket && (
                <div className="space-y-4">
                  {/* Messages */}
                  <div className="space-y-3 max-h-[300px] overflow-y-auto p-3 rounded-lg bg-accent/30 border border-border/50">
                    {viewingTicket.messages.map((msg) => (
                      <div key={msg.id} className={cn("p-3 rounded-lg", msg.senderRole === "admin" ? "bg-primary/5 ml-4" : "bg-card mr-4")}>
                        <div className="flex items-center justify-between mb-1">
                          <p className="font-medium text-foreground text-xs flex items-center gap-1.5">
                            {msg.sender}
                            {msg.senderRole === "admin" && <Badge variant="secondary" className="text-[9px] px-1.5 py-0">Support</Badge>}
                          </p>
                          <p className="text-[10px] text-muted-foreground">{new Date(msg.timestamp).toLocaleString("en-IN")}</p>
                        </div>
                        <p className="text-sm text-muted-foreground">{msg.message}</p>
                      </div>
                    ))}
                  </div>

                  {/* Reply */}
                  {viewingTicket.status !== "resolved" && (
                    <div className="flex gap-2">
                      <Input
                        placeholder="Type a reply…"
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleReply()}
                        className="flex-1"
                      />
                      <Button size="sm" onClick={handleReply} disabled={!replyText.trim()} className="gradient-primary border-0 text-primary-foreground">
                        <Send className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </div>
  );
}
