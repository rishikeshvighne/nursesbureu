import { supabase } from "@/integrations/supabase/client";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

export function useGenerateInvoice() {
  return useMutation({
    mutationFn: async (bookingId: string) => {
      const { data, error } = await supabase.functions.invoke("generate-invoice", {
        body: { booking_id: bookingId },
      });
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      toast.success(`Invoice ${data.invoice_number} generated`);
    },
    onError: (err: Error) => {
      toast.error(`Invoice generation failed: ${err.message}`);
    },
  });
}

export function useCalculatePayouts() {
  return useMutation({
    mutationFn: async (bookingId?: string) => {
      const { data, error } = await supabase.functions.invoke("calculate-payouts", {
        body: bookingId ? { booking_id: bookingId } : {},
      });
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      const count = data.processed ?? 1;
      toast.success(`Payouts calculated for ${count} payment(s)`);
    },
    onError: (err: Error) => {
      toast.error(`Payout calculation failed: ${err.message}`);
    },
  });
}

export function useBookingStatusNotification() {
  return useMutation({
    mutationFn: async ({
      bookingId,
      oldStatus,
      newStatus,
    }: {
      bookingId: string;
      oldStatus: string;
      newStatus: string;
    }) => {
      const { data, error } = await supabase.functions.invoke("booking-status-webhook", {
        body: {
          booking_id: bookingId,
          old_status: oldStatus,
          new_status: newStatus,
        },
      });
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      toast.success(`${data.notifications_sent} notification(s) sent`);
    },
    onError: (err: Error) => {
      toast.error(`Notification failed: ${err.message}`);
    },
  });
}
