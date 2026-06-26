import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { getStoredUser, clearAuth } from "@/lib/auth";
import {
  LayoutDashboard, Briefcase, Users, BookOpen, MessageSquare,
  Bell, Award, Map, Bot, User, LogOut, Layers, FileText, Star
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/jobs", label: "Jobs", icon: Briefcase },
  { href: "/marketplace", label: "Talent", icon: Users },
  { href: "/courses", label: "Learning", icon: BookOpen },
  { href: "/applications", label: "Applications", icon: FileText },
  { href: "/my-courses", label: "My Courses", icon: Layers },
  { href: "/messages", label: "Messages", icon: MessageSquare },
  { href: "/notifications", label: "Notifications", icon: Bell },
  { href: "/badges", label: "Badges", icon: Award },
  { href: "/roadmap", label: "Career Map", icon: Map },
  { href: "/ai-coach", label: "AI Coach", icon: Bot },
];

export function Sidebar() {
  const [location, navigate] = useLocation();
  const user = getStoredUser();

  function handleLogout() {
    clearAuth();
    navigate("/");
  }

  return (
    <aside className="flex flex-col w-64 min-h-screen bg-sidebar text-sidebar-foreground border-r border-sidebar-border shrink-0">
      <div className="px-6 py-5 border-b border-sidebar-border">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <Star className="w-4 h-4 text-primary-foreground" />
          </div>
          <span className="font-bold text-base text-sidebar-foreground">SkillMatch</span>
          <span className="text-xs font-medium text-primary bg-primary/15 px-1.5 py-0.5 rounded">Africa</span>
        </Link>
      </div>

      <nav className="flex-1 py-4 px-3 space-y-0.5 overflow-y-auto">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = location === href || location.startsWith(href + "/");
          return (
            <Link
              key={href}
              href={href}
              data-testid={`nav-link-${label.toLowerCase().replace(/\s/g, "-")}`}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150",
                active
                  ? "bg-sidebar-primary text-sidebar-primary-foreground"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground"
              )}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="px-3 pb-4 border-t border-sidebar-border pt-4 space-y-2">
        <Link
          href={`/profile/${user?.id ?? 1}`}
          className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-sidebar-accent transition-colors"
        >
          <Avatar className="w-8 h-8">
            <AvatarFallback className="bg-primary text-primary-foreground text-xs font-bold">
              {user?.fullName?.slice(0, 2).toUpperCase() ?? "U"}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-sidebar-foreground truncate">{user?.fullName ?? "User"}</p>
            <p className="text-xs text-sidebar-foreground/50 capitalize">{user?.accountType?.replace("_", " ") ?? "Member"}</p>
          </div>
        </Link>
        <button
          onClick={handleLogout}
          data-testid="button-logout"
          className="flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm text-sidebar-foreground/60 hover:bg-sidebar-accent hover:text-sidebar-foreground transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
