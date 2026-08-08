import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseForUser } from "../supabase";

export default defineTool({
  name: "create_care_request",
  title: "Create care request",
  description: "Create a new home-care request for the signed-in family user.",
  inputSchema: {
    service_category: z.string().describe("Type of care, e.g. elderly care, post-surgical nursing."),
    start_date: z.string().describe("Care start date in YYYY-MM-DD format."),
    care_duration: z.string().describe("How long care is needed, e.g. 2 weeks, ongoing."),
    frequency: z.string().optional().describe("How often care is needed, e.g. daily, weekdays."),
    qualitative_needs: z.string().optional().describe("Free-text description of the patient's needs."),
    patient_age: z.number().int().optional().describe("Patient age in years."),
    patient_gender: z.string().optional().describe("Patient gender."),
    contact_name: z.string().optional().describe("Contact person name."),
    contact_phone: z.string().optional().describe("Contact phone number."),
    contact_email: z.string().optional().describe("Contact email address."),
  },
  annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
  handler: async (input, ctx) => {
    if (!ctx.isAuthenticated()) {
      return { content: [{ type: "text", text: "Not authenticated" }], isError: true };
    }
    const { data, error } = await supabaseForUser(ctx)
      .from("care_requests")
      .insert({ ...input, family_user_id: ctx.getUserId()! })
      .select()
      .single();
    if (error) return { content: [{ type: "text", text: error.message }], isError: true };
    return {
      content: [{ type: "text", text: JSON.stringify(data) }],
      structuredContent: { request: data },
    };
  },
});
