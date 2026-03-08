// Mock data for the Nurses Bureau Admin Panel

export interface KPIData {
  label: string;
  value: string;
  change: number;
  changeLabel: string;
  type: "primary" | "success" | "warning" | "danger";
}

export const kpiData: KPIData[] = [
  { label: "New Requests", value: "47", change: 12, changeLabel: "vs last week", type: "primary" },
  { label: "Pending Vetting", value: "8", change: -3, changeLabel: "vs last week", type: "warning" },
  { label: "Active Bookings", value: "124", change: 18, changeLabel: "vs last month", type: "success" },
  { label: "Revenue MTD", value: "₹8,42,500", change: 22, changeLabel: "vs last month", type: "primary" },
];

export interface Agency {
  id: string;
  name: string;
  contactPerson: string;
  email: string;
  phone: string;
  registrationDate: string;
  status: "pending" | "approved" | "rejected";
  serviceArea: string[];
  documentsUploaded: number;
  totalDocuments: number;
}

export const agencies: Agency[] = [
  { id: "AG001", name: "CareFirst Nursing Services", contactPerson: "Dr. Meera Kulkarni", email: "meera@carefirst.in", phone: "+91 98765 43210", registrationDate: "2026-03-01", status: "pending", serviceArea: ["Kothrud", "Karve Nagar", "Warje"], documentsUploaded: 4, totalDocuments: 5 },
  { id: "AG002", name: "Pune HomeCare Solutions", contactPerson: "Rajesh Deshmukh", email: "rajesh@punehomecare.in", phone: "+91 87654 32109", registrationDate: "2026-02-28", status: "pending", serviceArea: ["Koregaon Park", "Kalyani Nagar", "Viman Nagar"], documentsUploaded: 5, totalDocuments: 5 },
  { id: "AG003", name: "LifeLine Staffing Pvt Ltd", contactPerson: "Anita Sharma", email: "anita@lifelinestaff.in", phone: "+91 76543 21098", registrationDate: "2026-02-25", status: "pending", serviceArea: ["Hinjewadi", "Wakad", "Baner"], documentsUploaded: 3, totalDocuments: 5 },
  { id: "AG004", name: "Sahyadri Nursing Bureau", contactPerson: "Dr. Vikram Joshi", email: "vikram@sahyadri.in", phone: "+91 65432 10987", registrationDate: "2026-02-20", status: "approved", serviceArea: ["Deccan", "Shivajinagar", "Camp"], documentsUploaded: 5, totalDocuments: 5 },
  { id: "AG005", name: "MedConnect Services", contactPerson: "Priya Patil", email: "priya@medconnect.in", phone: "+91 54321 09876", registrationDate: "2026-02-15", status: "approved", serviceArea: ["Hadapsar", "Magarpatta", "Fursungi"], documentsUploaded: 5, totalDocuments: 5 },
  { id: "AG006", name: "QuickNurse India", contactPerson: "Amit Nair", email: "amit@quicknurse.in", phone: "+91 43210 98765", registrationDate: "2026-03-03", status: "rejected", serviceArea: ["Pimpri", "Chinchwad"], documentsUploaded: 2, totalDocuments: 5 },
];

export interface SupportTicket {
  id: string;
  subject: string;
  submittedBy: string;
  userRole: "b2c_family" | "b2b_manager";
  category: "billing" | "service_quality" | "scheduling" | "technical" | "general";
  priority: "urgent" | "high" | "medium" | "low";
  status: "open" | "in_progress" | "resolved" | "closed";
  bookingId?: string;
  agencyId?: string;
  createdAt: string;
  lastUpdated: string;
}

export const supportTickets: SupportTicket[] = [
  { id: "TK001", subject: "Caregiver did not arrive for morning shift", submittedBy: "Suresh Rane", userRole: "b2c_family", category: "service_quality", priority: "urgent", status: "open", bookingId: "BK042", agencyId: "AG004", createdAt: "2026-03-08T08:30:00", lastUpdated: "2026-03-08T08:30:00" },
  { id: "TK002", subject: "Incorrect billing amount on invoice #1204", submittedBy: "Sneha Deshpande", userRole: "b2c_family", category: "billing", priority: "high", status: "open", bookingId: "BK039", createdAt: "2026-03-07T14:15:00", lastUpdated: "2026-03-07T16:00:00" },
  { id: "TK003", subject: "Need to reschedule weekly visits", submittedBy: "Priya Patil (MedConnect)", userRole: "b2b_manager", category: "scheduling", priority: "medium", status: "in_progress", bookingId: "BK035", agencyId: "AG005", createdAt: "2026-03-06T10:00:00", lastUpdated: "2026-03-07T09:30:00" },
  { id: "TK004", subject: "App payment page not loading on mobile", submittedBy: "Ashok Phadke", userRole: "b2c_family", category: "technical", priority: "high", status: "open", createdAt: "2026-03-07T18:45:00", lastUpdated: "2026-03-07T18:45:00" },
  { id: "TK005", subject: "Request for additional caregiver credentials", submittedBy: "Rajesh Deshmukh (Pune HomeCare)", userRole: "b2b_manager", category: "general", priority: "low", status: "resolved", agencyId: "AG002", createdAt: "2026-03-04T11:20:00", lastUpdated: "2026-03-06T14:00:00" },
  { id: "TK006", subject: "Double charge for cancelled booking", submittedBy: "Meena Joshi", userRole: "b2c_family", category: "billing", priority: "urgent", status: "open", bookingId: "BK041", createdAt: "2026-03-08T06:00:00", lastUpdated: "2026-03-08T06:00:00" },
];

export interface User {
  id: string;
  name: string;
  email: string;
  role: "admin" | "b2c_family" | "b2b_manager";
  status: "active" | "suspended" | "pending";
  createdAt: string;
  lastLogin: string;
  agencyId?: string;
}

export const users: User[] = [
  { id: "U001", name: "Admin User", email: "admin@nursesportal.in", role: "admin", status: "active", createdAt: "2025-12-01", lastLogin: "2026-03-08T09:00:00" },
  { id: "U002", name: "Suresh Rane", email: "suresh.rane@gmail.com", role: "b2c_family", status: "active", createdAt: "2026-01-15", lastLogin: "2026-03-08T08:30:00" },
  { id: "U003", name: "Dr. Meera Kulkarni", email: "meera@carefirst.in", role: "b2b_manager", status: "active", createdAt: "2026-02-01", lastLogin: "2026-03-07T17:00:00", agencyId: "AG001" },
  { id: "U004", name: "Sneha Deshpande", email: "sneha.d@gmail.com", role: "b2c_family", status: "active", createdAt: "2026-01-20", lastLogin: "2026-03-07T14:15:00" },
  { id: "U005", name: "Rajesh Deshmukh", email: "rajesh@punehomecare.in", role: "b2b_manager", status: "active", createdAt: "2026-02-10", lastLogin: "2026-03-06T10:00:00", agencyId: "AG002" },
  { id: "U006", name: "Ashok Phadke", email: "ashok.p@yahoo.com", role: "b2c_family", status: "suspended", createdAt: "2026-02-05", lastLogin: "2026-03-01T12:00:00" },
  { id: "U007", name: "Anita Sharma", email: "anita@lifelinestaff.in", role: "b2b_manager", status: "active", createdAt: "2026-02-15", lastLogin: "2026-03-05T09:00:00", agencyId: "AG003" },
  { id: "U008", name: "Meena Joshi", email: "meena.j@gmail.com", role: "b2c_family", status: "active", createdAt: "2026-03-01", lastLogin: "2026-03-08T06:00:00" },
];

export const revenueChartData = [
  { month: "Oct", revenue: 520000 },
  { month: "Nov", revenue: 580000 },
  { month: "Dec", revenue: 610000 },
  { month: "Jan", revenue: 690000 },
  { month: "Feb", revenue: 750000 },
  { month: "Mar", revenue: 842500 },
];

export const requestsChartData = [
  { day: "Mon", requests: 8, fulfilled: 6 },
  { day: "Tue", requests: 12, fulfilled: 10 },
  { day: "Wed", requests: 6, fulfilled: 5 },
  { day: "Thu", requests: 15, fulfilled: 11 },
  { day: "Fri", requests: 10, fulfilled: 9 },
  { day: "Sat", requests: 4, fulfilled: 3 },
  { day: "Sun", requests: 3, fulfilled: 2 },
];
