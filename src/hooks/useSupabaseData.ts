import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "@/hooks/use-toast";

// ============ AGENCIES ============

export function useAgencies() {
  return useQuery({
    queryKey: ["agencies"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("agencies")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useMyAgency() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["my_agency", user?.id],
    queryFn: async () => {
      if (!user) return null;
      const { data, error } = await supabase
        .from("agencies")
        .select("*")
        .eq("manager_user_id", user.id)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });
}

export function useUpdateAgencyStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase
        .from("agencies")
        .update({ status })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["agencies"] });
      toast({ title: "Agency status updated" });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });
}

// ============ AGENCY CONFIG ============

export function useAgencyConfig(agencyId?: string) {
  return useQuery({
    queryKey: ["agency_config", agencyId],
    queryFn: async () => {
      if (!agencyId) return null;
      const { data, error } = await supabase
        .from("agency_config")
        .select("*")
        .eq("agency_id", agencyId)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!agencyId,
  });
}

export function useUpsertAgencyConfig() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (configData: {
      agency_id: string;
      rate_card?: any;
      operating_hours?: any;
      auto_accept_enabled?: boolean;
    }) => {
      const { data: existing } = await supabase
        .from("agency_config")
        .select("id")
        .eq("agency_id", configData.agency_id)
        .maybeSingle();

      if (existing) {
        const { error } = await supabase
          .from("agency_config")
          .update(configData)
          .eq("agency_id", configData.agency_id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("agency_config")
          .insert(configData);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["agency_config"] });
      toast({ title: "Configuration saved" });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });
}

// ============ CARE REQUESTS ============

export function useCareRequests() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["care_requests", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("care_requests")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });
}

export function useCreateCareRequest() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (requestData: {
      service_category: string;
      care_duration: string;
      start_date: string;
      frequency?: string;
      time_preference?: string;
      patient_age?: number;
      patient_gender?: string;
      care_location?: any;
      contact_name: string;
      contact_phone: string;
      contact_email: string;
      required_skills?: any;
      language_preference?: any;
      qualitative_needs?: string;
    }) => {
      if (!user) throw new Error("Not authenticated");
      const { data, error } = await supabase
        .from("care_requests")
        .insert({
          ...requestData,
          family_user_id: user.id,
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["care_requests"] });
      toast({ title: "Care request submitted successfully!" });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });
}

// ============ BOOKINGS ============

export function useBookings() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["bookings", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("bookings")
        .select("*, agencies(legal_business_name), caregivers(full_name)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });
}

// ============ SUPPORT TICKETS ============

export function useSupportTickets() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["support_tickets", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("support_tickets")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });
}

export function useCreateSupportTicket() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (ticketData: {
      subject: string;
      description?: string;
      category: string;
      priority: string;
      booking_id?: string;
      agency_id?: string;
    }) => {
      if (!user) throw new Error("Not authenticated");
      const { data, error } = await supabase
        .from("support_tickets")
        .insert({ ...ticketData, user_id: user.id })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["support_tickets"] });
      toast({ title: "Support ticket created" });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });
}

export function useUpdateTicketStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase
        .from("support_tickets")
        .update({ status })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["support_tickets"] });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });
}

// ============ TICKET MESSAGES ============

export function useTicketMessages(ticketId?: string) {
  return useQuery({
    queryKey: ["ticket_messages", ticketId],
    queryFn: async () => {
      if (!ticketId) return [];
      const { data, error } = await supabase
        .from("support_ticket_messages")
        .select("*")
        .eq("ticket_id", ticketId)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return data;
    },
    enabled: !!ticketId,
  });
}

export function useCreateTicketMessage() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({ ticketId, message }: { ticketId: string; message: string }) => {
      if (!user) throw new Error("Not authenticated");
      const { error } = await supabase
        .from("support_ticket_messages")
        .insert({ ticket_id: ticketId, sender_user_id: user.id, message });
      if (error) throw error;
    },
    onSuccess: (_, { ticketId }) => {
      queryClient.invalidateQueries({ queryKey: ["ticket_messages", ticketId] });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });
}

// ============ CAREGIVERS ============

export function useCaregivers(agencyId?: string) {
  return useQuery({
    queryKey: ["caregivers", agencyId],
    queryFn: async () => {
      let query = supabase.from("caregivers").select("*").order("created_at", { ascending: false });
      if (agencyId) query = query.eq("agency_id", agencyId);
      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
  });
}

// ============ PAYMENTS ============

export function usePayments() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["payments", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("payments")
        .select("*, bookings(care_request_id), agencies(legal_business_name)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });
}

// ============ RATINGS ============

export function useRatings() {
  return useQuery({
    queryKey: ["ratings"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("ratings")
        .select("*, caregivers(full_name), agencies(legal_business_name)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useCreateRating() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (ratingData: {
      booking_id: string;
      caregiver_id?: string;
      agency_id?: string;
      rating: number;
      review_text?: string;
    }) => {
      if (!user) throw new Error("Not authenticated");
      const { data, error } = await supabase
        .from("ratings")
        .insert({ ...ratingData, reviewer_user_id: user.id })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ratings"] });
      toast({ title: "Rating submitted" });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });
}

// ============ MY CAREGIVER (for nurse role) ============

export function useMyCaregiver() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["my_caregiver", user?.id],
    queryFn: async () => {
      if (!user) return null;
      const { data, error } = await supabase
        .from("caregivers")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });
}

// ============ NURSE BOOKINGS (assigned to caregiver) ============

export function useNurseBookings(caregiverId?: string) {
  return useQuery({
    queryKey: ["nurse_bookings", caregiverId],
    queryFn: async () => {
      if (!caregiverId) return [];
      const { data, error } = await supabase
        .from("bookings")
        .select("*, care_requests(contact_name, care_location, service_category), agencies(legal_business_name)")
        .eq("caregiver_id", caregiverId)
        .order("shift_start", { ascending: true });
      if (error) throw error;
      return data;
    },
    enabled: !!caregiverId,
  });
}

// ============ NURSE CHECKINS ============

export function useNurseCheckins(caregiverId?: string) {
  return useQuery({
    queryKey: ["nurse_checkins", caregiverId],
    queryFn: async () => {
      if (!caregiverId) return [];
      const { data, error } = await supabase
        .from("nurse_checkins")
        .select("*, bookings(*, care_requests(contact_name, care_location))")
        .eq("caregiver_id", caregiverId)
        .order("check_in_time", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!caregiverId,
  });
}

export function useCreateCheckin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (checkinData: {
      caregiver_id: string;
      booking_id: string;
      location_lat?: number;
      location_lng?: number;
      notes?: string;
    }) => {
      const { data, error } = await supabase
        .from("nurse_checkins")
        .insert(checkinData)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["nurse_checkins"] });
      toast({ title: "Checked in successfully" });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });
}

export function useUpdateCheckin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: { check_out_time?: string; notes?: string } }) => {
      const { error } = await supabase
        .from("nurse_checkins")
        .update(updates)
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["nurse_checkins"] });
      toast({ title: "Check-out recorded" });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });
}

// ============ CAREGIVER CREDENTIALS ============

export function useCaregiverCredentials(caregiverId?: string) {
  return useQuery({
    queryKey: ["caregiver_credentials", caregiverId],
    queryFn: async () => {
      if (!caregiverId) return [];
      const { data, error } = await supabase
        .from("caregiver_credentials")
        .select("*")
        .eq("caregiver_id", caregiverId)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!caregiverId,
  });
}

export function useCreateCredential() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (credData: {
      caregiver_id: string;
      credential_type: string;
      document_name: string;
      document_url?: string;
      issue_date?: string;
      expiry_date?: string;
    }) => {
      const { data, error } = await supabase
        .from("caregiver_credentials")
        .insert(credData)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["caregiver_credentials"] });
      toast({ title: "Credential uploaded" });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });
}

export function useDeleteCredential() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("caregiver_credentials")
        .delete()
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["caregiver_credentials"] });
      toast({ title: "Credential removed" });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });
}

export function useUpdateCaregiver() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Record<string, any> }) => {
      const { error } = await supabase
        .from("caregivers")
        .update(updates)
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my_caregiver"] });
      queryClient.invalidateQueries({ queryKey: ["caregivers"] });
      toast({ title: "Profile updated" });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });
}

// ============ ADMIN KPI ============

export function useAdminKPIs() {
  return useQuery({
    queryKey: ["admin_kpis"],
    queryFn: async () => {
      const [requests, agencies, bookings, payments] = await Promise.all([
        supabase.from("care_requests").select("id, status, created_at"),
        supabase.from("agencies").select("id, status"),
        supabase.from("bookings").select("id, status, total_cost"),
        supabase.from("payments").select("id, amount, payment_status, created_at"),
      ]);

      const newRequests = requests.data?.filter(r => r.status === 'pending').length || 0;
      const pendingVetting = agencies.data?.filter(a => a.status === 'pending').length || 0;
      const activeBookings = bookings.data?.filter(b => ['confirmed', 'in_progress'].includes(b.status)).length || 0;
      
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const revenueMTD = payments.data
        ?.filter(p => p.payment_status === 'completed' && new Date(p.created_at) >= startOfMonth)
        .reduce((sum, p) => sum + Number(p.amount), 0) || 0;

      return {
        newRequests,
        pendingVetting,
        activeBookings,
        revenueMTD,
        totalRequests: requests.data?.length || 0,
        totalAgencies: agencies.data?.length || 0,
      };
    },
  });
}

// ============ PROFILES ============

export function useProfile(userId?: string) {
  return useQuery({
    queryKey: ["profile", userId],
    queryFn: async () => {
      if (!userId) return null;
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("user_id", userId)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!userId,
  });
}

export function useAllProfiles() {
  return useQuery({
    queryKey: ["all_profiles"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useAllUserRoles() {
  return useQuery({
    queryKey: ["all_user_roles"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("user_roles")
        .select("*");
      if (error) throw error;
      return data;
    },
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ userId, updates }: { userId: string; updates: { full_name?: string; phone?: string; avatar_url?: string } }) => {
      const { error } = await supabase
        .from("profiles")
        .update(updates)
        .eq("user_id", userId);
      if (error) throw error;
    },
    onSuccess: (_, { userId }) => {
      queryClient.invalidateQueries({ queryKey: ["profile", userId] });
      queryClient.invalidateQueries({ queryKey: ["all_profiles"] });
      toast({ title: "Profile updated" });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });
}

// ============ UPDATE AGENCY ============

export function useUpdateAgency() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: { service_area?: any; [key: string]: any } }) => {
      const { error } = await supabase
        .from("agencies")
        .update(updates)
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["agencies"] });
      queryClient.invalidateQueries({ queryKey: ["my_agency"] });
      toast({ title: "Agency updated" });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });
}

// ============ UPDATE CARE REQUEST STATUS ============

export function useUpdateCareRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Record<string, any> }) => {
      const { error } = await supabase
        .from("care_requests")
        .update(updates)
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["care_requests"] });
      toast({ title: "Care request updated" });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });
}
