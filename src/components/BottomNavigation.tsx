<![CDATA[
import Link from "next/link";
import { useRouter } from "next/router";
import { Calendar, Users, BarChart3, Settings, Home } from "lucide-react";

export function BottomNavigation() {
  const router = useRouter();
  
  const navItems = [
    { href: "/", icon: Home, label: "Beranda" },
    { href: "/events", icon: Calendar, label: "Event" },
    { href: "/participants", icon: Users, label: "Peserta" },
    { href: "/analytics", icon: BarChart3, label: "Laporan" },
    { href: "/settings", icon: Settings, label: "Pengaturan" },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-border pb-safe z-50">
      <div className="grid grid-cols-5 h-16">
        {navItems.map(({ href, icon: Icon, label }) => {
          const isActive = router.pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`flex flex-col items-center justify-center gap-1 transition-colors ${
                isActive 
                  ? "text-primary" 
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="text-xs font-medium">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
</![CDATA[>>