import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { isAuthenticated } from "@/lib/auth";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/Landing";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import Dashboard from "@/pages/Dashboard";
import Marketplace from "@/pages/Marketplace";
import Jobs from "@/pages/Jobs";
import JobDetail from "@/pages/JobDetail";
import PostJob from "@/pages/PostJob";
import Profile from "@/pages/Profile";
import ProfileEdit from "@/pages/ProfileEdit";
import Passport from "@/pages/Passport";
import Roadmap from "@/pages/Roadmap";
import Courses from "@/pages/Courses";
import CourseDetail from "@/pages/CourseDetail";
import MyCourses from "@/pages/MyCourses";
import Applications from "@/pages/Applications";
import Messages from "@/pages/Messages";
import Notifications from "@/pages/Notifications";
import Badges from "@/pages/Badges";
import AiCoach from "@/pages/AiCoach";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30000,
    },
  },
});

function PrivateRoute({ component: Component }: { component: React.ComponentType }) {
  if (!isAuthenticated()) {
    return <Redirect to="/login" />;
  }
  return <Component />;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <Route path="/dashboard">{() => <PrivateRoute component={Dashboard} />}</Route>
      <Route path="/marketplace">{() => <PrivateRoute component={Marketplace} />}</Route>
      <Route path="/jobs/post">{() => <PrivateRoute component={PostJob} />}</Route>
      <Route path="/jobs/:jobId">{() => <PrivateRoute component={JobDetail} />}</Route>
      <Route path="/jobs">{() => <PrivateRoute component={Jobs} />}</Route>
      <Route path="/profile/edit">{() => <PrivateRoute component={ProfileEdit} />}</Route>
      <Route path="/profile/:userId">{() => <PrivateRoute component={Profile} />}</Route>
      <Route path="/passport/:userId">{() => <PrivateRoute component={Passport} />}</Route>
      <Route path="/roadmap">{() => <PrivateRoute component={Roadmap} />}</Route>
      <Route path="/courses/:courseId">{() => <PrivateRoute component={CourseDetail} />}</Route>
      <Route path="/courses">{() => <PrivateRoute component={Courses} />}</Route>
      <Route path="/my-courses">{() => <PrivateRoute component={MyCourses} />}</Route>
      <Route path="/applications">{() => <PrivateRoute component={Applications} />}</Route>
      <Route path="/messages">{() => <PrivateRoute component={Messages} />}</Route>
      <Route path="/notifications">{() => <PrivateRoute component={Notifications} />}</Route>
      <Route path="/badges">{() => <PrivateRoute component={Badges} />}</Route>
      <Route path="/ai-coach">{() => <PrivateRoute component={AiCoach} />}</Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
