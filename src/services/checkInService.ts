<![CDATA[
import { supabase } from "@/integrations/supabase/client";

export const checkInService = {
  async checkInParticipant(qrCode: string) {
    const { data: ticket, error: ticketError } = await supabase
      .from("tickets")
      .select("*, participants(*)")
      .eq("qr_code", qrCode)
      .single();

    console.log("Query findTicket:", { ticket, ticketError });
    if (ticketError) throw new Error("Tiket tidak valid");
    if (!ticket) throw new Error("Tiket tidak ditemukan");

    const { data: existingCheckIn } = await supabase
      .from("check_ins")
      .select("*")
      .eq("ticket_id", ticket.id)
      .maybeSingle();

    if (existingCheckIn) {
      throw new Error("Peserta sudah check-in");
    }

    const { data: session } = await supabase.auth.getSession();
    
    const { data: checkIn, error: checkInError } = await supabase
      .from("check_ins")
      .insert({
        ticket_id: ticket.id,
        event_id: ticket.event_id,
        checked_in_by: session.session?.user.id,
      })
      .select()
      .single();

    console.log("Query checkIn:", { checkIn, checkInError });
    if (checkInError) throw checkInError;

    await supabase
      .from("participants")
      .update({ status: "checked_in" })
      .eq("id", ticket.participant_id);

    return { checkIn, participant: ticket.participants };
  },

  async getCheckInHistory(eventId: string) {
    const { data, error } = await supabase
      .from("check_ins")
      .select(`
        *,
        tickets(
          participant_id,
          participants(name, email)
        )
      `)
      .eq("event_id", eventId)
      .order("checked_in_at", { ascending: false });

    console.log("Query getCheckInHistory:", { data, error });
    if (error) throw error;
    return data || [];
  },
};
</![CDATA[>>