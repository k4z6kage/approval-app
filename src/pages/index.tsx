<![CDATA[
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { MobileHeader } from "@/components/MobileHeader";
import { BottomNavigation } from "@/components/BottomNavigation";
import { EventCard } from "@/components/EventCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, TrendingUp, Users, Calendar, CheckCircle } from "lucide-react";
import { eventService } from "@/services/eventService";
import { participantService } from "@/services/participantService";

export default function Dashboard() {
  const router = useRouter();
  const [events, setEvents] = useState<any[]>([]);
  const [stats, setStats] = useState({
    totalEvents: 0,
    activeEvents: 0,
    totalParticipants: 0,
    checkInRate: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  async function loadDashboard() {
    try {
      setLoading(true);
      const eventsData = await eventService.getEvents();
      setEvents(eventsData.slice(0, 5));

      const activeEvents = eventsData.filter(e => e.status === "published" || e.status === "ongoing");
      
      let totalParticipants = 0;
      let totalCheckedIn = 0;

      for (const event of activeEvents) {
        const eventStats = await participantService.getParticipantStats(event.id);
        totalParticipants += eventStats.total;
        totalCheckedIn += eventStats.checkedIn;
      }

      setStats({
        totalEvents: eventsData.length,
        activeEvents: activeEvents.length,
        totalParticipants,
        checkInRate: totalParticipants > 0 ? Math.round((totalCheckedIn / totalParticipants) * 100) : 0,
      });
    } catch (error) {
      console.error("Error loading dashboard:", error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-background pb-20">
      <MobileHeader title="Dashboard" />
      
      <div className="p-4 space-y-6">
        <div className="grid grid-cols-2 gap-3">
          <Card className="bg-gradient-to-br from-primary to-primary/80 text-primary-foreground border-0">
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-2">
                <Calendar className="h-5 w-5 opacity-80" />
                <TrendingUp className="h-4 w-4" />
              </div>
              <div className="text-2xl font-heading font-bold">{stats.totalEvents}</div>
              <div className="text-xs opacity-90 font-medium">Total Event</div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-accent to-accent/80 text-accent-foreground border-0">
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-2">
                <Users className="h-5 w-5 opacity-80" />
                <TrendingUp className="h-4 w-4" />
              </div>
              <div className="text-2xl font-heading font-bold">{stats.totalParticipants}</div>
              <div className="text-xs opacity-90 font-medium">Total Peserta</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-2">
                <Calendar className="h-5 w-5 text-primary" />
              </div>
              <div className="text-2xl font-heading font-bold text-foreground">{stats.activeEvents}</div>
              <div className="text-xs text-muted-foreground font-medium">Event Aktif</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-2">
                <CheckCircle className="h-5 w-5 text-accent" />
              </div>
              <div className="text-2xl font-heading font-bold text-foreground">{stats.checkInRate}%</div>
              <div className="text-xs text-muted-foreground font-medium">Check-in Rate</div>
            </CardContent>
          </Card>
        </div>

        <div className="flex items-center justify-between">
          <h2 className="text-lg font-heading font-semibold">Event Terbaru</h2>
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => router.push("/events")}
          >
            Lihat Semua
          </Button>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <Card key={i} className="h-48 animate-pulse bg-muted" />
            ))}
          </div>
        ) : events.length > 0 ? (
          <div className="space-y-3">
            {events.map(event => (
              <EventCard
                key={event.id}
                event={event}
                onClick={() => router.push(`/events/${event.id}`)}
              />
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="p-8 text-center">
              <Calendar className="h-12 w-12 mx-auto mb-3 text-muted-foreground" />
              <p className="text-muted-foreground mb-4">Belum ada event</p>
              <Button onClick={() => router.push("/events/create")}>
                <Plus className="h-4 w-4 mr-2" />
                Buat Event Pertama
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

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