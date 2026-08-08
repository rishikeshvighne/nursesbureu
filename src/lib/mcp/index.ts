import { auth, defineMcp } from "@lovable.dev/mcp-js";
import listCareRequests from "./tools/list-care-requests";
import getCareRequest from "./tools/get-care-request";
import createCareRequest from "./tools/create-care-request";
import listBookings from "./tools/list-bookings";
import getMyProfile from "./tools/get-my-profile";

const projectRef = import.meta.env.VITE_SUPABASE_PROJECT_ID ?? "project-ref-unset";

export default defineMcp({
  name: "nurses-bureau-pune",
  title: "Nurses Bureau Pune",
  version: "0.1.0",
  instructions:
    "Tools for Nurses Bureau Pune, a home-nursing care marketplace. Use `get_my_profile` to see who the caller is, `list_care_requests` and `get_care_request` to review care requests, `list_bookings` for scheduled shifts, and `create_care_request` to raise a new request. All data is scoped to the signed-in user's permissions.",
  auth: auth.oauth.issuer({
    issuer: `https://${projectRef}.supabase.co/auth/v1`,
    acceptedAudiences: "authenticated",
  }),
  tools: [getMyProfile, listCareRequests, getCareRequest, createCareRequest, listBookings],
});
