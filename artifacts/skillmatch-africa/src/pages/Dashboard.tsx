import { Link } from "wouter";
import { useGetDashboardStats, useGetRecommendedJobs, useGetRecommendedCourses, getGetDashboardStatsQueryKey } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { getStoredUser } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Briefcase, BookOpen, Star, Bell, MessageSquare, Award, FileText, MapPin, ArrowRight, TrendingUp, Clock } from "lucide-react";

export default function Dashboard() {
  const user = getStoredUser();
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats();
  const { data: recommendedJobs } = useGetRecommendedJobs();
  const { data: recommendedCourses } = useGetRecommendedCourses();

  const statCards = stats ? [
    { label: "Profile Complete", value: `${stats.profileCompletion}%`, icon: TrendingUp, color: "text-primary", href: "/profile/edit" },
    { label: "Jobs Applied", value: stats.jobsApplied, icon: Briefcase, color: "text-accent", href: "/applications" },
    { label: "Saved Jobs", value: stats.savedJobs, icon: Star, color: "text-amber-500", href: "/jobs" },
    { label: "Courses Enrolled", value: stats.coursesEnrolled, icon: BookOpen, color: "text-secondary", href: "/my-courses" },
    { label: "Badges Earned", value: stats.badgesEarned, icon: Award, color: "text-purple-500", href: "/badges" },
    { label: "Skill Score", value: stats.skillScore, icon: Star, color: "text-primary", href: `/passport/${user?.id ?? 1}` },
  ] : [];

  return (
    <AppLayout>
      <div className="p-8 max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold mb-1">
            Good day, <span className="text-primary">{user?.fullName?.split(" ")[0] ?? "there"}</span>
          </h1>
          <p className="text-muted-foreground text-sm">Here's what's happening with your career today.</p>
        </div>

        {/* Profile Completion */}
        {stats && stats.profileCompletion < 100 && (
          <Card className="mb-6 border-primary/20 bg-primary/5">
            <CardContent className="p-5 flex items-center gap-6">
              <div className="flex-1">
                <p className="font-semibold text-sm mb-1">Complete your profile to unlock all features</p>
                <Progress value={stats.profileCompletion} className="h-2 mb-1" />
                <p className="text-xs text-muted-foreground">{stats.profileCompletion}% complete</p>
              </div>
              <Link href="/profile/edit">
                <Button size="sm" variant="outline" className="shrink-0">Complete Profile</Button>
              </Link>
            </CardContent>
          </Card>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
          {statsLoading ? Array.from({ length: 6 }).map((_, i) => (
            <Card key={i}><CardContent className="p-4"><Skeleton className="h-16 w-full" /></CardContent></Card>
          )) : statCards.map(({ label, value, icon: Icon, color, href }) => (
            <Link key={label} href={href}>
              <Card className="hover:shadow-md transition-all cursor-pointer hover:-translate-y-0.5" data-testid={`stat-${label.toLowerCase().replace(/\s/g, "-")}`}>
                <CardContent className="p-4 text-center">
                  <Icon className={`w-5 h-5 mx-auto mb-2 ${color}`} />
                  <p className="text-2xl font-bold text-foreground">{value}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Recommended Jobs */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-lg">Recommended Jobs</h2>
              <Link href="/jobs"><Button variant="ghost" size="sm">View All <ArrowRight className="w-3 h-3 ml-1" /></Button></Link>
            </div>
            <div className="space-y-3">
              {recommendedJobs?.slice(0, 5).map(job => (
                <Link key={job.id} href={`/jobs/${job.id}`}>
                  <Card className="hover:shadow-sm transition-all cursor-pointer" data-testid={`card-recommended-job-${job.id}`}>
                    <CardContent className="p-4 flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                        <Briefcase className="w-5 h-5 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm line-clamp-1">{job.title}</p>
                        <p className="text-xs text-muted-foreground">{job.postedByName} · {job.country}</p>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <Badge variant="secondary" className="text-xs capitalize">{job.type.replace("_", " ")}</Badge>
                        {job.budget && <span className="text-xs text-primary font-medium">{job.budget}</span>}
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              )) ?? <Skeleton className="h-20 w-full" />}
            </div>
          </div>

          {/* Right column */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <Card>
              <CardHeader className="pb-3"><CardTitle className="text-base">Quick Actions</CardTitle></CardHeader>
              <CardContent className="space-y-2 pt-0">
                {[
                  { href: "/jobs", label: "Browse Jobs", icon: Briefcase },
                  { href: "/ai-coach", label: "Talk to AI Coach", icon: Star },
                  { href: `/passport/${user?.id ?? 1}`, label: "View Skill Passport", icon: Award },
                  { href: "/roadmap", label: "Career Journey Map", icon: MapPin },
                  { href: "/messages", label: "Messages", icon: MessageSquare },
                ].map(({ href, label, icon: Icon }) => (
                  <Link key={label} href={href}>
                    <button className="w-full flex items-center gap-3 p-2.5 rounded-lg hover:bg-muted/60 transition-colors text-left" data-testid={`quick-action-${label.toLowerCase().replace(/\s/g, "-")}`}>
                      <Icon className="w-4 h-4 text-primary shrink-0" />
                      <span className="text-sm font-medium">{label}</span>
                      <ArrowRight className="w-3 h-3 ml-auto text-muted-foreground" />
                    </button>
                  </Link>
                ))}
              </CardContent>
            </Card>

            {/* Recommended Courses */}
            <Card>
              <CardHeader className="pb-3 flex flex-row items-center justify-between">
                <CardTitle className="text-base">Courses For You</CardTitle>
                <Link href="/courses"><Button variant="ghost" size="sm" className="text-xs">All</Button></Link>
              </CardHeader>
              <CardContent className="space-y-3 pt-0">
                {recommendedCourses?.slice(0, 3).map(course => (
                  <Link key={course.id} href={`/courses/${course.id}`}>
                    <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/40 cursor-pointer" data-testid={`card-recommended-course-${course.id}`}>
                      <div className="w-9 h-9 rounded-lg bg-secondary/10 flex items-center justify-center shrink-0">
                        <BookOpen className="w-4 h-4 text-secondary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium line-clamp-1">{course.title}</p>
                        <p className="text-xs text-muted-foreground">{course.category} · {course.level}</p>
                      </div>
                      {course.isFree && <Badge className="text-xs bg-green-100 text-green-700 border-green-200 shrink-0">Free</Badge>}
                    </div>
                  </Link>
                )) ?? <Skeleton className="h-16 w-full" />}
              </CardContent>
            </Card>

            {/* Recent Activity */}
            {stats?.recentActivity && stats.recentActivity.length > 0 && (
              <Card>
                <CardHeader className="pb-3"><CardTitle className="text-base">Recent Activity</CardTitle></CardHeader>
                <CardContent className="space-y-3 pt-0">
                  {stats.recentActivity.slice(0, 3).map(activity => (
                    <div key={activity.id} className="flex items-start gap-3">
                      <Clock className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
                      <div>
                        <p className="text-xs text-foreground/80">{activity.description}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{new Date(activity.createdAt).toLocaleDateString()}</p>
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
