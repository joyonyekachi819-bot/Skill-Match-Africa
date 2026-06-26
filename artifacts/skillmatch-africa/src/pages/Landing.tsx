import { Link } from "wouter";
import { useGetPlatformStats, useGetFeaturedJobs, useListSkillCategories } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight, Star, Briefcase, Users, BookOpen, Bot, MapPin, CheckCircle, TrendingUp, Shield, Zap } from "lucide-react";

const skillCategories = [
  { name: "Technology", icon: "💻", color: "bg-blue-50 text-blue-700 border-blue-200" },
  { name: "Fashion", icon: "👗", color: "bg-pink-50 text-pink-700 border-pink-200" },
  { name: "Beauty", icon: "💄", color: "bg-rose-50 text-rose-700 border-rose-200" },
  { name: "Education", icon: "📚", color: "bg-amber-50 text-amber-700 border-amber-200" },
  { name: "Media", icon: "🎬", color: "bg-purple-50 text-purple-700 border-purple-200" },
  { name: "Agriculture", icon: "🌾", color: "bg-green-50 text-green-700 border-green-200" },
  { name: "Construction", icon: "🏗️", color: "bg-orange-50 text-orange-700 border-orange-200" },
  { name: "Business", icon: "💼", color: "bg-indigo-50 text-indigo-700 border-indigo-200" },
];

const howItWorks = [
  { step: "01", title: "Create Your Profile", desc: "Showcase your skills, portfolio, and experience. Build your digital professional identity.", icon: Users },
  { step: "02", title: "Discover Opportunities", desc: "Browse jobs, freelance gigs, internships, and learning resources across Africa.", icon: Briefcase },
  { step: "03", title: "Get AI-Powered Guidance", desc: "Our AI Career Coach provides personalized advice, career roadmaps, and recommendations.", icon: Bot },
  { step: "04", title: "Grow & Succeed", desc: "Build your Skill Passport, earn badges, and track your career journey over time.", icon: TrendingUp },
];

export default function Landing() {
  const { data: platformStats } = useGetPlatformStats();
  const { data: featuredJobs } = useGetFeaturedJobs();

  return (
    <div className="min-h-screen bg-background">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-background/95 backdrop-blur border-b border-border">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Star className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-bold text-lg">SkillMatch <span className="text-primary">Africa</span></span>
          </Link>
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-muted-foreground">
            <Link href="/jobs" className="hover:text-foreground transition-colors">Jobs</Link>
            <Link href="/marketplace" className="hover:text-foreground transition-colors">Talent</Link>
            <Link href="/courses" className="hover:text-foreground transition-colors">Learning</Link>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" size="sm" data-testid="link-login">Sign In</Button>
            </Link>
            <Link href="/register">
              <Button size="sm" data-testid="link-register" className="bg-primary text-primary-foreground hover:bg-primary/90">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-sidebar via-sidebar/95 to-secondary/80 text-white py-24 px-6">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-20 w-72 h-72 bg-primary rounded-full blur-3xl" />
          <div className="absolute bottom-10 right-20 w-96 h-96 bg-accent rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-4xl mx-auto text-center">
          <Badge className="mb-6 bg-primary/20 text-primary-foreground border-primary/30 hover:bg-primary/30 text-sm px-4 py-1">
            Africa's #1 Career Platform
          </Badge>
          <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight font-serif">
            Connect Skills to<br />
            <span className="text-primary">Opportunities</span><br />
            Across Africa
          </h1>
          <p className="text-xl text-white/80 mb-10 max-w-2xl mx-auto leading-relaxed">
            Join thousands of skilled professionals, employers, and learners building Africa's digital economy together.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register">
              <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 text-base px-8 py-6 font-semibold shadow-lg">
                Join as Talent <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
            <Link href="/register?type=employer">
              <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 text-base px-8 py-6 font-semibold">
                Hire Talent
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-card border-b border-border py-12 px-6">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
          {[
            { label: "Registered Users", value: platformStats ? `${platformStats.totalUsers.toLocaleString()}+` : "10,000+", icon: Users },
            { label: "Jobs Posted", value: platformStats ? `${platformStats.totalJobs.toLocaleString()}+` : "2,500+", icon: Briefcase },
            { label: "Skill Providers", value: platformStats ? `${platformStats.totalSkillProviders.toLocaleString()}+` : "6,000+", icon: Star },
            { label: "African Countries", value: platformStats ? `${platformStats.totalCountries}+` : "12+", icon: MapPin },
          ].map(({ label, value, icon: Icon }) => (
            <div key={label} className="text-center" data-testid={`stat-${label.toLowerCase().replace(/\s/g, "-")}`}>
              <div className="flex justify-center mb-2">
                <Icon className="w-6 h-6 text-primary" />
              </div>
              <div className="text-3xl font-bold text-foreground mb-1">{value}</div>
              <div className="text-sm text-muted-foreground">{label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Skill Categories */}
      <section className="py-16 px-6 max-w-7xl mx-auto">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold font-serif mb-3">Explore by Category</h2>
          <p className="text-muted-foreground">Find talent or opportunities across all sectors of the African economy</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {skillCategories.map(({ name, icon, color }) => (
            <Link key={name} href={`/marketplace?category=${name}`}>
              <Card className={`cursor-pointer hover:shadow-md transition-all duration-200 border ${color} hover:-translate-y-1`}>
                <CardContent className="p-6 text-center">
                  <div className="text-3xl mb-3">{icon}</div>
                  <div className="font-semibold text-sm">{name}</div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Jobs */}
      {featuredJobs && featuredJobs.length > 0 && (
        <section className="py-16 px-6 bg-muted/40">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-10">
              <div>
                <h2 className="text-3xl font-bold font-serif mb-2">Latest Opportunities</h2>
                <p className="text-muted-foreground">Fresh jobs and gigs posted across Africa</p>
              </div>
              <Link href="/jobs">
                <Button variant="outline">View All Jobs <ArrowRight className="w-4 h-4 ml-2" /></Button>
              </Link>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {featuredJobs.slice(0, 6).map(job => (
                <Link key={job.id} href={`/jobs/${job.id}`}>
                  <Card className="hover:shadow-md transition-all duration-200 cursor-pointer hover:-translate-y-0.5 bg-card" data-testid={`card-job-${job.id}`}>
                    <CardContent className="p-5">
                      <div className="flex items-start justify-between mb-3">
                        <Badge variant="secondary" className="text-xs capitalize">{job.type.replace("_", " ")}</Badge>
                        {job.isRemote && <Badge className="text-xs bg-green-100 text-green-700 border-green-200">Remote</Badge>}
                      </div>
                      <h3 className="font-semibold text-base mb-1 line-clamp-1">{job.title}</h3>
                      <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{job.description}</p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <MapPin className="w-3 h-3" />
                        <span>{job.country}</span>
                        {job.budget && <><span>•</span><span className="text-primary font-medium">{job.budget}</span></>}
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* How It Works */}
      <section className="py-16 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold font-serif mb-3">How SkillMatch Works</h2>
            <p className="text-muted-foreground">Your journey from skill to opportunity in four simple steps</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {howItWorks.map(({ step, title, desc, icon: Icon }) => (
              <div key={step} className="text-center">
                <div className="relative inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 mb-4">
                  <Icon className="w-7 h-7 text-primary" />
                  <span className="absolute -top-2 -right-2 w-6 h-6 bg-primary text-primary-foreground text-xs font-bold rounded-full flex items-center justify-center">{step}</span>
                </div>
                <h3 className="font-semibold mb-2">{title}</h3>
                <p className="text-sm text-muted-foreground">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AI Coach Teaser */}
      <section className="py-16 px-6 bg-gradient-to-br from-sidebar to-secondary/90 text-white">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/20 mb-6">
            <Bot className="w-8 h-8 text-primary" />
          </div>
          <h2 className="text-3xl font-bold font-serif mb-4">Meet Your AI Career Coach</h2>
          <p className="text-white/80 text-lg mb-8 max-w-2xl mx-auto">
            Get personalized career guidance, job recommendations, CV tips, and interview prep — all powered by AI, built for Africa.
          </p>
          <div className="flex flex-wrap justify-center gap-3 mb-8">
            {["Career Roadmaps", "CV Assistance", "Interview Prep", "Salary Guidance", "Job Matching"].map(tag => (
              <span key={tag} className="px-4 py-1.5 bg-white/10 rounded-full text-sm font-medium text-white/90 border border-white/20">{tag}</span>
            ))}
          </div>
          <Link href="/register">
            <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 px-8">
              Start Free <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold font-serif mb-3">Everything You Need to Succeed</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { icon: Shield, title: "Skill Passport", desc: "A portable digital identity carrying your verified skills, certifications, ratings, and achievements." },
              { icon: MapPin, title: "Career Journey Map", desc: "Visual roadmap tracking your progress from where you are to where you want to be." },
              { icon: Zap, title: "Smart Matching", desc: "AI-powered recommendations connecting you with the right jobs, clients, courses, and mentors." },
              { icon: CheckCircle, title: "Verified Profiles", desc: "Build trust with employers through verified skills and authentic ratings from past clients." },
              { icon: BookOpen, title: "Learning Hub", desc: "Curated courses, guides, and resources to help you upskill and stay competitive." },
              { icon: MessageSquare, title: "Direct Messaging", desc: "Communicate, negotiate, and collaborate directly with clients and employers.", icon2: true },
            ].map(({ icon: Icon, title, desc }) => (
              <Card key={title} className="p-6 hover:shadow-md transition-shadow">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <Icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">{title}</h3>
                <p className="text-sm text-muted-foreground">{desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6 bg-primary/5 border-t border-border">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-4xl font-bold font-serif mb-4">Ready to Build Your Future?</h2>
          <p className="text-muted-foreground text-lg mb-8">Join SkillMatch Africa and connect your skills to the opportunities you deserve.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register">
              <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 px-10 py-6 text-base font-semibold">
                Create Free Account <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
            <Link href="/marketplace">
              <Button size="lg" variant="outline" className="px-10 py-6 text-base">
                Browse Talent
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-sidebar text-sidebar-foreground/70 py-8 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Star className="w-4 h-4 text-primary" />
            <span className="font-bold text-sidebar-foreground">SkillMatch Africa</span>
            <span className="text-xs">— Connecting Skills to Opportunities</span>
          </div>
          <p className="text-xs">© 2026 SkillMatch Africa. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

function MessageSquare({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  );
}
