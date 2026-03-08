import { useEffect } from "react";
import { useLocation } from "react-router-dom";

interface PageSEO {
  title: string;
  description: string;
  noindex?: boolean;
}

const seoConfig: Record<string, PageSEO> = {
  "/login": {
    title: "Sign In — NurseBureau",
    description: "Log in to NurseBureau to manage home nursing bookings, caregiver schedules, and healthcare services in Pune.",
  },
  "/signup": {
    title: "Create Account — NurseBureau",
    description: "Sign up for NurseBureau to book verified home nursing and caregiver services in Pune. Families, agencies, and nurses welcome.",
  },
  "/forgot-password": {
    title: "Forgot Password — NurseBureau",
    description: "Reset your NurseBureau account password. Enter your email to receive a password reset link.",
  },
  "/reset-password": {
    title: "Reset Password — NurseBureau",
    description: "Set a new password for your NurseBureau account.",
  },

  // Admin
  "/admin": {
    title: "Admin Dashboard — NurseBureau",
    description: "Monitor platform KPIs, revenue, active bookings, and pending agency vetting from the NurseBureau admin dashboard.",
    noindex: true,
  },
  "/admin/agencies": {
    title: "Agency Vetting — NurseBureau Admin",
    description: "Review and approve nursing agency registrations. Verify documents, service areas, and compliance for NurseBureau partners.",
    noindex: true,
  },
  "/admin/requests": {
    title: "Care Request Management — NurseBureau Admin",
    description: "Monitor all B2C care requests, AI-generated tags, and perform manual agency matching or conflict resolution.",
    noindex: true,
  },
  "/admin/help-desk": {
    title: "Help Desk — NurseBureau Admin",
    description: "Manage support tickets with SLA tracking, ticket assignment, priority-based routing, and communication threads.",
    noindex: true,
  },
  "/admin/finance": {
    title: "Financial Management — NurseBureau Admin",
    description: "Track payments, generate agency payouts with 12.5% commission deduction, and view monthly revenue summaries.",
    noindex: true,
  },
  "/admin/users": {
    title: "User Management — NurseBureau Admin",
    description: "Manage platform users including families, agency managers, and admin accounts. Suspend, activate, or review user profiles.",
    noindex: true,
  },
  "/admin/ai-management": {
    title: "AI Management — NurseBureau Admin",
    description: "Configure AI-powered matchmaking prompts and review Gemini-generated tags for care request processing.",
    noindex: true,
  },
  "/admin/settings": {
    title: "Platform Settings — NurseBureau Admin",
    description: "Configure platform-wide settings including notifications, branding, commission rates, and system preferences.",
    noindex: true,
  },

  // B2C Family
  "/family": {
    title: "Family Dashboard — NurseBureau",
    description: "View your active care bookings, upcoming shifts, and manage home nursing services for your family in Pune.",
    noindex: true,
  },
  "/family/new-request": {
    title: "Book a Caregiver — NurseBureau",
    description: "Submit a new care request for elderly care, post-surgery support, chronic illness management, or palliative care in Pune.",
  },
  "/family/my-requests": {
    title: "My Care Requests — NurseBureau",
    description: "Track the status of your home nursing requests from submission to caregiver matching and booking confirmation.",
    noindex: true,
  },
  "/family/care-team": {
    title: "My Care Team — NurseBureau",
    description: "View your assigned caregivers, their qualifications, ratings, and contact information for your home nursing bookings.",
    noindex: true,
  },
  "/family/billing": {
    title: "Billing & Payments — NurseBureau",
    description: "Review invoices, payment history, and manage billing for your home nursing services on NurseBureau.",
    noindex: true,
  },
  "/family/ratings": {
    title: "Ratings & Reviews — NurseBureau",
    description: "Rate and review your caregivers and nursing agencies. Help other families find quality home healthcare providers.",
    noindex: true,
  },
  "/family/support": {
    title: "Support — NurseBureau",
    description: "Create a support ticket for billing disputes, service quality issues, or scheduling concerns with NurseBureau.",
    noindex: true,
  },

  // B2B Agency
  "/agency": {
    title: "Agency Dashboard — NurseBureau",
    description: "Manage your nursing agency operations including staff, bookings, earnings, and fulfillment on NurseBureau.",
    noindex: true,
  },
  "/agency/staff": {
    title: "Staff Roster — NurseBureau Agency",
    description: "Manage your caregiver roster, view availability, qualifications, and performance ratings for your nursing staff.",
    noindex: true,
  },
  "/agency/calendar": {
    title: "Availability Calendar — NurseBureau Agency",
    description: "View and manage weekly caregiver availability and shift schedules for your nursing agency.",
    noindex: true,
  },
  "/agency/earnings": {
    title: "Earnings & Payouts — NurseBureau Agency",
    description: "Track agency earnings, completed bookings, commission deductions, and payout history on NurseBureau.",
    noindex: true,
  },
  "/agency/queue": {
    title: "Fulfillment Queue — NurseBureau Agency",
    description: "Review and respond to incoming care requests, assign caregivers, and manage booking fulfillment.",
    noindex: true,
  },
  "/agency/config": {
    title: "Agency Configuration — NurseBureau",
    description: "Configure your agency profile, service areas, pricing, operating hours, and notification preferences.",
    noindex: true,
  },
  "/agency/support": {
    title: "Agency Support — NurseBureau",
    description: "Create support tickets for roster issues, fulfillment disputes, or technical problems with NurseBureau.",
    noindex: true,
  },

  // Nurse
  "/nurse": {
    title: "Nurse Dashboard — NurseBureau",
    description: "View your shift schedule, upcoming bookings, and performance summary as a NurseBureau caregiver.",
    noindex: true,
  },
  "/nurse/profile": {
    title: "My Profile — NurseBureau Nurse",
    description: "Update your professional profile, qualifications, contact details, and specialization areas.",
    noindex: true,
  },
  "/nurse/shifts": {
    title: "My Shifts — NurseBureau Nurse",
    description: "View, accept, or decline shift offers. Track completed, upcoming, and pending shift assignments.",
    noindex: true,
  },
  "/nurse/credentials": {
    title: "Credentials — NurseBureau Nurse",
    description: "Upload and manage your nursing certifications, licenses, and professional credentials for verification.",
    noindex: true,
  },
  "/nurse/check-in": {
    title: "Check In/Out — NurseBureau Nurse",
    description: "Log your shift check-in and check-out times with GPS verification for active bookings.",
    noindex: true,
  },
  "/": {
    title: "NurseBureau — Professional Home Nursing & Caregiver Services in Pune",
    description: "Book verified home nursing caregivers in Pune for elderly care, post-surgery recovery, chronic illness management, palliative care & more. Trusted by 2,000+ families.",
  },
};

const defaultSEO: PageSEO = {
  title: "NurseBureau — Home Nursing Services in Pune",
  description: "NurseBureau connects families with verified home nursing agencies and caregivers in Pune.",
};

export default function SEOManager() {
  const location = useLocation();

  useEffect(() => {
    // Match exact path or strip dynamic segments
    const path = location.pathname;
    const config = seoConfig[path] || 
      (path.startsWith("/family/bookings/") ? { title: "Booking Details — NurseBureau", description: "View booking details, shift timeline, financial breakdown, and caregiver information.", noindex: true } : null) ||
      defaultSEO;

    document.title = config.title;

    // Meta description
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute("content", config.description);

    // OG tags
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute("content", config.title);
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute("content", config.description);

    // Robots
    const robots = document.querySelector('meta[name="robots"]');
    if (robots) {
      robots.setAttribute("content", config.noindex ? "noindex, nofollow" : "index, follow");
    }

    // Canonical
    const canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (canonical) {
      canonical.setAttribute("href", `https://nursebureau.in${path}`);
    }
  }, [location.pathname]);

  return null;
}
