import { Link } from "wouter";
import { useGetDashboardStats, useGetRecommendedJobs, useGetRecommendedCourses } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { getStoredUser } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Briefcase, BookOpen, Star, Award, FileText, MapPin,
  ArrowRight, TrendingUp, Clock, Users, Bot, ChevronRight,
  CheckCircle2, Zap
} from "lucide-react";

function StatCard({
  label, value, icon: Icon, color, bg, href
}: {
  label: string; value: string | number; icon: React.ElementType;
  color: string; bg: string; href: string;
}) {
  return (
    <Link href={href}>
      <Card className="hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer group">
        <CardContent className="p-4 flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center shrink-0`}>
            <Icon className={`w-5 h-5 ${color}`} />
          </div>
          <div className="min-w-0">
            <p className="text-xl font-bold text-foreground leading-none">{value}</p>
            <p className="text-xs text-muted-foreground mt-1 leading-tight">{label}</p>
          </div>
          <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/40 ml-auto group-hover:text-muted-foreground transition-colors shrink-0" />
        </CardContent>
      </Card>
    </Link>
  );
}

export default function Dashboard() {
  const user = getStoredUser();
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats();
  const { data: recommendedJobs } = useGetRecommendedJobs();
  const { data: recommendedCourses } = useGetRecommendedCourses();

  const greeting = (() => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 17) return "Good afternoon";
    return "Good evening";
  })();

  return (
    <AppLayout>
      <div className="p-6 max-w-7xl mx-auto space-y-6">

        {/* Welcome banner */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold">
              {greeting}, <span className="text-primary">{user?.fullName?.split(" ")[0] ?? "there"}</span> 👋
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">Here's your career snapshot for today.</p>
          </div>
          <div className="hidden sm:flex items-center gap-2">
            <Link href="/ai-coach">
              <Button size="sm" className="bg-primary text-primary-foreground gap-1.5">
                <Bot className="w-3.5 h-3.5" /> AI Coach
              </Button>
            </Link>
            <Link href="/jobs">
              <Button size="sm" variant="outline" className="gap-1.5">
                <Briefcase className="w-3.5 h-3.5" /> Browse Jobs
              </Button>
            </Link>
          </div>
        </div>

        {/* Profile completion banner */}
        {stats && stats.profileCompletion < 100 && (
          <Card className="border-primary/20 bg-gradient-to-r from-primary/5 to-transparent">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                <Zap className="w-4 h-4 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold leading-tight">Complete your profile to unlock all features</p>
                <div className="flex items-center gap-2 mt-2">
                  <Progress value={stats.profileCompletion} className="h-1.5 flex-1" />
                  <span className="text-xs text-muted-foreground font-medium shrink-0">{stats.profileCompletion}%</span>
                </div>
              </div>
              <Link href="/profile/edit">
                <Button size="sm" variant="outline" className="shrink-0 text-xs h-8">Complete Profile</Button>
              </Link>
            </CardContent>
          </Card>
        )}

        {/* Stats row */}
        {statsLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <Card key={i}><CardContent className="p-4"><Skeleton className="h-14 w-full" /></CardContent></Card>
            ))}
          </div>
        ) : stats ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            <StatCard label="Profile Complete" value={`${stats.profileCompletion}%`} icon={TrendingUp} color="text-primary" bg="bg-primary/10" href="/profile/edit" />
            <StatCard label="Skill Score" value={stats.skillScore} icon={Star} color="text-amber-500" bg="bg-amber-50" href={`/passport/${user?.id ?? 1}`} />
            <StatCard label="Jobs Applied" value={stats.jobsApplied} icon={Briefcase} color="text-blue-500" bg="bg-blue-50" href="/applications" />
            <StatCard label="Courses Enrolled" value={stats.coursesEnrolled} icon={BookOpen} color="text-emerald-600" bg="bg-emerald-50" href="/my-courses" />
            <StatCard label="Badges Earned" value={stats.badgesEarned} icon={Award} color="text-purple-500" bg="bg-purple-50" href="/badges" />
          </div>
        ) : null}

        {/* Main content: 2/3 + 1/3 */}
        <div className="grid lg:grid-cols-3 gap-5">

          {/* Left column — Recommended Jobs */}
          <div className="lg:col-span-2 space-y-4">
            <Card>
              <CardHeader className="px-5 pt-5 pb-3 flex flex-row items-center justify-between">
                <CardTitle className="text-base font-semibold">Recommended Jobs</CardTitle>
                <Link href="/jobs">
                  <Button variant="ghost" size="sm" className="text-xs h-7 gap-1 text-primary hover:text-primary">
                    View all <ArrowRight className="w-3 h-3" />
                  </Button>
                </Link>
              </CardHeader>
              <CardContent className="px-5 pb-5 space-y-2">
                {!recommendedJobs ? (
                  Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)
                ) : recommendedJobs.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground text-sm">
                    <Briefcase className="w-8 h-8 mx-auto mb-2 opacity-25" />
                    No recommendations yet. Complete your profile!
                  </div>
                ) : recommendedJobs.slice(0, 5).map(job => (
                  <Link key={job.id} href={`/jobs/${job.id}`}>
                    <div
                      className="flex items-center gap-3 p-3 rounded-xl hover:bg-muted/50 transition-colors cursor-pointer group"
                      data-testid={`card-recommended-job-${job.id}`}
                    >
                      <div className="w-10 h-10 rounded-xl bg-primary/8 border border-primary/12 flex items-center justify-center shrink-0">
                        <Briefcase className="w-4.5 h-4.5 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm truncate group-hover:text-primary transition-colors">{job.title}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{job.postedByName ?? "Company"} · {job.country}</p>
                      </div>
                      <div className="shrink-0 flex flex-col items-end gap-1">
                        <Badge variant="secondary" className="text-[10px] h-5 capitalize">
                          {job.type.replace("_", " ")}
                        </Badge>
                        {job.budget && <span className="text-[10px] text-primary font-semibold">{job.budget}</span>}
                      </div>
                    </div>
                  </Link>
                ))}
              </CardContent>
            </Card>

            {/* Career Journey + AI Coach — side by side below jobs */}
            <div className="grid sm:grid-cols-2 gap-4">
              <Link href="/roadmap">
                <Card className="hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer h-full">
                  <CardContent className="p-5">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
                        <MapPin className="w-5 h-5 text-emerald-600" />
                      </div>
                      <div>
                        <p className="font-semibold text-sm">Career Journey</p>
                        <p className="text-xs text-muted-foreground">Your roadmap</p>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground mb-3">Track milestones from where you are to your career goal.</p>
                    <div className="flex items-center gap-2">
                      <Progress value={stats?.profileCompletion ?? 40} className="h-1.5 flex-1" />
                      <span className="text-xs font-semibold text-emerald-600">{stats?.profileCompletion ?? 40}%</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">View your journey →</p>
                  </CardContent>
                </Card>
              </Link>

              <Link href="/ai-coach">
                <Card className="hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer h-full bg-gradient-to-br from-primary/5 to-transparent border-primary/10">
                  <CardContent className="p-5">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                        <Bot className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-semibold text-sm">AI Career Coach</p>
                        <p className="text-xs text-muted-foreground">Powered by AI</p>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground mb-3">Get personalized career advice, CV tips, and interview prep.</p>
                    <div className="flex flex-wrap gap-1.5">
                      {["Career advice", "CV tips", "Interview prep"].map(t => (
                        <span key={t} className="text-[10px] px-2 py-0.5 bg-primary/8 text-primary rounded-full border border-primary/15">{t}</span>
                      ))}
                    </div>
                    <p className="text-xs text-primary font-medium mt-3">Start a session →</p>
                  </CardContent>
                </Card>
              </Link>
            </div>
          </div>

          {/* Right column */}
          <div className="space-y-4">
            {/* Quick Actions */}
            <Card>
              <CardHeader className="px-5 pt-5 pb-3">
                <CardTitle className="text-sm font-semibold">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="px-3 pb-4 space-y-0.5">
                {[
                  { href: `/passport/${user?.id ?? 1}`, label: "View Skill Passport", icon: Star, color: "text-amber-500" },
                  { href: "/applications", label: "My Applications", icon: FileText, color: "text-blue-500" },
                  { href: "/marketplace", label: "Browse Talent", icon: Users, color: "text-violet-500" },
                  { href: "/badges", label: "My Badges", icon: Award, color: "text-purple-500" },
                ].map(({ href, label, icon: Icon, color }) => (
                  <Link key={label} href={href}>
                    <button
                      className="w-full flex items-center gap-3 px-2 py-2.5 rounded-lg hover:bg-muted/60 transition-colors text-left"
                      data-testid={`quick-action-${label.toLowerCase().replace(/\s/g, "-")}`}
                    >
                      <Icon className={`w-4 h-4 ${color} shrink-0`} />
                      <span className="text-sm font-medium flex-1">{label}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-muted-foreground/50" />
                    </button>
                  </Link>
                ))}
              </CardContent>
            </Card>

            {/* Recommended Courses */}
            <Card>
              <CardHeader className="px-5 pt-5 pb-3 flex flex-row items-center justify-between">
                <CardTitle className="text-sm font-semibold">Courses For You</CardTitle>
                <Link href="/courses">
                  <Button variant="ghost" size="sm" className="text-xs h-7 gap-1 text-primary hover:text-primary">
                    All <ArrowRight className="w-3 h-3" />
                  </Button>
                </Link>
              </CardHeader>
              <CardContent className="px-3 pb-4 space-y-1">
                {!recommendedCourses ? (
                  Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-14 w-full" />)
                ) : recommendedCourses.slice(0, 4).map(course => (
                  <Link key={course.id} href={`/courses/${course.id}`}>
                    <div
                      className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 cursor-pointer group"
                      data-testid={`card-recommended-course-${course.id}`}
                    >
                      <div className="w-9 h-9 rounded-lg bg-emerald-50 flex items-center justify-center shrink-0">
                        <BookOpen className="w-4 h-4 text-emerald-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold line-clamp-1 group-hover:text-primary transition-colors">{course.title}</p>
                        <p className="text-[10px] text-muted-foreground mt-0.5 capitalize">{course.category} · {course.level}</p>
                      </div>
                      {course.isFree && (
                        <Badge className="text-[10px] h-4 px-1.5 bg-emerald-100 text-emerald-700 border-emerald-200 shrink-0">Free</Badge>
                      )}
                    </div>
                  </Link>
                ))}
              </CardContent>
            </Card>

            {/* Recent Activity */}
            {stats?.recentActivity && stats.recentActivity.length > 0 && (
              <Card>
                <CardHeader className="px-5 pt-5 pb-3">
                  <CardTitle className="text-sm font-semibold">Recent Activity</CardTitle>
                </CardHeader>
                <CardContent className="px-5 pb-5 space-y-3">
                  {stats.recentActivity.slice(0, 3).map(activity => (
                    <div key={activity.id} className="flex items-start gap-3">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-foreground/80 leading-snug">{activity.description}</p>
                        <p className="text-[10px] text-muted-foreground mt-0.5 flex items-center gap-1">
                          <Clock className="w-3 h-3" />{new Date(activity.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
