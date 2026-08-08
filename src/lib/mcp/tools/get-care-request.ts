import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseForUser } from "../supabase";

export default defineTool({
  name: "get_care_request",
  title: "Get care request",
  description: "Fetch one care request by id, including its bookings.",
  inputSchema: { id: z.string().describe("Care request UUID.") },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ id }, ctx) => {
    if (!ctx.isAuthenticated()) {
      return { content: [{ type: "text", text: "Not authenticated" }], isError: true };
    }
    const supabase = supabaseForUser(ctx);
    const { data, error } = await supabase
      .from("care_requests")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) return { content: [{ type: "text", text: error.message }], isError: true };
    if (!data) return { content: [{ type: "text", text: "Care request not found" }], isError: true };
    const { data: bookings } = await supabase
      .from("bookings")
      .select("id,status,shift_start,shift_end,total_cost,agency_id,caregiver_id")
      .eq("care_request_id", id);
    const payload = { request: data, bookings: bookings ?? [] };
    return {
      content: [{ type: "text", text: JSON.stringify(payload) }],
      structuredContent: payload,
    };
  },
});
