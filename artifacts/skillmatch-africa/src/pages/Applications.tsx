import { Link } from "wouter";
import { useListApplications } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Briefcase, Clock, FileText } from "lucide-react";
import { cn } from "@/lib/utils";

const STATUS_CONFIG: Record<string, { color: string; label: string }> = {
  pending: { color: "bg-amber-100 text-amber-700 border-amber-200", label: "Pending Review" },
  reviewing: { color: "bg-blue-100 text-blue-700 border-blue-200", label: "Under Review" },
  shortlisted: { color: "bg-purple-100 text-purple-700 border-purple-200", label: "Shortlisted" },
  rejected: { color: "bg-red-100 text-red-700 border-red-200", label: "Not Selected" },
  hired: { color: "bg-green-100 text-green-700 border-green-200", label: "Hired!" },
};

export default function Applications() {
  const { data: applications, isLoading } = useListApplications();

  return (
    <AppLayout>
      <div className="p-8 max-w-4xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold mb-1">My Applications</h1>
          <p className="text-muted-foreground text-sm">Track the status of your job applications</p>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Card key={i}><CardContent className="p-5"><Skeleton className="h-24 w-full" /></CardContent></Card>
            ))}
          </div>
        ) : !applications || applications.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="font-medium">No applications yet</p>
            <p className="text-sm mt-1 mb-4">Apply to jobs to track them here</p>
            <Link href="/jobs"><Button className="bg-primary text-primary-foreground">Browse Jobs</Button></Link>
          </div>
        ) : (
          <div className="space-y-4">
            {applications.map(app => {
              const statusCfg = STATUS_CONFIG[app.status] ?? STATUS_CONFIG.pending;
              return (
                <Card key={app.id} data-testid={`card-application-${app.id}`}>
                  <CardContent className="p-5">
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                        <Briefcase className="w-5 h-5 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="font-semibold text-sm">{app.jobTitle}</h3>
                            <p className="text-xs text-muted-foreground mt-0.5">
                              Applied {new Date(app.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                          <Badge className={cn("text-xs shrink-0 border", statusCfg.color)}>{statusCfg.label}</Badge>
                        </div>
                        {app.coverLetter && (
                          <p className="text-sm text-muted-foreground mt-2 line-clamp-2 italic">"{app.coverLetter}"</p>
                        )}
                      </div>
                      <Link href={`/jobs/${app.jobId}`}>
                        <Button variant="outline" size="sm" className="shrink-0">View Job</Button>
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
