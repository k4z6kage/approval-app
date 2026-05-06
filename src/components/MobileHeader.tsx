<![CDATA[
import { Bell, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface MobileHeaderProps {
  title: string;
  showBack?: boolean;
  showMenu?: boolean;
  showNotifications?: boolean;
  onMenuClick?: () => void;
}

export function MobileHeader({ 
  title, 
  showMenu = true,
  showNotifications = true,
  onMenuClick 
}: MobileHeaderProps) {
  return (
    <header className="sticky top-0 z-40 bg-card border-b border-border pt-safe">
      <div className="flex items-center justify-between px-4 h-14">
        <div className="flex items-center gap-3">
          {showMenu && (
            <Button 
              variant="ghost" 
              size="icon"
              onClick={onMenuClick}
              className="h-9 w-9"
            >
              <Menu className="h-5 w-5" />
            </Button>
          )}
          <h1 className="text-lg font-heading font-semibold">{title}</h1>
        </div>
        
        <div className="flex items-center gap-2">
          {showNotifications && (
            <Button variant="ghost" size="icon" className="h-9 w-9 relative">
              <Bell className="h-5 w-5" />
              <span className="absolute top-1.5 right-1.5 h-2 w-2 bg-accent rounded-full"></span>
            </Button>
          )}
          <Avatar className="h-8 w-8">
            <AvatarImage src="" alt="User" />
            <AvatarFallback className="bg-primary text-primary-foreground text-xs">
              EO
            </AvatarFallback>
          </Avatar>
        </div>
      </div>
    </header>
  );
}
</![CDATA[>>