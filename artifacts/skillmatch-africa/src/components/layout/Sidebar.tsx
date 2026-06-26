import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { getStoredUser, clearAuth } from "@/lib/auth";
import { useListNotifications, useListConversations } from "@workspace/api-client-react";
import {
  LayoutDashboard, Briefcase, Users, BookOpen, MessageSquare,
  Bell, Award, Map, Bot, LogOut, Layers, FileText, Star
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

const NAV_SECTIONS = [
  {
    label: "Main",
    items: [
      { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, badge: null as null | "messages" | "notifications" },
      { href: "/jobs", label: "Jobs", icon: Briefcase, badge: null },
      { href: "/marketplace", label: "Talent", icon: Users, badge: null },
      { href: "/courses", label: "Learning Hub", icon: BookOpen, badge: null },
    ],
  },
  {
    label: "Career",
    items: [
      { href: "/roadmap", label: "Career Journey", icon: Map, badge: null },
      { href: "/ai-coach", label: "AI Coach", icon: Bot, badge: null },
    ],
  },
  {
    label: "Activity",
    items: [
      { href: "/applications", label: "Applications", icon: FileText, badge: null },
      { href: "/my-courses", label: "My Courses", icon: Layers, badge: null },
      { href: "/messages", label: "Messages", icon: MessageSquare, badge: "messages" as const },
      { href: "/notifications", label: "Notifications", icon: Bell, badge: "notifications" as const },
      { href: "/badges", label: "Badges", icon: Award, badge: null },
    ],
  },
];

interface SidebarProps {
  onNavigate?: () => void;
}

export function Sidebar({ onNavigate }: SidebarProps) {
  const [location, navigate] = useLocation();
  const user = getStoredUser();
  const { data: notifications } = useListNotifications();
  const { data: conversations } = useListConversations();

  const unreadNotifications = notifications?.filter(n => !n.isRead).length ?? 0;
  const unreadMessages = conversations?.reduce((acc: number, c: { unreadCount?: number }) => acc + (c.unreadCount ?? 0), 0) ?? 0;

  function getBadgeCount(key: "messages" | "notifications" | null): number {
    if (key === "notifications") return unreadNotifications;
    if (key === "messages") return unreadMessages;
    return 0;
  }

  function handleLogout() {
    clearAuth();
    navigate("/");
  }

  return (
    <aside className="flex flex-col w-64 h-full bg-sidebar text-sidebar-foreground border-r border-sidebar-border shrink-0">
      {/* Logo */}
      <div className="px-5 py-4 border-b border-sidebar-border">
        <Link href="/dashboard" className="flex items-center gap-2.5" onClick={onNavigate}>
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shrink-0">
            <Star className="w-4 h-4 text-primary-foreground" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-sm text-sidebar-foreground leading-tight">SkillMatch</span>
              <span className="text-[10px] font-semibold text-primary bg-primary/15 px-1.5 py-0.5 rounded-full leading-tight">Africa</span>
            </div>
            <p className="text-[10px] text-sidebar-foreground/40 leading-tight mt-0.5">Career Platform</p>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-3 px-3 overflow-y-auto space-y-4">
        {NAV_SECTIONS.map(section => (
          <div key={section.label}>
            <p className="px-3 mb-1 text-[10px] font-semibold uppercase tracking-widest text-sidebar-foreground/35">
              {section.label}
            </p>
            <div className="space-y-0.5">
              {section.items.map(({ href, label, icon: Icon, badge }) => {
                const active = location === href || (href !== "/dashboard" && location.startsWith(href + "/"));
                const count = getBadgeCount(badge);

                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={onNavigate}
                    data-testid={`nav-link-${label.toLowerCase().replace(/\s/g, "-")}`}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-100",
                      active
                        ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-sm"
                        : "text-sidebar-foreground/65 hover:bg-sidebar-accent hover:text-sidebar-foreground"
                    )}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="flex-1 truncate">{label}</span>
                    {count > 0 && (
                      <span className={cn(
                        "text-[10px] font-bold min-w-4 h-4 rounded-full flex items-center justify-center px-1",
                        active ? "bg-white/20 text-sidebar-primary-foreground" : "bg-primary/15 text-primary"
                      )}>
                        {count > 9 ? "9+" : count}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* User section */}
      <div className="px-3 pb-3 border-t border-sidebar-border pt-3 space-y-0.5">
        <Link
          href={`/profile/${user?.id ?? 1}`}
          onClick={onNavigate}
          className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-sidebar-accent transition-colors"
        >
          <Avatar className="w-7 h-7 shrink-0">
            <AvatarFallback className="bg-primary/80 text-primary-foreground text-[10px] font-bold">
              {user?.fullName?.slice(0, 2).toUpperCase() ?? "U"}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-sidebar-foreground truncate leading-tight">{user?.fullName ?? "User"}</p>
            <p className="text-[10px] text-sidebar-foreground/45 capitalize leading-tight mt-0.5">
              {user?.accountType?.replace("_", " ") ?? "Member"}
            </p>
          </div>
        </Link>
        <button
          onClick={handleLogout}
          data-testid="button-logout"
          className="flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sidebar-foreground/50 hover:bg-sidebar-accent hover:text-sidebar-foreground transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span className="text-xs font-medium">Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
