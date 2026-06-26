import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Star } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-6">
      <div className="text-center max-w-md">
        <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-6">
          <Star className="w-8 h-8 text-primary" />
        </div>
        <h1 className="text-6xl font-bold font-serif mb-3 text-primary">404</h1>
        <h2 className="text-xl font-bold mb-3">Page Not Found</h2>
        <p className="text-muted-foreground mb-8">
          The page you're looking for doesn't exist or has been moved. Let's get you back on track.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/"><Button className="bg-primary text-primary-foreground">Go Home</Button></Link>
          <Link href="/dashboard"><Button variant="outline">Dashboard</Button></Link>
        </div>
      </div>
    </div>
  );
}
