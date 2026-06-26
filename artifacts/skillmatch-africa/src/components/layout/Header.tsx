import { Link, useLocation } from "wouter";
import { Menu, Bell, Star, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { getStoredUser, clearAuth } from "@/lib/auth";
import { useListNotifications } from "@workspace/api-client-react";

const ROUTE_LABELS: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/jobs": "Job Opportunities",
  "/marketplace": "Talent Marketplace",
  "/courses": "Learning Hub",
  "/applications": "My Applications",
  "/my-courses": "My Courses",
  "/messages": "Messages",
  "/notifications": "Notifications",
  "/badges": "Achievements",
  "/roadmap": "Career Journey",
  "/ai-coach": "AI Career Coach",
  "/profile/edit": "Edit Profile",
  "/jobs/post": "Post a Job",
};

interface HeaderProps {
  onMenuClick: () => void;
}

export function Header({ onMenuClick }: HeaderProps) {
  const user = getStoredUser();
  const [location, navigate] = useLocation();
  const { data: notifications } = useListNotifications();

  const pageLabel = Object.entries(ROUTE_LABELS).find(([route]) =>
    location === route || location.startsWith(route + "/")
  )?.[1] ?? "SkillMatch Africa";

  const unreadCount = notifications?.filter(n => !n.isRead).length ?? 0;

  function handleLogout() {
    clearAuth();
    navigate("/");
  }

  return (
    <header className="h-14 border-b border-border bg-card/80 backdrop-blur-sm flex items-center px-4 gap-3 shrink-0 z-10 sticky top-0">
      {/* Mobile hamburger */}
      <Button
        variant="ghost"
        size="icon"
        className="md:hidden h-8 w-8 shrink-0"
        onClick={onMenuClick}
      >
        <Menu className="w-5 h-5" />
      </Button>

      {/* Mobile logo */}
      <Link href="/dashboard" className="md:hidden flex items-center gap-1.5">
        <div className="w-6 h-6 rounded-md bg-primary flex items-center justify-center">
          <Star className="w-3 h-3 text-primary-foreground" />
        </div>
        <span className="font-bold text-sm">SkillMatch</span>
      </Link>

      {/* Page title — desktop */}
      <div className="hidden md:flex items-center gap-2 text-sm min-w-0">
        <span className="font-semibold text-foreground truncate">{pageLabel}</span>
      </div>

      <div className="ml-auto flex items-center gap-1">
        {/* Notification bell */}
        <Link href="/notifications">
          <Button variant="ghost" size="icon" className="h-8 w-8 relative" data-testid="button-notifications">
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-primary text-primary-foreground text-[9px] font-bold rounded-full flex items-center justify-center">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </Button>
        </Link>

        {/* User menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 px-2 gap-1.5" data-testid="button-user-menu">
              <Avatar className="w-6 h-6">
                <AvatarFallback className="bg-primary text-primary-foreground text-[10px] font-bold">
                  {user?.fullName?.slice(0, 2).toUpperCase() ?? "U"}
                </AvatarFallback>
              </Avatar>
              <span className="hidden sm:block text-sm font-medium max-w-24 truncate">
                {user?.fullName?.split(" ")[0] ?? "User"}
              </span>
              <ChevronDown className="w-3 h-3 text-muted-foreground hidden sm:block" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem asChild>
              <Link href={`/profile/${user?.id ?? 1}`}>View Profile</Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/profile/edit">Edit Profile</Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href={`/passport/${user?.id ?? 1}`}>Skill Passport</Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout} className="text-destructive focus:text-destructive">
              Sign Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
