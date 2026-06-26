import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useGetUser, useUpdateProfile, useAddUserSkill, useRemoveUserSkill, useCreatePortfolioItem, useDeletePortfolioItem, getGetUserQueryKey } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { getStoredUser, storeAuth } from "@/lib/auth";
import { Plus, Trash2, Save, X } from "lucide-react";

export default function ProfileEdit() {
  const user = getStoredUser();
  const userId = user?.id ?? 1;
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();

  const { data: profile, isLoading } = useGetUser(userId, { query: { enabled: !!userId, queryKey: getGetUserQueryKey(userId) } });
  const updateMutation = useUpdateProfile();
  const addSkillMutation = useAddUserSkill();
  const removeSkillMutation = useRemoveUserSkill();
  const createPortfolioMutation = useCreatePortfolioItem();
  const deletePortfolioMutation = useDeletePortfolioItem();

  const [form, setForm] = useState({ fullName: "", bio: "", location: "", phone: "", isAvailable: true });
  const [newSkill, setNewSkill] = useState({ name: "", category: "Technology", level: "beginner" });
  const [newPortfolio, setNewPortfolio] = useState({ title: "", description: "", type: "project", url: "" });
  const [showNewPortfolio, setShowNewPortfolio] = useState(false);
  const [showNewSkill, setShowNewSkill] = useState(false);

  useEffect(() => {
    if (profile) {
      setForm({
        fullName: profile.fullName ?? "",
        bio: profile.bio ?? "",
        location: profile.location ?? "",
        phone: profile.phone ?? "",
        isAvailable: profile.isAvailable ?? true,
      });
    }
  }, [profile]);

  function handleSave() {
    updateMutation.mutate({ userId, data: form }, {
      onSuccess: (result) => {
        queryClient.invalidateQueries({ queryKey: getGetUserQueryKey(userId) });
        if (user) storeAuth({ ...user, fullName: result.fullName }, localStorage.getItem("skillmatch_token") ?? "");
        toast({ title: "Profile updated!" });
        navigate(`/profile/${userId}`);
      },
      onError: () => toast({ title: "Update failed", variant: "destructive" }),
    });
  }

  function handleAddSkill() {
    if (!newSkill.name) return;
    addSkillMutation.mutate({ userId, data: newSkill }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetUserQueryKey(userId) });
        setNewSkill({ name: "", category: "Technology", level: "beginner" });
        setShowNewSkill(false);
        toast({ title: "Skill added!" });
      },
    });
  }

  function handleRemoveSkill(skillId: number) {
    removeSkillMutation.mutate({ userId, skillId }, {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetUserQueryKey(userId) }),
    });
  }

  function handleAddPortfolio() {
    if (!newPortfolio.title) return;
    createPortfolioMutation.mutate({ data: newPortfolio }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetUserQueryKey(userId) });
        setNewPortfolio({ title: "", description: "", type: "project", url: "" });
        setShowNewPortfolio(false);
        toast({ title: "Portfolio item added!" });
      },
    });
  }

  function handleDeletePortfolio(itemId: number) {
    deletePortfolioMutation.mutate({ itemId }, {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetUserQueryKey(userId) }),
    });
  }

  if (isLoading) return (
    <AppLayout><div className="p-8 max-w-3xl mx-auto"><Skeleton className="h-96 w-full" /></div></AppLayout>
  );

  return (
    <AppLayout>
      <div className="p-8 max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-2xl font-bold">Edit Profile</h1>
          <Button onClick={handleSave} disabled={updateMutation.isPending} className="bg-primary text-primary-foreground" data-testid="button-save-profile">
            <Save className="w-4 h-4 mr-2" />{updateMutation.isPending ? "Saving..." : "Save Changes"}
          </Button>
        </div>

        {/* Basic Info */}
        <Card>
          <CardHeader><CardTitle className="text-base">Basic Information</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Full Name</label>
              <Input value={form.fullName} onChange={e => setForm(f => ({ ...f, fullName: e.target.value }))} data-testid="input-full-name" />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Bio</label>
              <Textarea value={form.bio} onChange={e => setForm(f => ({ ...f, bio: e.target.value }))} rows={4} placeholder="Tell employers and clients about yourself..." data-testid="input-bio" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-1.5 block">Location</label>
                <Input value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} placeholder="e.g. Lagos, Nigeria" data-testid="input-location" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Phone</label>
                <Input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="+234..." data-testid="input-phone" />
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Switch
                checked={form.isAvailable}
                onCheckedChange={v => setForm(f => ({ ...f, isAvailable: v }))}
                data-testid="switch-available"
              />
              <div>
                <p className="text-sm font-medium">Available for work</p>
                <p className="text-xs text-muted-foreground">Show employers you're open to new opportunities</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Skills */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Skills</CardTitle>
            <Button size="sm" variant="outline" onClick={() => setShowNewSkill(s => !s)} data-testid="button-add-skill">
              <Plus className="w-4 h-4 mr-1" /> Add Skill
            </Button>
          </CardHeader>
          <CardContent>
            {showNewSkill && (
              <div className="p-4 bg-muted/40 rounded-lg mb-4 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <Input value={newSkill.name} onChange={e => setNewSkill(s => ({ ...s, name: e.target.value }))} placeholder="Skill name" data-testid="input-new-skill-name" />
                  <Input value={newSkill.category} onChange={e => setNewSkill(s => ({ ...s, category: e.target.value }))} placeholder="Category" />
                </div>
                <div className="flex gap-2">
                  <Button size="sm" onClick={handleAddSkill} disabled={addSkillMutation.isPending} data-testid="button-confirm-add-skill">
                    {addSkillMutation.isPending ? "Adding..." : "Add"}
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setShowNewSkill(false)}>Cancel</Button>
                </div>
              </div>
            )}
            {profile?.skills && profile.skills.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {profile.skills.map((skill: { id: number; name: string; level: string }) => (
                  <span key={skill.id} className="flex items-center gap-1.5 px-3 py-1.5 bg-primary/10 text-primary rounded-full text-sm border border-primary/20">
                    {skill.name}
                    <button onClick={() => handleRemoveSkill(skill.id)} className="ml-0.5 hover:text-destructive transition-colors" data-testid={`button-remove-skill-${skill.id}`}>
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No skills added yet. Click 'Add Skill' to get started.</p>
            )}
          </CardContent>
        </Card>

        {/* Portfolio */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Portfolio</CardTitle>
            <Button size="sm" variant="outline" onClick={() => setShowNewPortfolio(s => !s)} data-testid="button-add-portfolio">
              <Plus className="w-4 h-4 mr-1" /> Add Item
            </Button>
          </CardHeader>
          <CardContent>
            {showNewPortfolio && (
              <div className="p-4 bg-muted/40 rounded-lg mb-4 space-y-3">
                <Input value={newPortfolio.title} onChange={e => setNewPortfolio(p => ({ ...p, title: e.target.value }))} placeholder="Project title" data-testid="input-portfolio-title" />
                <Textarea value={newPortfolio.description} onChange={e => setNewPortfolio(p => ({ ...p, description: e.target.value }))} placeholder="Description..." rows={3} />
                <Input value={newPortfolio.url} onChange={e => setNewPortfolio(p => ({ ...p, url: e.target.value }))} placeholder="URL (optional)" />
                <div className="flex gap-2">
                  <Button size="sm" onClick={handleAddPortfolio} disabled={createPortfolioMutation.isPending} data-testid="button-confirm-add-portfolio">
                    {createPortfolioMutation.isPending ? "Adding..." : "Add"}
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setShowNewPortfolio(false)}>Cancel</Button>
                </div>
              </div>
            )}
            {profile?.portfolio && profile.portfolio.length > 0 ? (
              <div className="space-y-3">
                {profile.portfolio.map((item: { id: number; title: string; description?: string; type: string }) => (
                  <div key={item.id} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg" data-testid={`card-portfolio-${item.id}`}>
                    <div>
                      <p className="font-medium text-sm">{item.title}</p>
                      <p className="text-xs text-muted-foreground capitalize">{item.type}</p>
                    </div>
                    <Button size="sm" variant="ghost" onClick={() => handleDeletePortfolio(item.id)} className="text-destructive hover:text-destructive" data-testid={`button-delete-portfolio-${item.id}`}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No portfolio items yet. Add your projects to showcase your work.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
