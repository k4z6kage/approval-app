<![CDATA[
"use client";

import { useEffect, useState } from "react";
import { MobileHeader } from "@/components/MobileHeader";
import { BottomNavigation } from "@/components/BottomNavigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, Users, CheckCircle, TrendingUp } from "lucide-react";
import { eventService } from "@/services/eventService";
import { participantService } from "@/services/participantService";

export default function AnalyticsPage() {
  const [stats, setStats] = useState({
    totalEvents: 0,
    totalParticipants: 0,
    totalCheckedIn: 0,
    checkInRate: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, []);

  async function loadAnalytics() {
    try {
      setLoading(true);
      const events = await eventService.getEvents();
      
      let totalParticipants = 0;
      let totalCheckedIn = 0;

      for (const event of events) {
        const eventStats = await participantService.getParticipantStats(event.id);
        totalParticipants += eventStats.total;
        totalCheckedIn += eventStats.checkedIn;
      }

      setStats({
        totalEvents: events.length,
        totalParticipants,
        totalCheckedIn,
        checkInRate: totalParticipants > 0 ? Math.round((totalCheckedIn / totalParticipants) * 100) : 0,
      });
    } catch (error) {
      console.error("Error loading analytics:", error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-background pb-20">
      <MobileHeader title="Laporan & Analitik" />

      <div className="p-4 space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              Statistik Keseluruhan
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  <span className="text-xs">Total Event</span>
                </div>
                <div className="text-2xl font-heading font-bold">{stats.totalEvents}</div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Users className="h-4 w-4" />
                  <span className="text-xs">Total Peserta</span>
                </div>
                <div className="text-2xl font-heading font-bold">{stats.totalParticipants}</div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <CheckCircle className="h-4 w-4" />
                  <span className="text-xs">Total Check-in</span>
                </div>
                <div className="text-2xl font-heading font-bold text-accent">{stats.totalCheckedIn}</div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <TrendingUp className="h-4 w-4" />
                  <span className="text-xs">Check-in Rate</span>
                </div>
                <div className="text-2xl font-heading font-bold text-primary">{stats.checkInRate}%</div>
              </div>
            </div>

            <div className="pt-4 border-t">
              <div className="w-full bg-muted rounded-full h-3 overflow-hidden">
                <div 
                  className="h-full bg-primary rounded-full transition-all"
                  style={{ width: `${stats.checkInRate}%` }}
                />
              </div>
              <p className="text-xs text-muted-foreground text-center mt-2">
                Tingkat kehadiran keseluruhan
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Performa Event</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8 text-muted-foreground">
              <TrendingUp className="h-12 w-12 mx-auto mb-3" />
              <p>Grafik dan analisis detail akan ditampilkan di sini</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <BottomNavigation />
    </div>
  );
}
</![CDATA[>>