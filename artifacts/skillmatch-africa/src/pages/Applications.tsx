import { Link } from "wouter";
import { useListApplications } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Briefcase, Clock, FileText, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

const STATUS_CONFIG: Record<string, { color: string; dot: string; label: string }> = {
  pending: { color: "bg-amber-50 text-amber-700 border-amber-200", dot: "bg-amber-500", label: "Pending Review" },
  reviewing: { color: "bg-blue-50 text-blue-700 border-blue-200", dot: "bg-blue-500", label: "Under Review" },
  shortlisted: { color: "bg-purple-50 text-purple-700 border-purple-200", dot: "bg-purple-500", label: "Shortlisted" },
  rejected: { color: "bg-red-50 text-red-700 border-red-200", dot: "bg-red-400", label: "Not Selected" },
  hired: { color: "bg-green-50 text-green-700 border-green-200", dot: "bg-green-500", label: "Hired! 🎉" },
};

const STATUS_ORDER = ["pending", "reviewing", "shortlisted", "hired", "rejected"];

export default function Applications() {
  const { data: applications, isLoading } = useListApplications();

  const grouped = STATUS_ORDER.reduce((acc, status) => {
    const items = applications?.filter(a => a.status === status) ?? [];
    if (items.length > 0) acc[status] = items;
    return acc;
  }, {} as Record<string, typeof applications>);

  const stats = STATUS_ORDER.map(s => ({
    label: STATUS_CONFIG[s].label,
    count: applications?.filter(a => a.status === s).length ?? 0,
    color: STATUS_CONFIG[s].dot,
  })).filter(s => s.count > 0);

  return (
    <AppLayout>
      <div className="p-6 max-w-4xl mx-auto space-y-5">
        <div>
          <h1 className="text-xl font-bold">My Applications</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Track the status of your job applications</p>
        </div>

        {/* Stats row */}
        {!isLoading && stats.length > 0 && (
          <div className="flex flex-wrap gap-3">
            {stats.map(s => (
              <div key={s.label} className="flex items-center gap-2 px-3 py-2 bg-card border border-border rounded-lg">
                <div className={`w-2 h-2 rounded-full ${s.color}`} />
                <span className="text-xs font-medium">{s.count} {s.label}</span>
              </div>
            ))}
          </div>
        )}

        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Card key={i}><CardContent className="p-4"><Skeleton className="h-20 w-full" /></CardContent></Card>
            ))}
          </div>
        ) : !applications || applications.length === 0 ? (
          <Card>
            <CardContent className="py-16 text-center text-muted-foreground">
              <FileText className="w-10 h-10 mx-auto mb-3 opacity-20" />
              <p className="font-semibold">No applications yet</p>
              <p className="text-sm mt-1 mb-5">Apply to jobs and track them here</p>
              <Link href="/jobs">
                <Button className="bg-primary text-primary-foreground gap-1.5">
                  <Briefcase className="w-4 h-4" /> Browse Jobs
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {applications.map(app => {
              const statusCfg = STATUS_CONFIG[app.status] ?? STATUS_CONFIG.pending;
              return (
                <Card key={app.id} className="hover:shadow-sm transition-all" data-testid={`card-application-${app.id}`}>
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-primary/8 border border-primary/12 flex items-center justify-center shrink-0">
                        <Briefcase className="w-4.5 h-4.5 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-3 flex-wrap">
                          <div className="min-w-0">
                            <h3 className="font-semibold text-sm leading-tight">{app.jobTitle}</h3>
                            <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
                              <Clock className="w-3 h-3" /> Applied {new Date(app.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                          <Badge className={cn("text-[10px] border shrink-0", statusCfg.color)}>
                            <div className={cn("w-1.5 h-1.5 rounded-full mr-1.5", statusCfg.dot)} />
                            {statusCfg.label}
                          </Badge>
                        </div>
                        {app.coverLetter && (
                          <p className="text-xs text-muted-foreground mt-2 line-clamp-2 italic border-l-2 border-muted pl-3">
                            {app.coverLetter}
                          </p>
                        )}
                      </div>
                      <Link href={`/jobs/${app.jobId}`}>
                        <Button variant="ghost" size="icon" className="shrink-0 h-8 w-8 text-muted-foreground hover:text-foreground">
                          <ArrowRight className="w-4 h-4" />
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
