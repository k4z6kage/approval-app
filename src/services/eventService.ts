<![CDATA[
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type Event = Database["public"]["Tables"]["events"]["Row"];
type EventInsert = Database["public"]["Tables"]["events"]["Insert"];
type EventUpdate = Database["public"]["Tables"]["events"]["Update"];

export const eventService = {
  async getEvents() {
    const { data, error } = await supabase
      .from("events")
      .select(`
        *,
        profiles!events_organizer_id_fkey(full_name, avatar_url)
      `)
      .order("start_date", { ascending: true });

    console.log("Query getEvents:", { data, error });
    if (error) throw error;
    return data || [];
  },

  async getEventById(id: string) {
    const { data, error } = await supabase
      .from("events")
      .select(`
        *,
        profiles!events_organizer_id_fkey(full_name, avatar_url),
        participants(count),
        check_ins(count)
      `)
      .eq("id", id)
      .single();

    console.log("Query getEventById:", { data, error });
    if (error) throw error;
    return data;
  },

  async createEvent(event: EventInsert) {
    const { data: session } = await supabase.auth.getSession();
    if (!session.session) throw new Error("User not authenticated");

    const { data, error } = await supabase
      .from("events")
      .insert({
        ...event,
        organizer_id: session.session.user.id,
      })
      .select()
      .single();

    console.log("Query createEvent:", { data, error });
    if (error) throw error;
    return data;
  },

  async updateEvent(id: string, updates: EventUpdate) {
    const { data, error } = await supabase
      .from("events")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    console.log("Query updateEvent:", { data, error });
    if (error) throw error;
    return data;
  },

  async deleteEvent(id: string) {
    const { error } = await supabase
      .from("events")
      .delete()
      .eq("id", id);

    console.log("Query deleteEvent:", { error });
    if (error) throw error;
  },

  async getMyEvents() {
    const { data: session } = await supabase.auth.getSession();
    if (!session.session) return [];

    const { data, error } = await supabase
      .from("events")
      .select("*")
      .eq("organizer_id", session.session.user.id)
      .order("created_at", { ascending: false });

    console.log("Query getMyEvents:", { data, error });
    if (error) throw error;
    return data || [];
  },
};
</![CDATA[>>