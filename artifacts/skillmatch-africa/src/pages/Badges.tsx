import { useListBadges, useGetUserBadges, getGetUserBadgesQueryKey } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getStoredUser } from "@/lib/auth";
import { Award, Lock } from "lucide-react";
import { cn } from "@/lib/utils";

const TIER_CONFIG: Record<string, { label: string; bg: string; border: string; text: string }> = {
  bronze: { label: "Bronze", bg: "bg-amber-50", border: "border-amber-200", text: "text-amber-700" },
  silver: { label: "Silver", bg: "bg-gray-50", border: "border-gray-300", text: "text-gray-600" },
  gold: { label: "Gold", bg: "bg-yellow-50", border: "border-yellow-300", text: "text-yellow-700" },
  platinum: { label: "Platinum", bg: "bg-purple-50", border: "border-purple-200", text: "text-purple-700" },
};

export default function Badges() {
  const user = getStoredUser();
  const userId = user?.id ?? 1;

  const { data: allBadges, isLoading: badgesLoading } = useListBadges();
  const { data: userBadges } = useGetUserBadges(userId, { query: { queryKey: getGetUserBadgesQueryKey(userId) } });

  const earnedBadgeIds = new Set(userBadges?.map((b: { badgeId: number }) => b.badgeId) ?? []);
  const earnedCount = earnedBadgeIds.size;
  const totalCount = allBadges?.length ?? 0;

  return (
    <AppLayout>
      <div className="p-8 max-w-4xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold mb-1">Badges & Achievements</h1>
          <p className="text-muted-foreground text-sm">Collect badges as you grow your career</p>
        </div>

        {/* Progress */}
        <Card className="mb-6 border-primary/20 bg-primary/5">
          <CardContent className="p-5 flex items-center gap-6">
            <div className="w-16 h-16 rounded-full bg-primary/10 border-2 border-primary/30 flex items-center justify-center">
              <Award className="w-7 h-7 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{earnedCount} / {totalCount}</p>
              <p className="text-sm text-muted-foreground">Badges earned</p>
            </div>
          </CardContent>
        </Card>

        {/* My Badges */}
        {userBadges && userBadges.length > 0 && (
          <div className="mb-8">
            <h2 className="font-bold text-lg mb-4">My Badges</h2>
            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
              {(userBadges as Array<{ badgeId: number; name: string; description: string; icon: string; tier: string; earnedAt: string }>).map(badge => {
                const tierCfg = TIER_CONFIG[badge.tier] ?? TIER_CONFIG.bronze;
                return (
                  <Card key={badge.badgeId} className={cn("border", tierCfg.bg, tierCfg.border)} data-testid={`card-earned-badge-${badge.badgeId}`}>
                    <CardContent className="p-4 text-center">
                      <div className="text-4xl mb-2">{badge.icon}</div>
                      <p className={cn("font-bold text-sm mb-1", tierCfg.text)}>{badge.name}</p>
                      <p className="text-xs text-muted-foreground mb-2">{badge.description}</p>
                      <Badge className={cn("text-xs border", tierCfg.bg, tierCfg.border, tierCfg.text)}>
                        {tierCfg.label}
                      </Badge>
                      <p className="text-xs text-muted-foreground mt-2">Earned {new Date(badge.earnedAt).toLocaleDateString()}</p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        )}

        {/* All Badges */}
        <div>
          <h2 className="font-bold text-lg mb-4">All Badges</h2>
          {badgesLoading ? (
            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <Card key={i}><CardContent className="p-4"><Skeleton className="h-32 w-full" /></CardContent></Card>
              ))}
            </div>
          ) : !allBadges || allBadges.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <Award className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p className="font-medium">No badges available yet</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
              {allBadges.map(badge => {
                const isEarned = earnedBadgeIds.has(badge.id);
                const tierCfg = TIER_CONFIG[badge.tier] ?? TIER_CONFIG.bronze;
                return (
                  <Card
                    key={badge.id}
                    data-testid={`card-badge-${badge.id}`}
                    className={cn(
                      "border transition-all",
                      isEarned ? cn(tierCfg.bg, tierCfg.border) : "opacity-60"
                    )}
                  >
                    <CardContent className="p-4 text-center">
                      <div className={cn("text-4xl mb-2", !isEarned ? "grayscale opacity-40" : "")}>{badge.icon}</div>
                      {!isEarned && <Lock className="w-4 h-4 text-muted-foreground mx-auto mb-1" />}
                      <p className={cn("font-bold text-sm mb-1", isEarned ? tierCfg.text : "text-muted-foreground")}>{badge.name}</p>
                      <p className="text-xs text-muted-foreground mb-2">{badge.description}</p>
                      <p className="text-xs text-muted-foreground italic">{badge.criteria}</p>
                      <Badge variant="outline" className={cn("text-xs mt-2", isEarned ? cn(tierCfg.text, tierCfg.border) : "")}>
                        {tierCfg.label}
                      </Badge>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
