import { useRoute, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useQuery } from "@tanstack/react-query";
import type { Job, OutputVariant } from "@shared/schema";
import { VARIANT_PRESETS } from "@shared/schema";
import {
  ArrowLeft,
  Music,
  Play,
  Pause,
  Download,
  Share2,
  CheckCircle2,
  Loader2,
  AlertCircle,
  Clock,
  Volume2,
  FileAudio,
  Image as ImageIcon,
  Archive,
  Terminal,
  RefreshCw,
} from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";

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
      return <CheckCircle2 className="h-4 w-4" />;
    case "failed":
      return <AlertCircle className="h-4 w-4" />;
    case "pending":
      return <Clock className="h-4 w-4" />;
    default:
      return <Loader2 className="h-4 w-4 animate-spin" />;
  }
}

const processingSteps = [
  { key: "uploading", label: "Uploading" },
  { key: "analyzing", label: "Analyzing" },
  { key: "separating", label: "Separating" },
  { key: "processing", label: "Processing" },
  { key: "mastering", label: "Mastering" },
  { key: "exporting", label: "Exporting" },
];

export default function JobDetail() {
  const [, params] = useRoute("/jobs/:id");
  const jobId = params?.id;
  
  const [playingVariant, setPlayingVariant] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("variants");
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const { data: job, isLoading, refetch } = useQuery<Job>({
    queryKey: ["/api/jobs", jobId],
    enabled: !!jobId,
    refetchInterval: (query) => {
      const data = query.state.data;
      if (data && !["completed", "failed"].includes(data.status)) {
        return 2000;
      }
      return false;
    },
  });

  const { data: variants } = useQuery<OutputVariant[]>({
    queryKey: ["/api/jobs", jobId, "variants"],
    enabled: !!jobId && job?.status === "completed",
  });

  const isProcessing = job && !["completed", "failed", "pending"].includes(job.status);
  const currentStepIndex = processingSteps.findIndex(s => s.key === job?.status);

  const togglePlay = (variantType: string) => {
    if (playingVariant === variantType) {
      audioRef.current?.pause();
      setPlayingVariant(null);
    } else {
      setPlayingVariant(variantType);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background pt-20 pb-24 md:pb-8">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse space-y-6">
            <div className="h-8 w-48 bg-muted rounded" />
            <Card>
              <CardContent className="p-8">
                <div className="flex items-center gap-6">
                  <div className="h-24 w-24 rounded-xl bg-muted" />
                  <div className="space-y-3">
                    <div className="h-6 w-48 bg-muted rounded" />
                    <div className="h-4 w-32 bg-muted rounded" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen bg-background pt-20 pb-24 md:pb-8">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8 text-center">
          <h1 className="text-2xl font-bold mb-4">Job not found</h1>
          <Link href="/library">
            <Button variant="outline">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Library
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pt-20 pb-24 md:pb-8">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <Link href="/library">
            <Button variant="ghost" size="sm" className="mb-4" data-testid="button-back">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Library
            </Button>
          </Link>
        </div>

        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-6">
              <div className="h-24 w-24 rounded-xl bg-gradient-to-br from-purple-500 via-pink-500 to-orange-400 flex items-center justify-center flex-shrink-0">
                <Music className="h-12 w-12 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h1 className="text-2xl font-bold truncate">{job.title || "Untitled Track"}</h1>
                    <p className="text-muted-foreground capitalize mt-1">
                      {job.mode.replace("_", " ")}
                    </p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Created {job.createdAt && formatDistanceToNow(new Date(job.createdAt), { addSuffix: true })}
                    </p>
                  </div>
                  <Badge
                    variant="outline"
                    className={cn("flex items-center gap-1.5 px-3 py-1.5", getStatusColor(job.status))}
                  >
                    {getStatusIcon(job.status)}
                    <span className="capitalize">{job.status}</span>
                  </Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {isProcessing && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Loader2 className="h-5 w-5 animate-spin text-blue-500" />
                Processing Your Track
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium capitalize">{job.currentStep || job.status}</span>
                  <span className="text-sm font-medium">{job.progress}%</span>
                </div>
                <Progress value={job.progress || 0} className="h-2" />
              </div>
              
              <div className="flex items-center gap-2 overflow-x-auto pb-2">
                {processingSteps.map((step, index) => {
                  const isCompleted = index < currentStepIndex;
                  const isCurrent = index === currentStepIndex;
                  const isPending = index > currentStepIndex;
                  
                  return (
                    <div key={step.key} className="flex items-center">
                      <div
                        className={cn(
                          "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors",
                          isCompleted && "bg-green-500/10 text-green-500",
                          isCurrent && "bg-blue-500/10 text-blue-500",
                          isPending && "bg-muted text-muted-foreground"
                        )}
                      >
                        {isCompleted && <CheckCircle2 className="h-3 w-3" />}
                        {isCurrent && <Loader2 className="h-3 w-3 animate-spin" />}
                        {step.label}
                      </div>
                      {index < processingSteps.length - 1 && (
                        <div className={cn(
                          "w-4 h-0.5 mx-1",
                          isCompleted ? "bg-green-500" : "bg-muted"
                        )} />
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {job.status === "failed" && (
          <Card className="mb-6 border-destructive/50">
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <div className="h-10 w-10 rounded-full bg-destructive/10 flex items-center justify-center flex-shrink-0">
                  <AlertCircle className="h-5 w-5 text-destructive" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-destructive">Processing Failed</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    {job.errorMessage || "An error occurred while processing your track."}
                  </p>
                  <Button variant="outline" size="sm" className="mt-4" data-testid="button-retry">
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Retry
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {job.status === "completed" && (
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="mb-6">
              <TabsTrigger value="variants" data-testid="tab-variants">
                <Volume2 className="mr-2 h-4 w-4" />
                Variants
              </TabsTrigger>
              <TabsTrigger value="export" data-testid="tab-export">
                <Download className="mr-2 h-4 w-4" />
                Export
              </TabsTrigger>
              <TabsTrigger value="logs" data-testid="tab-logs">
                <Terminal className="mr-2 h-4 w-4" />
                Logs
              </TabsTrigger>
            </TabsList>

            <TabsContent value="variants">
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {Object.entries(VARIANT_PRESETS).map(([key, preset]) => {
                  const variant = variants?.find(v => v.variantType === key);
                  const isPlaying = playingVariant === key;
                  
                  return (
                    <Card
                      key={key}
                      className={cn(
                        "hover-elevate cursor-pointer transition-all",
                        isPlaying && "ring-2 ring-purple-500"
                      )}
                      onClick={() => togglePlay(key)}
                      data-testid={`card-variant-${key}`}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-center gap-4">
                          <div className={cn(
                            "h-14 w-14 rounded-xl flex items-center justify-center transition-transform",
                            isPlaying && "scale-110",
                            key === "authentic" && "bg-emerald-500",
                            key === "hybrid" && "bg-blue-500",
                            key === "polished" && "bg-purple-500",
                            key === "raw" && "bg-orange-500",
                            key === "club" && "bg-pink-500"
                          )}>
                            {isPlaying ? (
                              <Pause className="h-7 w-7 text-white" />
                            ) : (
                              <Play className="h-7 w-7 text-white ml-1" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold">{preset.name}</h3>
                            <p className="text-sm text-muted-foreground truncate">
                              {preset.description}
                            </p>
                            <Badge variant="outline" className="mt-2 text-xs">
                              {preset.targetLufs} LUFS
                            </Badge>
                          </div>
                        </div>
                        
                        <div className="mt-4 h-8 bg-muted/50 rounded-lg overflow-hidden flex items-center px-2">
                          {Array.from({ length: 40 }).map((_, i) => (
                            <div
                              key={i}
                              className={cn(
                                "w-1 mx-px rounded-full transition-all",
                                isPlaying
                                  ? "bg-gradient-to-t from-purple-500 to-pink-500"
                                  : "bg-muted-foreground/30",
                                isPlaying && "animate-pulse"
                              )}
                              style={{
                                height: `${Math.random() * 100}%`,
                                animationDelay: `${i * 50}ms`
                              }}
                            />
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </TabsContent>

            <TabsContent value="export">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Download className="h-5 w-5" />
                    Download Your Track
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <Button variant="outline" className="h-auto py-4 flex-col gap-2" data-testid="button-download-all">
                      <Archive className="h-8 w-8 text-purple-500" />
                      <span className="font-medium">All Variants</span>
                      <span className="text-xs text-muted-foreground">ZIP - 150MB</span>
                    </Button>
                    <Button variant="outline" className="h-auto py-4 flex-col gap-2" data-testid="button-download-stems">
                      <FileAudio className="h-8 w-8 text-blue-500" />
                      <span className="font-medium">Stems</span>
                      <span className="text-xs text-muted-foreground">ZIP - 80MB</span>
                    </Button>
                    <Button variant="outline" className="h-auto py-4 flex-col gap-2" data-testid="button-download-waveforms">
                      <ImageIcon className="h-8 w-8 text-green-500" />
                      <span className="font-medium">Waveforms</span>
                      <span className="text-xs text-muted-foreground">PNG - 5MB</span>
                    </Button>
                    <Button variant="outline" className="h-auto py-4 flex-col gap-2" data-testid="button-download-clips">
                      <Share2 className="h-8 w-8 text-pink-500" />
                      <span className="font-medium">Social Clips</span>
                      <span className="text-xs text-muted-foreground">15s & 30s</span>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="logs">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Terminal className="h-5 w-5" />
                    Processing Logs
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[400px] rounded-lg bg-muted/30 p-4">
                    <pre className="text-xs font-mono text-muted-foreground whitespace-pre-wrap">
                      {job.logs || "No logs available for this job."}
                    </pre>
                  </ScrollArea>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        )}
      </div>
    </div>
  );
}
