<![CDATA[
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { MobileHeader } from "@/components/MobileHeader";
import { BottomNavigation } from "@/components/BottomNavigation";
import { EventCard } from "@/components/EventCard";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus } from "lucide-react";
import { eventService } from "@/services/eventService";

export default function EventsPage() {
  const router = useRouter();
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadEvents();
  }, []);

  async function loadEvents() {
    try {
      setLoading(true);
      const data = await eventService.getEvents();
      setEvents(data);
    } catch (error) {
      console.error("Error loading events:", error);
    } finally {
      setLoading(false);
    }
  }

  const filterEvents = (status: string) => {
    if (status === "all") return events;
    return events.filter(e => e.status === status);
  };

  const EventList = ({ status }: { status: string }) => {
    const filtered = filterEvents(status);
    
    if (loading) {
      return (
        <div className="space-y-3 p-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-48 animate-pulse bg-muted rounded-lg" />
          ))}
        </div>
      );
    }

    if (filtered.length === 0) {
      return (
        <div className="p-8 text-center text-muted-foreground">
          Tidak ada event
        </div>
      );
    }

    return (
      <div className="space-y-3 p-4">
        {filtered.map(event => (
          <EventCard
            key={event.id}
            event={event}
            onClick={() => router.push(`/events/${event.id}`)}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      <MobileHeader title="Event" />

      <Tabs defaultValue="all" className="w-full">
        <div className="sticky top-14 z-30 bg-background border-b border-border">
          <TabsList className="w-full rounded-none h-12 bg-transparent justify-start overflow-x-auto">
            <TabsTrigger value="all" className="rounded-none">Semua</TabsTrigger>
            <TabsTrigger value="published" className="rounded-none">Aktif</TabsTrigger>
            <TabsTrigger value="ongoing" className="rounded-none">Berlangsung</TabsTrigger>
            <TabsTrigger value="completed" className="rounded-none">Selesai</TabsTrigger>
            <TabsTrigger value="draft" className="rounded-none">Draft</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="all" className="mt-0">
          <EventList status="all" />
        </TabsContent>
        <TabsContent value="published" className="mt-0">
          <EventList status="published" />
        </TabsContent>
        <TabsContent value="ongoing" className="mt-0">
          <EventList status="ongoing" />
        </TabsContent>
        <TabsContent value="completed" className="mt-0">
          <EventList status="completed" />
        </TabsContent>
        <TabsContent value="draft" className="mt-0">
          <EventList status="draft" />
        </TabsContent>
      </Tabs>

      <Button
        size="lg"
        className="fixed bottom-20 right-4 h-14 w-14 rounded-full shadow-lg z-40"
        onClick={() => router.push("/events/create")}
      >
        <Plus className="h-6 w-6" />
      </Button>

      <BottomNavigation />
    </div>
  );
}
</![CDATA[>>