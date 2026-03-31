import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

function formatCurrency(amount: number): string {
  return `₹${amount.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-IN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function generateInvoiceHTML(booking: any, payment: any, agency: any, caregiver: any, careRequest: any): string {
  const invoiceNumber = `INV-${payment.id.slice(0, 8).toUpperCase()}`;
  const invoiceDate = formatDate(payment.created_at);
  const patientInfo = careRequest
    ? `${careRequest.contact_name} (${careRequest.service_category})`
    : "N/A";

  return `<!DOCTYPE html>
<html>
<head>
<style>
  body { font-family: 'Segoe UI', Arial, sans-serif; margin: 0; padding: 40px; color: #1a1a2e; }
  .invoice-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 40px; border-bottom: 3px solid #0f3460; padding-bottom: 20px; }
  .brand { font-size: 28px; font-weight: 700; color: #0f3460; }
  .brand-sub { font-size: 12px; color: #666; margin-top: 4px; }
  .invoice-meta { text-align: right; }
  .invoice-meta h2 { margin: 0; color: #e94560; font-size: 24px; }
  .invoice-meta p { margin: 4px 0; font-size: 13px; color: #555; }
  .parties { display: flex; justify-content: space-between; margin-bottom: 30px; }
  .party { width: 45%; }
  .party h4 { color: #0f3460; margin: 0 0 8px; font-size: 13px; text-transform: uppercase; letter-spacing: 1px; }
  .party p { margin: 2px 0; font-size: 14px; color: #333; }
  table { width: 100%; border-collapse: collapse; margin: 20px 0; }
  th { background: #0f3460; color: white; padding: 12px 16px; text-align: left; font-size: 13px; text-transform: uppercase; letter-spacing: 0.5px; }
  td { padding: 12px 16px; border-bottom: 1px solid #eee; font-size: 14px; }
  tr:nth-child(even) { background: #f8f9fa; }
  .totals { margin-left: auto; width: 320px; margin-top: 20px; }
  .totals table { margin: 0; }
  .totals td { padding: 8px 16px; }
  .totals tr:last-child { background: #0f3460; color: white; font-weight: 700; font-size: 16px; }
  .totals tr:last-child td { padding: 12px 16px; }
  .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #ddd; text-align: center; font-size: 12px; color: #888; }
  .status-badge { display: inline-block; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; }
  .status-completed { background: #d4edda; color: #155724; }
  .status-pending { background: #fff3cd; color: #856404; }
</style>
</head>
<body>
  <div class="invoice-header">
    <div>
      <div class="brand">NursesBureau</div>
      <div class="brand-sub">Professional Home Nursing Services</div>
    </div>
    <div class="invoice-meta">
      <h2>INVOICE</h2>
      <p><strong>Invoice #:</strong> ${invoiceNumber}</p>
      <p><strong>Date:</strong> ${invoiceDate}</p>
      <p><strong>Status:</strong> <span class="status-badge ${payment.payment_status === 'completed' ? 'status-completed' : 'status-pending'}">${payment.payment_status.toUpperCase()}</span></p>
    </div>
  </div>

  <div class="parties">
    <div class="party">
      <h4>Bill To</h4>
      <p><strong>${careRequest?.contact_name || "Family"}</strong></p>
      <p>${careRequest?.contact_email || ""}</p>
      <p>${careRequest?.contact_phone || ""}</p>
    </div>
    <div class="party">
      <h4>Service Provider</h4>
      <p><strong>${agency?.legal_business_name || "Agency"}</strong></p>
      <p>${agency?.email || ""}</p>
      <p>${agency?.phone || ""}</p>
    </div>
  </div>

  <table>
    <thead>
      <tr>
        <th>Description</th>
        <th>Caregiver</th>
        <th>Duration</th>
        <th style="text-align:right">Amount</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>
          ${careRequest?.service_category || "Nursing Service"}<br>
          <small style="color:#666">Patient: ${patientInfo}</small>
        </td>
        <td>${caregiver?.full_name || "Assigned Nurse"}<br><small style="color:#666">${caregiver?.designation || ""}</small></td>
        <td>${careRequest?.care_duration || "N/A"}<br><small style="color:#666">${careRequest?.frequency || ""}</small></td>
        <td style="text-align:right">${formatCurrency(payment.amount)}</td>
      </tr>
    </tbody>
  </table>

  <div class="totals">
    <table>
      <tr><td>Subtotal</td><td style="text-align:right">${formatCurrency(payment.amount)}</td></tr>
      <tr><td>Platform Fee</td><td style="text-align:right">${formatCurrency(payment.platform_commission || 0)}</td></tr>
      <tr><td>Agency Payout</td><td style="text-align:right">${formatCurrency(payment.agency_payout || 0)}</td></tr>
      <tr><td>Total Due</td><td style="text-align:right">${formatCurrency(payment.amount)}</td></tr>
    </table>
  </div>

  <div class="footer">
    <p>Thank you for choosing NursesBureau. For questions about this invoice, contact support.</p>
    <p>This is a computer-generated invoice and does not require a signature.</p>
  </div>
</body>
</html>`;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const token = authHeader.replace("Bearer ", "");
    const { data: claimsData, error: claimsError } = await supabase.auth.getClaims(token);
    if (claimsError || !claimsData?.claims) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { booking_id } = await req.json();
    if (!booking_id) {
      return new Response(JSON.stringify({ error: "booking_id is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Fetch booking with related data
    const { data: booking, error: bookingErr } = await supabase
      .from("bookings")
      .select("*")
      .eq("id", booking_id)
      .single();

    if (bookingErr || !booking) {
      return new Response(JSON.stringify({ error: "Booking not found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Fetch related data in parallel
    const [paymentRes, agencyRes, caregiverRes, careRequestRes] = await Promise.all([
      supabase.from("payments").select("*").eq("booking_id", booking_id).single(),
      supabase.from("agencies").select("*").eq("id", booking.agency_id).single(),
      booking.caregiver_id
        ? supabase.from("caregivers").select("*").eq("id", booking.caregiver_id).single()
        : Promise.resolve({ data: null }),
      supabase.from("care_requests").select("*").eq("id", booking.care_request_id).single(),
    ]);

    const payment = paymentRes.data;
    if (!payment) {
      return new Response(JSON.stringify({ error: "No payment record found for this booking" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const htmlContent = generateInvoiceHTML(
      booking,
      payment,
      agencyRes.data,
      caregiverRes.data,
      careRequestRes.data
    );

    return new Response(JSON.stringify({
      invoice_html: htmlContent,
      invoice_number: `INV-${payment.id.slice(0, 8).toUpperCase()}`,
      booking_id,
      amount: payment.amount,
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("generate-invoice error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
