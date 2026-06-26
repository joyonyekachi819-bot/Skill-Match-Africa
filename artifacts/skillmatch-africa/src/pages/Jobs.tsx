import { useState } from "react";
import { Link } from "wouter";
import { useListJobs, useSaveJob, getGetSavedJobsQueryKey, getListJobsQueryKey } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useQueryClient } from "@tanstack/react-query";
import { Search, MapPin, Bookmark, BookmarkCheck, Briefcase, Clock, Users, Plus, Globe } from "lucide-react";
import { getStoredUser } from "@/lib/auth";
import { cn } from "@/lib/utils";

const JOB_TYPES = ["full_time", "freelance", "internship", "part_time", "remote", "volunteer"];

const TYPE_COLORS: Record<string, string> = {
  full_time: "bg-blue-50 text-blue-700 border-blue-200",
  freelance: "bg-amber-50 text-amber-700 border-amber-200",
  internship: "bg-purple-50 text-purple-700 border-purple-200",
  part_time: "bg-teal-50 text-teal-700 border-teal-200",
  remote: "bg-green-50 text-green-700 border-green-200",
  volunteer: "bg-pink-50 text-pink-700 border-pink-200",
};

export default function Jobs() {
  const [search, setSearch] = useState("");
  const [jobType, setJobType] = useState("");
  const [country, setCountry] = useState("");
  const user = getStoredUser();
  const queryClient = useQueryClient();
  const saveJobMutation = useSaveJob();

  const { data, isLoading } = useListJobs(
    { search: search || undefined, type: jobType || undefined, country: country || undefined },
    { query: { queryKey: getListJobsQueryKey({ search: search || undefined, type: jobType || undefined, country: country || undefined }) } }
  );

  function handleSave(jobId: number, currentlySaved: boolean) {
    saveJobMutation.mutate({ jobId, data: { saved: !currentlySaved } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListJobsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetSavedJobsQueryKey() });
      },
    });
  }

  const jobs = data?.jobs ?? [];

  return (
    <AppLayout>
      <div className="p-6 max-w-6xl mx-auto space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold">Job Opportunities</h1>
            <p className="text-sm text-muted-foreground mt-0.5">Find your next role across Africa</p>
          </div>
          {user?.accountType === "employer" && (
            <Link href="/jobs/post">
              <Button className="bg-primary text-primary-foreground gap-1.5" size="sm" data-testid="button-post-job">
                <Plus className="w-4 h-4" /> Post a Job
              </Button>
            </Link>
          )}
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  className="pl-9"
                  placeholder="Search jobs, skills, companies..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  data-testid="input-job-search"
                />
              </div>
              <Select value={jobType} onValueChange={setJobType}>
                <SelectTrigger className="sm:w-40" data-testid="select-job-type">
                  <SelectValue placeholder="Job Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Types</SelectItem>
                  {JOB_TYPES.map(t => (
                    <SelectItem key={t} value={t}>{t.replace("_", " ").replace(/\b\w/g, c => c.toUpperCase())}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className="relative sm:w-36">
                <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                <Input
                  placeholder="Country..."
                  value={country}
                  onChange={e => setCountry(e.target.value)}
                  className="pl-8"
                  data-testid="input-country-filter"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Results count */}
        {data && (
          <p className="text-xs text-muted-foreground" data-testid="text-job-count">
            <span className="font-semibold text-foreground">{data.total}</span> opportunit{data.total === 1 ? "y" : "ies"} found
          </p>
        )}

        {/* Job list */}
        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <Card key={i}><CardContent className="p-5"><Skeleton className="h-24 w-full" /></CardContent></Card>
            ))}
          </div>
        ) : jobs.length === 0 ? (
          <Card>
            <CardContent className="py-16 text-center text-muted-foreground">
              <Briefcase className="w-10 h-10 mx-auto mb-3 opacity-20" />
              <p className="font-semibold">No jobs found</p>
              <p className="text-sm mt-1">Try adjusting your search filters</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {jobs.map(job => {
              const typeColor = TYPE_COLORS[job.type] ?? "bg-muted text-muted-foreground border-border";
              return (
                <Card key={job.id} className="hover:shadow-sm transition-all group" data-testid={`card-job-${job.id}`}>
                  <CardContent className="p-5">
                    <div className="flex items-start gap-4">
                      {/* Company icon */}
                      <div className="w-11 h-11 rounded-xl bg-primary/8 border border-primary/12 flex items-center justify-center shrink-0">
                        <Briefcase className="w-5 h-5 text-primary" />
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <Link href={`/jobs/${job.id}`}>
                              <h3 className="font-semibold text-sm hover:text-primary transition-colors cursor-pointer leading-tight">{job.title}</h3>
                            </Link>
                            <p className="text-xs text-muted-foreground mt-0.5">{job.postedByName ?? "Company"}</p>
                          </div>
                          <button
                            onClick={() => handleSave(job.id, job.isSaved)}
                            data-testid={`button-save-job-${job.id}`}
                            className="shrink-0 p-1.5 rounded-lg hover:bg-muted transition-colors"
                          >
                            {job.isSaved
                              ? <BookmarkCheck className="w-4 h-4 text-primary" />
                              : <Bookmark className="w-4 h-4 text-muted-foreground/50 group-hover:text-muted-foreground" />
                            }
                          </button>
                        </div>

                        {/* Meta row */}
                        <div className="flex flex-wrap items-center gap-2 mt-2.5">
                          <Badge variant="outline" className={cn("text-[10px] h-5 border", typeColor)}>
                            {job.type.replace("_", " ").replace(/\b\w/g, c => c.toUpperCase())}
                          </Badge>
                          {job.isRemote && (
                            <Badge variant="outline" className="text-[10px] h-5 bg-green-50 text-green-700 border-green-200">Remote</Badge>
                          )}
                          <span className="flex items-center gap-1 text-xs text-muted-foreground">
                            <MapPin className="w-3 h-3" />{job.location ?? job.country}
                          </span>
                          {job.budget && (
                            <span className="text-xs font-semibold text-primary">{job.budget}</span>
                          )}
                          <span className="flex items-center gap-1 text-xs text-muted-foreground ml-auto">
                            <Users className="w-3 h-3" />{job.applicationsCount} applied
                          </span>
                          {job.deadline && (
                            <span className="flex items-center gap-1 text-xs text-muted-foreground">
                              <Clock className="w-3 h-3" />{job.deadline}
                            </span>
                          )}
                        </div>

                        {/* Skills */}
                        {job.requiredSkills && job.requiredSkills.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mt-2.5">
                            {job.requiredSkills.slice(0, 5).map(skill => (
                              <span key={skill} className="text-[10px] px-2 py-0.5 bg-muted rounded-full text-muted-foreground">{skill}</span>
                            ))}
                            {job.requiredSkills.length > 5 && (
                              <span className="text-[10px] px-2 py-0.5 bg-muted rounded-full text-muted-foreground">+{job.requiredSkills.length - 5}</span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex justify-end mt-3 pt-3 border-t border-border/50">
                      <Link href={`/jobs/${job.id}`}>
                        <Button size="sm" className="bg-primary text-primary-foreground h-8 text-xs" data-testid={`button-view-job-${job.id}`}>
                          View & Apply
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
