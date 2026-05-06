<![CDATA[
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { MobileHeader } from "@/components/MobileHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, Calendar, MapPin, Users, QrCode, Clock, TrendingUp } from "lucide-react";
import { eventService } from "@/services/eventService";
import { participantService } from "@/services/participantService";
import { format } from "date-fns";
import { id } from "date-fns/locale";

export default function EventDetailPage() {
  const router = useRouter();
  const { id: eventId } = router.query;
  const [event, setEvent] = useState<any>(null);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (eventId) {
      loadEventDetails();
    }
  }, [eventId]);

  async function loadEventDetails() {
    try {
      setLoading(true);
      const eventData = await eventService.getEventById(eventId as string);
      const statsData = await participantService.getParticipantStats(eventId as string);
      
      setEvent(eventData);
      setStats(statsData);
    } catch (error) {
      console.error("Error loading event:", error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <MobileHeader title="Detail Event" showNotifications={false} />
        <div className="p-4 space-y-4">
          <div className="h-48 animate-pulse bg-muted rounded-lg" />
          <div className="h-32 animate-pulse bg-muted rounded-lg" />
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-background">
        <MobileHeader title="Event Tidak Ditemukan" showNotifications={false} />
      </div>
    );
  }

  const statusColors = {
    draft: "bg-muted text-muted-foreground",
    published: "bg-primary text-primary-foreground",
    ongoing: "bg-accent text-accent-foreground",
    completed: "bg-secondary text-secondary-foreground",
    cancelled: "bg-destructive text-destructive-foreground",
  };

  return (
    <div className="min-h-screen bg-background pb-8">
      <MobileHeader title="Detail Event" showNotifications={false} />

      <div className="p-4 space-y-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.back()}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Kembali
        </Button>

        <Card>
          <div className="h-40 bg-gradient-to-br from-primary to-primary/70 relative">
            {event.banner_url ? (
              <img 
                src={event.banner_url} 
                alt={event.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center">
                <Calendar className="h-16 w-16 text-primary-foreground/30" />
              </div>
            )}
            <Badge 
              className={`absolute top-3 right-3 ${statusColors[event.status as keyof typeof statusColors]}`}
            >
              {event.status}
            </Badge>
          </div>
          
          <CardContent className="p-4 space-y-4">
            <h1 className="text-xl font-heading font-bold">{event.title}</h1>
            
            {event.description && (
              <p className="text-sm text-muted-foreground">{event.description}</p>
            )}

            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-3">
                <Calendar className="h-4 w-4 text-primary" />
                <span>
                  {format(new Date(event.start_date), "dd MMMM yyyy, HH:mm", { locale: id })}
                </span>
              </div>

              {event.location && (
                <div className="flex items-center gap-3">
                  <MapPin className="h-4 w-4 text-primary" />
                  <span>{event.location}</span>
                </div>
              )}

              {event.capacity && (
                <div className="flex items-center gap-3">
                  <Users className="h-4 w-4 text-primary" />
                  <span>Kapasitas: {event.capacity} orang</span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-3 gap-2 pt-4 border-t">
              <div className="text-center">
                <div className="text-2xl font-heading font-bold text-primary">{stats?.total || 0}</div>
                <div className="text-xs text-muted-foreground">Terdaftar</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-heading font-bold text-accent">{stats?.checkedIn || 0}</div>
                <div className="text-xs text-muted-foreground">Check-in</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-heading font-bold text-foreground">{stats?.checkInRate || 0}%</div>
                <div className="text-xs text-muted-foreground">Rate</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-2 gap-3">
          <Button 
            variant="outline" 
            className="w-full"
            onClick={() => router.push(`/participants?event=${eventId}`)}
          >
            <Users className="h-4 w-4 mr-2" />
            Peserta
          </Button>
          <Button 
            className="w-full"
            onClick={() => router.push(`/scan?event=${eventId}`)}
          >
            <QrCode className="h-4 w-4 mr-2" />
            Scan QR
          </Button>
        </div>

        <Button 
          variant="outline" 
          className="w-full"
          onClick={() => router.push(`/events/${eventId}/edit`)}
        >
          Edit Event
        </Button>
      </div>
    </div>
  );
}
</![CDATA[>>