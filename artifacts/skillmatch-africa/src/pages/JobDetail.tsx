import { useParams, useLocation } from "wouter";
import { useGetJob, useApplyToJob, getGetJobQueryKey, getListApplicationsQueryKey } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { MapPin, Clock, Users, Briefcase, ArrowLeft, Building2, DollarSign } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";

export default function JobDetail() {
  const { jobId } = useParams<{ jobId: string }>();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const id = parseInt(jobId ?? "0", 10);
  const [coverLetter, setCoverLetter] = useState("");
  const [applied, setApplied] = useState(false);

  const { data: job, isLoading } = useGetJob(id, { query: { enabled: !!id, queryKey: getGetJobQueryKey(id) } });
  const applyMutation = useApplyToJob();

  function handleApply() {
    applyMutation.mutate({ data: { jobId: id, coverLetter } }, {
      onSuccess: () => {
        setApplied(true);
        queryClient.invalidateQueries({ queryKey: getListApplicationsQueryKey() });
        toast({ title: "Application submitted!", description: "Your application has been sent successfully." });
      },
      onError: () => {
        toast({ title: "Failed to apply", description: "Please try again.", variant: "destructive" });
      },
    });
  }

  if (isLoading) return (
    <AppLayout>
      <div className="p-8 max-w-4xl mx-auto"><Skeleton className="h-96 w-full" /></div>
    </AppLayout>
  );

  if (!job) return (
    <AppLayout>
      <div className="p-8 text-center text-muted-foreground">Job not found</div>
    </AppLayout>
  );

  return (
    <AppLayout>
      <div className="p-8 max-w-4xl mx-auto">
        <Link href="/jobs">
          <button className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6" data-testid="button-back">
            <ArrowLeft className="w-4 h-4" /> Back to Jobs
          </button>
        </Link>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                    <Briefcase className="w-7 h-7 text-primary" />
                  </div>
                  <div>
                    <h1 className="text-xl font-bold" data-testid="text-job-title">{job.title}</h1>
                    <p className="text-muted-foreground text-sm mt-0.5">{job.postedByName}</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 mb-6">
                  <Badge variant="secondary" className="capitalize">{job.type.replace("_", " ")}</Badge>
                  {job.isRemote && <Badge className="bg-green-100 text-green-700 border-green-200">Remote</Badge>}
                  <Badge variant="outline">{job.status}</Badge>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <MapPin className="w-4 h-4" />{job.country}{job.location ? `, ${job.location}` : ""}
                  </div>
                  {job.budget && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <DollarSign className="w-4 h-4" />{job.budget}
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Clock className="w-4 h-4" />Deadline: {job.deadline}
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Users className="w-4 h-4" />{job.applicationsCount} applicants
                  </div>
                </div>

                <div className="prose prose-sm max-w-none">
                  <h3 className="font-semibold mb-2">About This Role</h3>
                  <p className="text-muted-foreground whitespace-pre-wrap leading-relaxed">{job.description}</p>
                </div>

                {job.requiredSkills && job.requiredSkills.length > 0 && (
                  <div className="mt-6">
                    <h3 className="font-semibold mb-3">Required Skills</h3>
                    <div className="flex flex-wrap gap-2">
                      {job.requiredSkills.map(skill => (
                        <span key={skill} className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm font-medium">{skill}</span>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Apply Form */}
            {!applied ? (
              <Card>
                <CardContent className="p-6">
                  <h2 className="font-bold text-lg mb-4">Apply for this Position</h2>
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium mb-2 block">Cover Letter <span className="text-muted-foreground font-normal">(optional)</span></label>
                      <Textarea
                        placeholder="Tell the employer why you're a great fit for this role..."
                        value={coverLetter}
                        onChange={e => setCoverLetter(e.target.value)}
                        rows={6}
                        data-testid="textarea-cover-letter"
                      />
                    </div>
                    <Button
                      onClick={handleApply}
                      disabled={applyMutation.isPending}
                      className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                      data-testid="button-apply"
                    >
                      {applyMutation.isPending ? "Submitting..." : "Submit Application"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card className="border-green-200 bg-green-50">
                <CardContent className="p-6 text-center">
                  <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-3">
                    <Users className="w-6 h-6 text-green-600" />
                  </div>
                  <h3 className="font-semibold text-green-800 mb-1">Application Submitted!</h3>
                  <p className="text-sm text-green-600">The employer will review your application and get in touch.</p>
                  <Link href="/applications">
                    <Button variant="outline" size="sm" className="mt-4">View My Applications</Button>
                  </Link>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            <Card>
              <CardContent className="p-5">
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-muted-foreground" /> About the Employer
                </h3>
                <p className="text-sm font-medium">{job.postedByName}</p>
                <p className="text-xs text-muted-foreground mt-1">{job.country}</p>
                <Link href={`/profile/${job.postedById}`}>
                  <Button variant="outline" size="sm" className="w-full mt-3" data-testid="button-view-employer">View Profile</Button>
                </Link>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-5">
                <h3 className="font-semibold mb-3">Job Summary</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Type</span>
                    <span className="font-medium capitalize">{job.type.replace("_", " ")}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Location</span>
                    <span className="font-medium">{job.isRemote ? "Remote" : job.country}</span>
                  </div>
                  {job.budget && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Budget</span>
                      <span className="font-medium text-primary">{job.budget}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Deadline</span>
                    <span className="font-medium">{job.deadline}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Applicants</span>
                    <span className="font-medium">{job.applicationsCount}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
