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
import { Search, MapPin, Bookmark, BookmarkCheck, Briefcase, Clock, Users, Plus } from "lucide-react";
import { getStoredUser } from "@/lib/auth";

const JOB_TYPES = ["full_time", "freelance", "internship", "part_time", "remote", "volunteer"];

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
      <div className="p-8 max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold mb-1">Job Opportunities</h1>
            <p className="text-muted-foreground text-sm">Find your next role across Africa</p>
          </div>
          {user?.accountType === "employer" && (
            <Link href="/jobs/post">
              <Button className="bg-primary text-primary-foreground" data-testid="button-post-job">
                <Plus className="w-4 h-4 mr-2" /> Post a Job
              </Button>
            </Link>
          )}
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex flex-col md:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  className="pl-9"
                  placeholder="Search jobs..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  data-testid="input-job-search"
                />
              </div>
              <Select value={jobType} onValueChange={setJobType}>
                <SelectTrigger className="w-full md:w-44" data-testid="select-job-type">
                  <SelectValue placeholder="Job Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Types</SelectItem>
                  {JOB_TYPES.map(t => (
                    <SelectItem key={t} value={t}>{t.replace("_", " ").replace(/\b\w/g, c => c.toUpperCase())}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input
                placeholder="Country..."
                value={country}
                onChange={e => setCountry(e.target.value)}
                className="w-full md:w-36"
                data-testid="input-country-filter"
              />
            </div>
          </CardContent>
        </Card>

        {/* Results count */}
        {data && (
          <p className="text-sm text-muted-foreground mb-4" data-testid="text-job-count">
            {data.total} opportunit{data.total === 1 ? "y" : "ies"} found
          </p>
        )}

        {/* Job list */}
        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <Card key={i}><CardContent className="p-5"><Skeleton className="h-20 w-full" /></CardContent></Card>
            ))}
          </div>
        ) : jobs.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <Briefcase className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="font-medium">No jobs found</p>
            <p className="text-sm mt-1">Try adjusting your search filters</p>
          </div>
        ) : (
          <div className="space-y-4">
            {jobs.map(job => (
              <Card key={job.id} className="hover:shadow-md transition-all group" data-testid={`card-job-${job.id}`}>
                <CardContent className="p-5">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                      <Briefcase className="w-6 h-6 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <Link href={`/jobs/${job.id}`}>
                            <h3 className="font-semibold text-base hover:text-primary transition-colors cursor-pointer">{job.title}</h3>
                          </Link>
                          <p className="text-sm text-muted-foreground mt-0.5">
                            {job.postedByName}
                          </p>
                        </div>
                        <button
                          onClick={() => handleSave(job.id, job.isSaved)}
                          data-testid={`button-save-job-${job.id}`}
                          className="shrink-0 p-1.5 rounded-lg hover:bg-muted transition-colors"
                        >
                          {job.isSaved ? (
                            <BookmarkCheck className="w-5 h-5 text-primary" />
                          ) : (
                            <Bookmark className="w-5 h-5 text-muted-foreground group-hover:text-foreground transition-colors" />
                          )}
                        </button>
                      </div>
                      <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{job.description}</p>
                      <div className="flex flex-wrap items-center gap-2 mt-3">
                        <Badge variant="secondary" className="text-xs capitalize">{job.type.replace("_", " ")}</Badge>
                        {job.isRemote && <Badge className="text-xs bg-green-100 text-green-700 border-green-200">Remote</Badge>}
                        <span className="flex items-center gap-1 text-xs text-muted-foreground">
                          <MapPin className="w-3 h-3" />{job.country}
                        </span>
                        {job.budget && <span className="text-xs font-medium text-primary">{job.budget}</span>}
                        <span className="flex items-center gap-1 text-xs text-muted-foreground ml-auto">
                          <Users className="w-3 h-3" />{job.applicationsCount} applied
                        </span>
                        <span className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Clock className="w-3 h-3" />Deadline: {job.deadline}
                        </span>
                      </div>
                      {job.requiredSkills && job.requiredSkills.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-3">
                          {job.requiredSkills.slice(0, 4).map(skill => (
                            <span key={skill} className="text-xs px-2 py-0.5 bg-muted rounded-full">{skill}</span>
                          ))}
                          {job.requiredSkills.length > 4 && (
                            <span className="text-xs px-2 py-0.5 bg-muted rounded-full text-muted-foreground">+{job.requiredSkills.length - 4} more</span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex justify-end mt-3">
                    <Link href={`/jobs/${job.id}`}>
                      <Button size="sm" className="bg-primary text-primary-foreground" data-testid={`button-view-job-${job.id}`}>View & Apply</Button>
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
