import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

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
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;

    // Verify the caller is authenticated
    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const token = authHeader.replace("Bearer ", "");
    const { data: claimsData, error: claimsError } = await userClient.auth.getClaims(token);
    if (claimsError || !claimsData?.claims) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Use service role for updates (payments table has no UPDATE RLS for regular users)
    const adminClient = createClient(supabaseUrl, serviceRoleKey);

    const { booking_id } = await req.json();

    if (booking_id) {
      // Calculate for a single booking
      const result = await calculateForBooking(adminClient, booking_id);
      return new Response(JSON.stringify(result), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Batch: calculate for all pending payments
    const { data: pendingPayments, error: fetchErr } = await adminClient
      .from("payments")
      .select("id, booking_id, amount, agency_id")
      .eq("payment_status", "pending")
      .or("platform_commission.is.null,platform_commission.eq.0");

    if (fetchErr) throw fetchErr;

    const results = [];
    for (const payment of pendingPayments || []) {
      const result = await calculateForPayment(adminClient, payment);
      results.push(result);
    }

    return new Response(JSON.stringify({
      processed: results.length,
      results,
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("calculate-payouts error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

async function calculateForBooking(client: any, bookingId: string) {
  const { data: payment, error } = await client
    .from("payments")
    .select("id, booking_id, amount, agency_id")
    .eq("booking_id", bookingId)
    .single();

  if (error || !payment) {
    return { booking_id: bookingId, error: "Payment not found" };
  }

  return calculateForPayment(client, payment);
}

async function calculateForPayment(client: any, payment: any) {
  // Fetch the agency's commission rate
  const { data: agency } = await client
    .from("agencies")
    .select("commission_rate")
    .eq("id", payment.agency_id)
    .single();

  const commissionRate = agency?.commission_rate ?? 15.0;
  const amount = payment.amount || 0;

  const platformCommission = Math.round((amount * commissionRate) / 100 * 100) / 100;
  const agencyPayout = Math.round((amount - platformCommission) * 100) / 100;

  const { error: updateErr } = await client
    .from("payments")
    .update({
      platform_commission: platformCommission,
      agency_payout: agencyPayout,
    })
    .eq("id", payment.id);

  if (updateErr) {
    return {
      payment_id: payment.id,
      booking_id: payment.booking_id,
      error: updateErr.message,
    };
  }

  return {
    payment_id: payment.id,
    booking_id: payment.booking_id,
    amount,
    commission_rate: commissionRate,
    platform_commission: platformCommission,
    agency_payout: agencyPayout,
  };
}
