import { useParams, Link } from "wouter";
import { useGetCourse, useEnrollCourse, getGetCourseQueryKey, getGetMyCoursesQueryKey } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Star, Users, Clock, BookOpen, CheckCircle } from "lucide-react";
import { useState } from "react";

export default function CourseDetail() {
  const { courseId } = useParams<{ courseId: string }>();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const id = parseInt(courseId ?? "0", 10);
  const [enrolled, setEnrolled] = useState(false);

  const { data: course, isLoading } = useGetCourse(id, { query: { enabled: !!id, queryKey: getGetCourseQueryKey(id) } });
  const enrollMutation = useEnrollCourse();

  function handleEnroll() {
    enrollMutation.mutate({ courseId: id, data: {} }, {
      onSuccess: () => {
        setEnrolled(true);
        queryClient.invalidateQueries({ queryKey: getGetMyCoursesQueryKey() });
        toast({ title: "Enrolled!", description: "You've been successfully enrolled in this course." });
      },
      onError: () => toast({ title: "Enrollment failed", variant: "destructive" }),
    });
  }

  if (isLoading) return (
    <AppLayout><div className="p-8 max-w-4xl mx-auto"><Skeleton className="h-96 w-full" /></div></AppLayout>
  );

  if (!course) return (
    <AppLayout><div className="p-8 text-center text-muted-foreground">Course not found</div></AppLayout>
  );

  return (
    <AppLayout>
      <div className="p-8 max-w-4xl mx-auto">
        <Link href="/courses">
          <button className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6">
            <ArrowLeft className="w-4 h-4" /> Back to Courses
          </button>
        </Link>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="h-48 bg-gradient-to-br from-secondary/20 to-primary/10 rounded-xl flex items-center justify-center mb-6">
              <BookOpen className="w-16 h-16 text-secondary/50" />
            </div>
            <div className="flex flex-wrap gap-2 mb-4">
              <Badge variant="secondary" className="capitalize">{course.level}</Badge>
              <Badge variant="secondary">{course.category}</Badge>
              {course.isFree && <Badge className="bg-green-100 text-green-700 border-green-200">Free</Badge>}
            </div>
            <h1 className="text-2xl font-bold mb-3" data-testid="text-course-title">{course.title}</h1>
            <p className="text-muted-foreground leading-relaxed mb-6">{course.description}</p>

            <div className="grid grid-cols-3 gap-4 p-4 bg-muted/30 rounded-xl mb-6">
              {course.rating && (
                <div className="text-center">
                  <div className="flex justify-center mb-1">
                    <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
                  </div>
                  <p className="font-semibold">{course.rating.toFixed(1)}</p>
                  <p className="text-xs text-muted-foreground">Rating</p>
                </div>
              )}
              <div className="text-center">
                <div className="flex justify-center mb-1"><Users className="w-5 h-5 text-muted-foreground" /></div>
                <p className="font-semibold">{course.enrollmentCount}</p>
                <p className="text-xs text-muted-foreground">Enrolled</p>
              </div>
              {course.duration && (
                <div className="text-center">
                  <div className="flex justify-center mb-1"><Clock className="w-5 h-5 text-muted-foreground" /></div>
                  <p className="font-semibold">{course.duration}</p>
                  <p className="text-xs text-muted-foreground">Duration</p>
                </div>
              )}
            </div>

            {course.tags && course.tags.length > 0 && (
              <div>
                <h3 className="font-semibold mb-3">Topics Covered</h3>
                <div className="flex flex-wrap gap-2">
                  {course.tags.map(tag => (
                    <span key={tag} className="px-3 py-1 bg-muted rounded-full text-sm">{tag}</span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div>
            <Card className="sticky top-6">
              <CardContent className="p-5">
                <div className="text-center mb-4">
                  <p className="text-2xl font-bold text-primary">{course.isFree ? "Free" : "Paid"}</p>
                  {course.instructor && <p className="text-sm text-muted-foreground mt-1">by {course.instructor}</p>}
                </div>

                {enrolled ? (
                  <div className="text-center p-4 bg-green-50 rounded-lg border border-green-200">
                    <CheckCircle className="w-8 h-8 text-green-600 mx-auto mb-2" />
                    <p className="font-semibold text-green-700 text-sm">You're enrolled!</p>
                    <Link href="/my-courses">
                      <Button variant="outline" size="sm" className="mt-3">Go to My Courses</Button>
                    </Link>
                  </div>
                ) : (
                  <Button
                    onClick={handleEnroll}
                    disabled={enrollMutation.isPending}
                    className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                    data-testid="button-enroll"
                  >
                    {enrollMutation.isPending ? "Enrolling..." : `Enroll${course.isFree ? " for Free" : ""}`}
                  </Button>
                )}

                <div className="mt-4 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Level</span>
                    <span className="font-medium capitalize">{course.level}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Category</span>
                    <span className="font-medium">{course.category}</span>
                  </div>
                  {course.duration && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Duration</span>
                      <span className="font-medium">{course.duration}</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
