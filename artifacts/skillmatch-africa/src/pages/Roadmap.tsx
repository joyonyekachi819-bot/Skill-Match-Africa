import { useState } from "react";
import { useGetCareerRoadmap, useUpdateCareerGoal, getGetCareerRoadmapQueryKey } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { getStoredUser } from "@/lib/auth";
import { CheckCircle, Lock, Circle, Edit2, Target, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

const STATUS_CONFIG = {
  completed: { icon: CheckCircle, color: "text-green-600", bg: "bg-green-500", border: "border-green-500", label: "Completed" },
  in_progress: { icon: Circle, color: "text-primary", bg: "bg-primary", border: "border-primary", label: "In Progress" },
  locked: { icon: Lock, color: "text-muted-foreground/40", bg: "bg-muted", border: "border-muted-foreground/20", label: "Locked" },
};

export default function Roadmap() {
  const user = getStoredUser();
  const userId = user?.id ?? 1;
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: roadmap, isLoading } = useGetCareerRoadmap(userId, {
    query: { enabled: !!userId, queryKey: getGetCareerRoadmapQueryKey(userId) }
  });
  const updateMutation = useUpdateCareerGoal();

  const [editingGoal, setEditingGoal] = useState(false);
  const [goalTitle, setGoalTitle] = useState("");

  function handleSaveGoal() {
    updateMutation.mutate({ userId, data: { goalTitle } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCareerRoadmapQueryKey(userId) });
        setEditingGoal(false);
        toast({ title: "Career goal updated!" });
      },
    });
  }

  if (isLoading) return (
    <AppLayout><div className="p-8 max-w-3xl mx-auto"><Skeleton className="h-96 w-full" /></div></AppLayout>
  );

  if (!roadmap) return (
    <AppLayout><div className="p-8 text-center text-muted-foreground">Loading your career map...</div></AppLayout>
  );

  return (
    <AppLayout>
      <div className="p-8 max-w-3xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold mb-1">Career Journey Map</h1>
          <p className="text-muted-foreground text-sm">Track your progress from where you are to where you want to be</p>
        </div>

        {/* Goal Card */}
        <Card className="mb-8 border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
          <CardContent className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-2">
                <Target className="w-5 h-5 text-primary" />
                <span className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Career Goal</span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => { setEditingGoal(e => !e); setGoalTitle(roadmap.goalTitle); }}
                data-testid="button-edit-goal"
              >
                <Edit2 className="w-4 h-4 mr-1" /> Edit Goal
              </Button>
            </div>

            {editingGoal ? (
              <div className="flex gap-2">
                <Input
                  value={goalTitle}
                  onChange={e => setGoalTitle(e.target.value)}
                  placeholder="e.g. Become a Senior Software Engineer"
                  className="flex-1"
                  data-testid="input-goal-title"
                />
                <Button onClick={handleSaveGoal} disabled={updateMutation.isPending} size="sm" className="bg-primary text-primary-foreground">Save</Button>
                <Button onClick={() => setEditingGoal(false)} variant="ghost" size="sm">Cancel</Button>
              </div>
            ) : (
              <h2 className="text-xl font-bold font-serif mb-4" data-testid="text-goal-title">{roadmap.goalTitle}</h2>
            )}

            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4" /> Overall Progress
                </span>
                <span className="font-semibold text-primary">{roadmap.overallProgress}%</span>
              </div>
              <Progress value={roadmap.overallProgress} className="h-2" />
            </div>

            <div className="flex items-center gap-4 mt-4 text-sm">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-green-500" />
                <span className="text-muted-foreground capitalize">From: {roadmap.currentLevel}</span>
              </div>
              <span className="text-muted-foreground">→</span>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-primary" />
                <span className="text-muted-foreground">To: {roadmap.goalTitle}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Milestones */}
        <div className="relative">
          {/* Vertical line */}
          <div className="absolute left-6 top-6 bottom-6 w-0.5 bg-border" />

          <div className="space-y-4" data-testid="list-milestones">
            {roadmap.milestones.map((milestone: { id: number; title: string; description?: string; status: string; order: number; completedAt?: string }, index: number) => {
              const config = STATUS_CONFIG[milestone.status as keyof typeof STATUS_CONFIG] ?? STATUS_CONFIG.locked;
              const Icon = config.icon;

              return (
                <div
                  key={milestone.id}
                  className={cn("relative flex gap-4 group", milestone.status === "locked" ? "opacity-60" : "")}
                  data-testid={`milestone-${milestone.id}`}
                >
                  {/* Step indicator */}
                  <div className={cn(
                    "relative z-10 w-12 h-12 rounded-full border-2 flex items-center justify-center shrink-0 bg-background transition-all",
                    config.border,
                    milestone.status === "in_progress" ? "shadow-lg shadow-primary/30" : ""
                  )}>
                    <Icon className={cn("w-5 h-5", config.color, milestone.status === "in_progress" ? "animate-pulse" : "")} />
                  </div>

                  {/* Content */}
                  <Card className={cn(
                    "flex-1 transition-all",
                    milestone.status === "in_progress" ? "border-primary shadow-md shadow-primary/10" : "",
                    milestone.status === "completed" ? "border-green-200 bg-green-50/30" : ""
                  )}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs font-mono text-muted-foreground">Step {milestone.order}</span>
                            <Badge
                              variant="outline"
                              className={cn("text-xs", {
                                "border-green-300 text-green-700 bg-green-50": milestone.status === "completed",
                                "border-primary text-primary bg-primary/5": milestone.status === "in_progress",
                                "border-muted-foreground/30 text-muted-foreground": milestone.status === "locked",
                              })}
                            >
                              {config.label}
                            </Badge>
                          </div>
                          <h3 className="font-semibold text-sm">{milestone.title}</h3>
                          {milestone.description && (
                            <p className="text-xs text-muted-foreground mt-1">{milestone.description}</p>
                          )}
                          {milestone.completedAt && (
                            <p className="text-xs text-green-600 mt-1">Completed {new Date(milestone.completedAt).toLocaleDateString()}</p>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
