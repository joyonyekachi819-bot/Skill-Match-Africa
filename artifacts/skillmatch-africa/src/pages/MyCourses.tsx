import { Link } from "wouter";
import { useGetMyCourses, useUpdateCourseProgress, getGetMyCoursesQueryKey } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { BookOpen, CheckCircle, TrendingUp } from "lucide-react";

export default function MyCourses() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: enrollments, isLoading } = useGetMyCourses();
  const updateProgressMutation = useUpdateCourseProgress();

  function handleUpdateProgress(courseId: number, progress: number) {
    updateProgressMutation.mutate({ courseId, data: { progress } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetMyCoursesQueryKey() });
        if (progress >= 100) toast({ title: "Course completed!" });
      },
    });
  }

  return (
    <AppLayout>
      <div className="p-8 max-w-4xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold mb-1">My Courses</h1>
          <p className="text-muted-foreground text-sm">Track your learning journey</p>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Card key={i}><CardContent className="p-5"><Skeleton className="h-24 w-full" /></CardContent></Card>
            ))}
          </div>
        ) : !enrollments || enrollments.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="font-medium">No courses yet</p>
            <p className="text-sm mt-1 mb-4">Enroll in a course to start learning</p>
            <Link href="/courses"><Button className="bg-primary text-primary-foreground">Browse Courses</Button></Link>
          </div>
        ) : (
          <div className="space-y-4">
            {enrollments.map(enrollment => (
              <Card key={enrollment.id} data-testid={`card-enrollment-${enrollment.id}`}>
                <CardContent className="p-5">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-secondary/10 flex items-center justify-center shrink-0">
                      {enrollment.progress >= 100 ? (
                        <CheckCircle className="w-6 h-6 text-green-500" />
                      ) : (
                        <BookOpen className="w-6 h-6 text-secondary" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-sm">{enrollment.courseTitle}</h3>
                        {enrollment.progress >= 100 && (
                          <Badge className="text-xs bg-green-100 text-green-700 border-green-200">Completed</Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mb-3">
                        Enrolled {new Date(enrollment.enrolledAt).toLocaleDateString()}
                        {enrollment.completedAt && ` • Completed ${new Date(enrollment.completedAt).toLocaleDateString()}`}
                      </p>

                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-muted-foreground flex items-center gap-1">
                            <TrendingUp className="w-3 h-3" /> Progress
                          </span>
                          <span className="font-semibold text-primary">{enrollment.progress}%</span>
                        </div>
                        <Progress value={enrollment.progress} className="h-2" />
                      </div>

                      {enrollment.progress < 100 && (
                        <div className="flex gap-2 mt-3">
                          {[25, 50, 75, 100].map(pct => (
                            <button
                              key={pct}
                              onClick={() => handleUpdateProgress(enrollment.courseId, pct)}
                              disabled={enrollment.progress >= pct || updateProgressMutation.isPending}
                              data-testid={`button-progress-${enrollment.courseId}-${pct}`}
                              className="text-xs px-2.5 py-1 rounded-full border border-border hover:border-primary hover:text-primary transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                              {pct}%
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                    <Link href={`/courses/${enrollment.courseId}`}>
                      <Button variant="outline" size="sm" className="shrink-0">View Course</Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
