import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import type { Job } from "@shared/schema";
import { 
  Plus, 
  Music, 
  Mic, 
  Upload, 
  Clock, 
  CheckCircle2, 
  Loader2,
  ArrowRight,
  Sparkles,
  TrendingUp,
  AlertCircle
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";

const createModes = [
  {
    id: "text_prompt",
    title: "Text to Music",
    description: "Describe your vibe and let AI generate a beat",
    icon: Sparkles,
    gradient: "from-purple-500 to-pink-500",
    href: "/create?mode=text_prompt",
  },
  {
    id: "freestyle_upload",
    title: "Upload Freestyle",
    description: "Upload your vocals and beat for processing",
    icon: Upload,
    gradient: "from-blue-500 to-cyan-500",
    href: "/create?mode=freestyle_upload",
  },
  {
    id: "live_recording",
    title: "Record Live",
    description: "Record your freestyle directly in the browser",
    icon: Mic,
    gradient: "from-orange-500 to-red-500",
    href: "/create?mode=live_recording",
  },
];

function getStatusColor(status: string) {
  switch (status) {
    case "completed":
      return "bg-green-500/10 text-green-500 border-green-500/20";
    case "failed":
      return "bg-red-500/10 text-red-500 border-red-500/20";
    case "pending":
      return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20";
    default:
      return "bg-blue-500/10 text-blue-500 border-blue-500/20";
  }
}

function getStatusIcon(status: string) {
  switch (status) {
    case "completed":
      return <CheckCircle2 className="h-3 w-3" />;
    case "failed":
      return <AlertCircle className="h-3 w-3" />;
    case "pending":
      return <Clock className="h-3 w-3" />;
    default:
      return <Loader2 className="h-3 w-3 animate-spin" />;
  }
}

export default function Home() {
  const { user } = useAuth();

  const { data: jobs, isLoading: jobsLoading } = useQuery<Job[]>({
    queryKey: ["/api/jobs"],
  });

  const recentJobs = jobs?.slice(0, 5) || [];
  const processingJobs = jobs?.filter(j => 
    !["completed", "failed", "pending"].includes(j.status)
  ) || [];

  return (
    <div className="min-h-screen bg-background pt-20 pb-24 md:pb-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">
            Welcome back, {user?.firstName || "Artist"}
          </h1>
          <p className="text-muted-foreground mt-1">
            Create something amazing today
          </p>
        </div>

        <section className="mb-12">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Plus className="h-5 w-5 text-purple-500" />
            Create New Track
          </h2>
          <div className="grid gap-4 md:grid-cols-3">
            {createModes.map((mode) => {
              const Icon = mode.icon;
              return (
                <Link key={mode.id} href={mode.href}>
                  <Card 
                    className="h-full hover-elevate active-elevate-2 cursor-pointer group"
                    data-testid={`card-create-${mode.id}`}
                  >
                    <CardContent className="p-6">
                      <div className={`mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${mode.gradient} shadow-lg group-hover:scale-110 transition-transform`}>
                        <Icon className="h-6 w-6 text-white" />
                      </div>
                      <h3 className="font-semibold mb-1 flex items-center gap-2">
                        {mode.title}
                        <ArrowRight className="h-4 w-4 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {mode.description}
                      </p>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </section>

        {processingJobs.length > 0 && (
          <section className="mb-12">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Loader2 className="h-5 w-5 text-blue-500 animate-spin" />
              Currently Processing
            </h2>
            <div className="space-y-3">
              {processingJobs.map((job) => (
                <Link key={job.id} href={`/jobs/${job.id}`}>
                  <Card className="hover-elevate cursor-pointer" data-testid={`card-processing-job-${job.id}`}>
                    <CardContent className="p-4 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
                          <Music className="h-5 w-5 text-white" />
                        </div>
                        <div>
                          <p className="font-medium">{job.title || "Untitled Track"}</p>
                          <p className="text-sm text-muted-foreground capitalize">
                            {job.currentStep || job.status}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="w-32 h-2 rounded-full bg-muted overflow-hidden">
                          <div 
                            className="h-full bg-gradient-to-r from-blue-500 to-cyan-500 transition-all"
                            style={{ width: `${job.progress || 0}%` }}
                          />
                        </div>
                        <span className="text-sm font-medium w-10 text-right">{job.progress || 0}%</span>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </section>
        )}

        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Clock className="h-5 w-5 text-muted-foreground" />
              Recent Projects
            </h2>
            <Link href="/library">
              <Button variant="ghost" size="sm" data-testid="button-view-all">
                View All
                <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            </Link>
          </div>

          {jobsLoading ? (
            <div className="grid gap-3">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-4 flex items-center gap-4">
                    <div className="h-12 w-12 rounded-lg bg-muted" />
                    <div className="flex-1">
                      <div className="h-4 w-32 bg-muted rounded mb-2" />
                      <div className="h-3 w-24 bg-muted rounded" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : recentJobs.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <div className="mx-auto mb-4 h-16 w-16 rounded-full bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center">
                  <Music className="h-8 w-8 text-purple-500" />
                </div>
                <h3 className="font-semibold mb-2">No projects yet</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Create your first track to get started
                </p>
                <Link href="/create">
                  <Button className="bg-gradient-to-r from-purple-500 to-pink-500 text-white border-0" data-testid="button-create-first">
                    <Plus className="mr-2 h-4 w-4" />
                    Create Track
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-3">
              {recentJobs.map((job) => (
                <Link key={job.id} href={`/jobs/${job.id}`}>
                  <Card className="hover-elevate cursor-pointer" data-testid={`card-job-${job.id}`}>
                    <CardContent className="p-4 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                          <Music className="h-6 w-6 text-white" />
                        </div>
                        <div>
                          <p className="font-medium">{job.title || "Untitled Track"}</p>
                          <p className="text-sm text-muted-foreground">
                            {job.createdAt && formatDistanceToNow(new Date(job.createdAt), { addSuffix: true })}
                          </p>
                        </div>
                      </div>
                      <Badge 
                        variant="outline" 
                        className={`${getStatusColor(job.status)} flex items-center gap-1`}
                      >
                        {getStatusIcon(job.status)}
                        <span className="capitalize">{job.status}</span>
                      </Badge>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="mt-12">
          <Card className="bg-gradient-to-br from-purple-500/10 via-pink-500/5 to-orange-500/10 border-purple-500/20">
            <CardContent className="p-6 flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                <div className="h-14 w-14 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-lg">
                  <TrendingUp className="h-7 w-7 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg">Pro Features Coming Soon</h3>
                  <p className="text-sm text-muted-foreground">
                    Voice cloning, AI lyric enhancement, and more
                  </p>
                </div>
              </div>
              <Button variant="outline" className="border-purple-500/30 hover:bg-purple-500/10" data-testid="button-notify-me">
                Notify Me
                <Sparkles className="ml-2 h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
}
