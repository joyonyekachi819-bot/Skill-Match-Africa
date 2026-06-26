import { useState } from "react";
import { useLocation, Link } from "wouter";
import { useCreateJob, getListJobsQueryKey } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Plus, X } from "lucide-react";

const JOB_TYPES = ["full_time", "freelance", "internship", "part_time", "remote", "volunteer"];

export default function PostJob() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const createJobMutation = useCreateJob();

  const [form, setForm] = useState({
    title: "", description: "", type: "freelance", country: "", location: "",
    budget: "", deadline: "", isRemote: false,
  });
  const [requiredSkills, setRequiredSkills] = useState<string[]>([]);
  const [newSkill, setNewSkill] = useState("");

  function addSkill() {
    if (newSkill.trim() && !requiredSkills.includes(newSkill.trim())) {
      setRequiredSkills(s => [...s, newSkill.trim()]);
      setNewSkill("");
    }
  }

  function handleSubmit() {
    if (!form.title || !form.description || !form.country || !form.deadline) {
      toast({ title: "Missing fields", description: "Please fill in all required fields.", variant: "destructive" });
      return;
    }
    createJobMutation.mutate({
      data: { ...form, requiredSkills, type: form.type as "freelance" }
    }, {
      onSuccess: (job) => {
        queryClient.invalidateQueries({ queryKey: getListJobsQueryKey() });
        toast({ title: "Job posted!", description: "Your job listing is now live." });
        navigate(`/jobs/${job.id}`);
      },
      onError: () => toast({ title: "Failed to post job", variant: "destructive" }),
    });
  }

  return (
    <AppLayout>
      <div className="p-8 max-w-3xl mx-auto">
        <Link href="/jobs">
          <button className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6">
            <ArrowLeft className="w-4 h-4" /> Back to Jobs
          </button>
        </Link>

        <div className="mb-6">
          <h1 className="text-2xl font-bold mb-1">Post a Job</h1>
          <p className="text-muted-foreground text-sm">Find the perfect talent across Africa for your opportunity</p>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle className="text-base">Job Details</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-1.5 block">Job Title *</label>
                <Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="e.g. Frontend Developer" data-testid="input-job-title" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Description *</label>
                <Textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={6} placeholder="Describe the role, responsibilities, and what you're looking for..." data-testid="input-job-description" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Job Type *</label>
                  <Select value={form.type} onValueChange={v => setForm(f => ({ ...f, type: v }))}>
                    <SelectTrigger data-testid="select-job-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {JOB_TYPES.map(t => (
                        <SelectItem key={t} value={t}>{t.replace("_", " ").replace(/\b\w/g, c => c.toUpperCase())}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Budget / Salary</label>
                  <Input value={form.budget} onChange={e => setForm(f => ({ ...f, budget: e.target.value }))} placeholder="e.g. $500-$1000" data-testid="input-job-budget" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Country *</label>
                  <Input value={form.country} onChange={e => setForm(f => ({ ...f, country: e.target.value }))} placeholder="Nigeria" data-testid="input-job-country" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Application Deadline *</label>
                  <Input value={form.deadline} onChange={e => setForm(f => ({ ...f, deadline: e.target.value }))} type="date" data-testid="input-job-deadline" />
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Switch checked={form.isRemote} onCheckedChange={v => setForm(f => ({ ...f, isRemote: v }))} data-testid="switch-remote" />
                <div>
                  <p className="text-sm font-medium">Remote position</p>
                  <p className="text-xs text-muted-foreground">This job can be done from anywhere</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Required Skills</CardTitle></CardHeader>
            <CardContent>
              <div className="flex gap-2 mb-3">
                <Input
                  value={newSkill}
                  onChange={e => setNewSkill(e.target.value)}
                  placeholder="Add a skill..."
                  onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); addSkill(); } }}
                  data-testid="input-skill"
                />
                <Button onClick={addSkill} variant="outline" size="sm"><Plus className="w-4 h-4" /></Button>
              </div>
              {requiredSkills.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {requiredSkills.map(skill => (
                    <span key={skill} className="flex items-center gap-1.5 px-3 py-1 bg-primary/10 text-primary rounded-full text-sm border border-primary/20">
                      {skill}
                      <button onClick={() => setRequiredSkills(s => s.filter(x => x !== skill))}>
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <div className="flex gap-3">
            <Button
              onClick={handleSubmit}
              disabled={createJobMutation.isPending}
              className="flex-1 bg-primary text-primary-foreground"
              data-testid="button-post-job"
            >
              {createJobMutation.isPending ? "Posting..." : "Post Job"}
            </Button>
            <Link href="/jobs">
              <Button variant="outline">Cancel</Button>
            </Link>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
