import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

interface NotificationPayload {
  booking_id: string;
  old_status: string;
  new_status: string;
}

const STATUS_MESSAGES: Record<string, { title: string; body: string }> = {
  confirmed: {
    title: "Booking Confirmed",
    body: "Your booking has been confirmed. A caregiver will be assigned shortly.",
  },
  assigned: {
    title: "Caregiver Assigned",
    body: "A caregiver has been assigned to your booking.",
  },
  in_progress: {
    title: "Care Started",
    body: "Your caregiver has started the shift.",
  },
  completed: {
    title: "Booking Completed",
    body: "Your booking has been completed. Please rate your experience.",
  },
  cancelled: {
    title: "Booking Cancelled",
    body: "Your booking has been cancelled.",
  },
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

    // Verify the caller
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

    const adminClient = createClient(supabaseUrl, serviceRoleKey);

    const { booking_id, old_status, new_status }: NotificationPayload = await req.json();

    if (!booking_id || !new_status) {
      return new Response(JSON.stringify({ error: "booking_id and new_status are required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Fetch booking details
    const { data: booking, error: bookingErr } = await adminClient
      .from("bookings")
      .select("*, care_requests(*), agencies(*), caregivers(*)")
      .eq("id", booking_id)
      .single();

    if (bookingErr || !booking) {
      return new Response(JSON.stringify({ error: "Booking not found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const statusMsg = STATUS_MESSAGES[new_status] || {
      title: "Booking Updated",
      body: `Your booking status changed from ${old_status || "unknown"} to ${new_status}.`,
    };

    const notifications: Array<{ recipient: string; role: string; title: string; body: string }> = [];

    // Notify the family
    notifications.push({
      recipient: booking.family_user_id,
      role: "family",
      title: statusMsg.title,
      body: statusMsg.body,
    });

    // Notify the agency manager
    if (booking.agencies?.manager_user_id) {
      notifications.push({
        recipient: booking.agencies.manager_user_id,
        role: "agency",
        title: `Booking ${new_status}`,
        body: `Booking for ${booking.care_requests?.contact_name || "a patient"} is now ${new_status}.`,
      });
    }

    // Notify the caregiver
    if (booking.caregivers?.user_id) {
      notifications.push({
        recipient: booking.caregivers.user_id,
        role: "nurse",
        title: `Shift ${new_status}`,
        body: `Your assigned shift is now ${new_status}.`,
      });
    }

    // Store notifications in-app (using support_ticket_messages as a notification log is not ideal,
    // so we'll return the notification payloads for the client to handle via the NotificationContext)
    // When email domain is configured, this function can also send emails.

    console.log(`Booking ${booking_id}: ${old_status} → ${new_status}, notifying ${notifications.length} recipients`);

    return new Response(JSON.stringify({
      success: true,
      booking_id,
      old_status,
      new_status,
      notifications_sent: notifications.length,
      notifications,
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("booking-status-webhook error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
