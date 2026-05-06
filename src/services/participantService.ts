<![CDATA[
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type Participant = Database["public"]["Tables"]["participants"]["Row"];
type ParticipantInsert = Database["public"]["Tables"]["participants"]["Insert"];

export const participantService = {
  async getEventParticipants(eventId: string) {
    const { data, error } = await supabase
      .from("participants")
      .select(`
        *,
        tickets(*),
        check_ins:tickets(check_ins(*))
      `)
      .eq("event_id", eventId)
      .order("registration_date", { ascending: false });

    console.log("Query getEventParticipants:", { data, error });
    if (error) throw error;
    return data || [];
  },

  async registerParticipant(participant: ParticipantInsert) {
    const { data, error } = await supabase
      .from("participants")
      .insert(participant)
      .select()
      .single();

    console.log("Query registerParticipant:", { data, error });
    if (error) throw error;

    if (data) {
      const ticketNumber = `TIK-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
      const qrCode = `${data.event_id}-${data.id}-${ticketNumber}`;

      const { data: ticket, error: ticketError } = await supabase
        .from("tickets")
        .insert({
          participant_id: data.id,
          event_id: data.event_id,
          qr_code: qrCode,
          ticket_number: ticketNumber,
        })
        .select()
        .single();

      console.log("Query createTicket:", { ticket, ticketError });
      if (ticketError) throw ticketError;

      return { participant: data, ticket };
    }

    return { participant: data, ticket: null };
  },

  async getParticipantStats(eventId: string) {
    const { data: participants, error: pError } = await supabase
      .from("participants")
      .select("status")
      .eq("event_id", eventId);

    const { data: checkIns, error: cError } = await supabase
      .from("check_ins")
      .select("id")
      .eq("event_id", eventId);

    console.log("Query getParticipantStats:", { participants, checkIns, pError, cError });
    
    if (pError) throw pError;
    if (cError) throw cError;

    const total = participants?.length || 0;
    const checkedIn = checkIns?.length || 0;
    const registered = participants?.filter(p => p.status === "registered").length || 0;
    const cancelled = participants?.filter(p => p.status === "cancelled").length || 0;

    return {
      total,
      checkedIn,
      registered,
      cancelled,
      checkInRate: total > 0 ? Math.round((checkedIn / total) * 100) : 0,
    };
  },
};
</![CDATA[>>