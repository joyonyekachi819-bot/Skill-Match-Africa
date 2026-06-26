import { Link, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRegister } from "@workspace/api-client-react";
import { storeAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { Star, Briefcase, Users, BookOpen, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

const schema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  country: z.string().min(1, "Country is required"),
  accountType: z.enum(["skill_provider", "employer", "learner"]),
});

type FormData = z.infer<typeof schema>;

const accountTypes = [
  { value: "skill_provider", label: "Skill Provider", desc: "Showcase skills & find work", icon: Users, color: "border-primary bg-primary/5 text-primary" },
  { value: "employer", label: "Employer / Client", desc: "Post jobs & hire talent", icon: Briefcase, color: "border-accent bg-accent/5 text-accent" },
  { value: "learner", label: "Learner", desc: "Discover courses & grow", icon: BookOpen, color: "border-secondary bg-secondary/5 text-secondary" },
] as const;

export default function Register() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const registerMutation = useRegister();

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { fullName: "", email: "", password: "", country: "", accountType: "skill_provider" },
  });

  async function onSubmit(data: FormData) {
    registerMutation.mutate({ data }, {
      onSuccess: (result) => {
        storeAuth({
          id: result.user.id,
          fullName: result.user.fullName,
          email: result.user.email,
          accountType: result.user.accountType,
          avatarUrl: result.user.avatarUrl,
          country: result.user.country,
          skillScore: result.user.skillScore,
          profileCompletion: result.user.profileCompletion,
        }, result.token);
        navigate("/dashboard");
      },
      onError: (err: unknown) => {
        const msg = err instanceof Error ? err.message : "Registration failed. Email may already be taken.";
        toast({ title: "Registration failed", description: msg, variant: "destructive" });
      },
    });
  }

  const selectedType = form.watch("accountType");

  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-12 bg-background">
      <div className="w-full max-w-lg">
        <Link href="/" className="flex items-center gap-2 mb-8">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <Star className="w-4 h-4 text-primary-foreground" />
          </div>
          <span className="font-bold text-lg">SkillMatch <span className="text-primary">Africa</span></span>
        </Link>

        <div className="mb-8">
          <h1 className="text-2xl font-bold mb-1">Create your account</h1>
          <p className="text-muted-foreground text-sm">Join Africa's leading career platform. It's free.</p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
            {/* Account Type */}
            <FormField
              control={form.control}
              name="accountType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>I am a...</FormLabel>
                  <div className="grid grid-cols-3 gap-3">
                    {accountTypes.map(({ value, label, desc, icon: Icon, color }) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => field.onChange(value)}
                        data-testid={`button-account-type-${value}`}
                        className={cn(
                          "flex flex-col items-center p-3 rounded-xl border-2 text-center transition-all cursor-pointer",
                          selectedType === value ? color : "border-border hover:border-muted-foreground/30"
                        )}
                      >
                        <Icon className="w-5 h-5 mb-1" />
                        <span className="text-xs font-semibold block">{label}</span>
                        <span className="text-xs text-muted-foreground hidden sm:block">{desc}</span>
                      </button>
                    ))}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField control={form.control} name="fullName" render={({ field }) => (
                <FormItem className="col-span-2">
                  <FormLabel>Full Name</FormLabel>
                  <FormControl><Input {...field} placeholder="Amara Okonkwo" data-testid="input-fullname" /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="email" render={({ field }) => (
                <FormItem className="col-span-2">
                  <FormLabel>Email</FormLabel>
                  <FormControl><Input {...field} type="email" placeholder="you@example.com" data-testid="input-email" /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="password" render={({ field }) => (
                <FormItem>
                  <FormLabel>Password</FormLabel>
                  <FormControl><Input {...field} type="password" placeholder="••••••••" data-testid="input-password" /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="country" render={({ field }) => (
                <FormItem>
                  <FormLabel>Country</FormLabel>
                  <FormControl><Input {...field} placeholder="Nigeria" data-testid="input-country" /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </div>

            <Button
              type="submit"
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90 py-5"
              disabled={registerMutation.isPending}
              data-testid="button-submit"
            >
              {registerMutation.isPending ? "Creating account..." : "Create Free Account"}
              {!registerMutation.isPending && <ArrowRight className="w-4 h-4 ml-2" />}
            </Button>
          </form>
        </Form>

        <p className="mt-4 text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link href="/login" className="text-primary font-medium hover:underline">Sign in</Link>
        </p>
        <p className="mt-2 text-center text-xs text-muted-foreground">
          By registering, you agree to our Terms of Service and Privacy Policy.
        </p>
      </div>
    </div>
  );
}
