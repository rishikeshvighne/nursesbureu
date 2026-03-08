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

// ============ NURSE CHECKINS ============

export function useNurseCheckins(caregiverId?: string) {
  return useQuery({
    queryKey: ["nurse_checkins", caregiverId],
    queryFn: async () => {
      let query = supabase.from("nurse_checkins").select("*, bookings(*)").order("created_at", { ascending: false });
      if (caregiverId) query = query.eq("caregiver_id", caregiverId);
      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
    enabled: !!caregiverId,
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
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!userId,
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
      toast({ title: "Profile updated" });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });
}
