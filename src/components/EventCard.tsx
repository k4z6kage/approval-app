<![CDATA[
import { Calendar, MapPin, Users } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { id } from "date-fns/locale";

interface EventCardProps {
  event: {
    id: string;
    title: string;
    location?: string | null;
    start_date: string;
    status: string;
    banner_url?: string | null;
  };
  participantCount?: number;
  onClick?: () => void;
}

const statusColors = {
  draft: "bg-muted text-muted-foreground",
  published: "bg-primary text-primary-foreground",
  ongoing: "bg-accent text-accent-foreground",
  completed: "bg-secondary text-secondary-foreground",
  cancelled: "bg-destructive text-destructive-foreground",
};

const statusLabels = {
  draft: "Draft",
  published: "Dipublikasikan",
  ongoing: "Berlangsung",
  completed: "Selesai",
  cancelled: "Dibatalkan",
};

export function EventCard({ event, participantCount = 0, onClick }: EventCardProps) {
  return (
    <Card 
      className="overflow-hidden cursor-pointer hover:shadow-lg transition-shadow"
      onClick={onClick}
    >
      <div className="h-32 bg-gradient-to-br from-primary to-primary/70 relative overflow-hidden">
        {event.banner_url ? (
          <img 
            src={event.banner_url} 
            alt={event.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <Calendar className="h-12 w-12 text-primary-foreground/30" />
          </div>
        )}
        <Badge 
          className={`absolute top-3 right-3 ${statusColors[event.status as keyof typeof statusColors]}`}
        >
          {statusLabels[event.status as keyof typeof statusLabels]}
        </Badge>
      </div>
      
      <CardContent className="p-4">
        <h3 className="font-heading font-semibold text-base mb-3 line-clamp-2">
          {event.title}
        </h3>
        
        <div className="space-y-2 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 flex-shrink-0" />
            <span className="truncate">
              {format(new Date(event.start_date), "dd MMMM yyyy, HH:mm", { locale: id })}
            </span>
          </div>
          
          {event.location && (
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 flex-shrink-0" />
              <span className="truncate">{event.location}</span>
            </div>
          )}
          
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 flex-shrink-0" />
            <span>{participantCount} Peserta</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
</![CDATA[>>