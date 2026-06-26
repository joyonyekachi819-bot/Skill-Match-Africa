import { useParams, Link } from "wouter";
import { useGetSkillPassport, getGetSkillPassportQueryKey } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { CheckCircle, Star, Award, MapPin, ArrowLeft, Share2 } from "lucide-react";

const TIER_COLORS: Record<string, string> = {
  bronze: "bg-amber-100 text-amber-800 border-amber-200",
  silver: "bg-gray-100 text-gray-800 border-gray-200",
  gold: "bg-yellow-100 text-yellow-800 border-yellow-200",
  platinum: "bg-purple-100 text-purple-800 border-purple-200",
};

export default function Passport() {
  const { userId } = useParams<{ userId: string }>();
  const id = parseInt(userId ?? "1", 10);

  const { data: passport, isLoading } = useGetSkillPassport(id, {
    query: { enabled: !!id, queryKey: getGetSkillPassportQueryKey(id) }
  });

  if (isLoading) return (
    <AppLayout><div className="p-8 max-w-3xl mx-auto"><Skeleton className="h-96 w-full" /></div></AppLayout>
  );

  if (!passport) return (
    <AppLayout><div className="p-8 text-center text-muted-foreground">Passport not found</div></AppLayout>
  );

  return (
    <AppLayout>
      <div className="p-8 max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <Link href={`/profile/${passport.userId}`}>
            <button className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
              <ArrowLeft className="w-4 h-4" /> Back to Profile
            </button>
          </Link>
          <Button variant="outline" size="sm" data-testid="button-share-passport">
            <Share2 className="w-4 h-4 mr-2" /> Share Passport
          </Button>
        </div>

        {/* Passport Card */}
        <div className="relative rounded-2xl overflow-hidden shadow-2xl bg-gradient-to-br from-sidebar via-sidebar to-secondary/80 text-white" data-testid="card-skill-passport">
          {/* Pattern overlay */}
          <div className="absolute inset-0 opacity-5">
            <div className="absolute inset-0" style={{ backgroundImage: "repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(255,255,255,0.5) 10px, rgba(255,255,255,0.5) 12px)" }} />
          </div>

          <div className="relative p-8">
            {/* Header */}
            <div className="flex items-start justify-between mb-8">
              <div>
                <p className="text-xs uppercase tracking-widest text-white/50 mb-1">SkillMatch Africa</p>
                <h2 className="text-xl font-bold font-serif">Skill Passport</h2>
              </div>
              <div className="text-right">
                <p className="text-xs text-white/50">Score</p>
                <p className="text-3xl font-bold text-primary">{passport.skillScore}</p>
              </div>
            </div>

            {/* Identity */}
            <div className="flex items-center gap-5 mb-8">
              <Avatar className="w-20 h-20 border-4 border-primary/40 shadow-xl">
                <AvatarFallback className="bg-primary text-primary-foreground text-2xl font-bold">
                  {passport.fullName.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div>
                <h3 className="text-2xl font-bold mb-1">{passport.fullName}</h3>
                <div className="flex items-center gap-2 text-white/70 text-sm">
                  <MapPin className="w-4 h-4" />{passport.country}
                </div>
                {passport.isVerified && (
                  <div className="flex items-center gap-1.5 mt-2 text-primary text-sm">
                    <CheckCircle className="w-4 h-4" /> Verified Professional
                  </div>
                )}
              </div>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-3 gap-4 mb-8 py-4 border-y border-white/10">
              <div className="text-center">
                <p className="text-2xl font-bold">{passport.skills?.length ?? 0}</p>
                <p className="text-xs text-white/60">Skills</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold">{passport.totalProjectsCompleted}</p>
                <p className="text-xs text-white/60">Projects</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold">{passport.avgRating ? passport.avgRating.toFixed(1) : "—"}</p>
                <p className="text-xs text-white/60">Avg Rating</p>
              </div>
            </div>

            {/* Skills */}
            {passport.skills && passport.skills.length > 0 && (
              <div className="mb-6">
                <p className="text-xs uppercase tracking-wider text-white/40 mb-3">Verified Skills</p>
                <div className="flex flex-wrap gap-2">
                  {passport.skills.map((skill: { id: number; name: string; category: string; level: string }) => (
                    <span key={skill.id} className="px-3 py-1 bg-white/10 text-white rounded-full text-sm border border-white/20">
                      {skill.name}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Badges */}
            {passport.badges && passport.badges.length > 0 && (
              <div className="mb-6">
                <p className="text-xs uppercase tracking-wider text-white/40 mb-3">Achievements</p>
                <div className="flex flex-wrap gap-2">
                  {passport.badges.map((badge: { badgeId: number; name: string; icon: string; tier: string }) => (
                    <span key={badge.badgeId} className={`px-3 py-1 rounded-full text-xs font-medium border ${TIER_COLORS[badge.tier] ?? ""}`}>
                      {badge.icon} {badge.name}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Footer */}
            <div className="flex items-center justify-between pt-4 border-t border-white/10">
              <div>
                <p className="text-xs text-white/40">Issued by</p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <Star className="w-3.5 h-3.5 text-primary" />
                  <p className="text-xs text-white/70 font-medium">SkillMatch Africa</p>
                </div>
              </div>
              <p className="text-xs text-white/30">Generated {new Date(passport.generatedAt).toLocaleDateString()}</p>
            </div>
          </div>
        </div>

        {/* Certifications */}
        {passport.certifications && passport.certifications.length > 0 && (
          <div className="mt-6">
            <h3 className="font-semibold mb-3 flex items-center gap-2"><Award className="w-4 h-4 text-primary" /> Certifications</h3>
            <div className="space-y-2">
              {(passport.certifications as Array<{ name: string; issuer: string; date: string }>).map((cert, i) => (
                <div key={i} className="flex items-center gap-3 p-3 bg-card border border-border rounded-lg">
                  <CheckCircle className="w-5 h-5 text-green-500 shrink-0" />
                  <div>
                    <p className="font-medium text-sm">{cert.name}</p>
                    <p className="text-xs text-muted-foreground">{cert.issuer} • {cert.date}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
