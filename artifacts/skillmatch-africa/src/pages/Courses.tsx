import { useState } from "react";
import { Link } from "wouter";
import { useListCourses, getListCoursesQueryKey } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, BookOpen, Star, Users, Clock } from "lucide-react";

export default function Courses() {
  const [search, setSearch] = useState("");
  const [level, setLevel] = useState("");
  const [category, setCategory] = useState("");

  const { data: courses, isLoading } = useListCourses(
    { search: search || undefined, level: level || undefined, category: category || undefined },
    { query: { queryKey: getListCoursesQueryKey({ search: search || undefined, level: level || undefined }) } }
  );

  return (
    <AppLayout>
      <div className="p-8 max-w-6xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold mb-1">Learning Hub</h1>
          <p className="text-muted-foreground text-sm">Build skills that open doors across Africa and beyond</p>
        </div>

        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex flex-col md:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  className="pl-9"
                  placeholder="Search courses..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  data-testid="input-course-search"
                />
              </div>
              <Select value={level} onValueChange={setLevel}>
                <SelectTrigger className="w-full md:w-40" data-testid="select-course-level">
                  <SelectValue placeholder="Level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Levels</SelectItem>
                  <SelectItem value="beginner">Beginner</SelectItem>
                  <SelectItem value="intermediate">Intermediate</SelectItem>
                  <SelectItem value="advanced">Advanced</SelectItem>
                </SelectContent>
              </Select>
              <Input
                placeholder="Category..."
                value={category}
                onChange={e => setCategory(e.target.value)}
                className="w-full md:w-36"
                data-testid="input-category-filter"
              />
            </div>
          </CardContent>
        </Card>

        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <Card key={i}><CardContent className="p-5"><Skeleton className="h-48 w-full" /></CardContent></Card>
            ))}
          </div>
        ) : !courses || courses.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="font-medium">No courses found</p>
            <p className="text-sm mt-1">Try different search terms or filters</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {courses.map(course => (
              <Link key={course.id} href={`/courses/${course.id}`}>
                <Card className="hover:shadow-md transition-all cursor-pointer hover:-translate-y-0.5 h-full" data-testid={`card-course-${course.id}`}>
                  <div className="h-40 bg-gradient-to-br from-secondary/20 to-primary/10 flex items-center justify-center rounded-t-lg">
                    <BookOpen className="w-10 h-10 text-secondary/60" />
                  </div>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="secondary" className="text-xs capitalize">{course.level}</Badge>
                      {course.isFree && <Badge className="text-xs bg-green-100 text-green-700 border-green-200">Free</Badge>}
                    </div>
                    <h3 className="font-semibold text-sm mb-1 line-clamp-2">{course.title}</h3>
                    <p className="text-xs text-muted-foreground mb-3 line-clamp-2">{course.description}</p>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      {course.rating && (
                        <span className="flex items-center gap-1">
                          <Star className="w-3 h-3 text-amber-400 fill-amber-400" />{course.rating.toFixed(1)}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <Users className="w-3 h-3" />{course.enrollmentCount}
                      </span>
                      {course.duration && (
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />{course.duration}
                        </span>
                      )}
                    </div>
                    {course.instructor && (
                      <p className="text-xs text-muted-foreground mt-2">By {course.instructor}</p>
                    )}
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
