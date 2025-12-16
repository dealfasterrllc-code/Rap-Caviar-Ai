import { useState, useRef, useCallback, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  Sparkles,
  Upload,
  Mic,
  Music,
  FileAudio,
  Trash2,
  Play,
  Pause,
  Square,
  Circle,
  Headphones,
  Volume2,
  X,
  ArrowRight,
  Wand2,
  Info,
  CheckCircle2,
} from "lucide-react";
import { cn } from "@/lib/utils";

type CreationMode = "text_prompt" | "freestyle_upload" | "live_recording";

interface UploadedFile {
  id: string;
  file: File;
  role: "vocal" | "beat" | "reference" | "adlib";
  duration?: number;
  waveformUrl?: string;
}

const genrePills = [
  "Hip-Hop", "Trap", "Boom Bap", "Drill", "Lo-Fi", 
  "R&B", "Soul", "Pop", "Electronic", "Afrobeats"
];

const moodPills = [
  "Aggressive", "Chill", "Energetic", "Melancholic", 
  "Confident", "Dark", "Uplifting", "Smooth"
];

export default function Create() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const searchParams = new URLSearchParams(window.location.search);
  const initialMode = (searchParams.get("mode") as CreationMode) || "freestyle_upload";
  
  const [mode, setMode] = useState<CreationMode>(initialMode);
  const [title, setTitle] = useState("");
  const [prompt, setPrompt] = useState("");
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  const [selectedMoods, setSelectedMoods] = useState<string[]>([]);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [recordingMode, setRecordingMode] = useState<"headphone" | "room">("headphone");
  const [voiceConsentChecked, setVoiceConsentChecked] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  const createJobMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const res = await fetch("/api/jobs", {
        method: "POST",
        body: formData,
        credentials: "include",
      });
      if (!res.ok) {
        const error = await res.text();
        throw new Error(error || "Failed to create job");
      }
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/jobs"] });
      toast({
        title: "Track created!",
        description: "Your track is now being processed.",
      });
      navigate(`/jobs/${data.id}`);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    const newFiles: UploadedFile[] = Array.from(files).map((file) => {
      const role = file.name.toLowerCase().includes("beat") || 
                   file.name.toLowerCase().includes("instrumental") 
                   ? "beat" : "vocal";
      return {
        id: crypto.randomUUID(),
        file,
        role,
      };
    });

    setUploadedFiles((prev) => [...prev, ...newFiles]);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const files = e.dataTransfer.files;
    if (!files) return;

    const newFiles: UploadedFile[] = Array.from(files)
      .filter((f) => f.type.startsWith("audio/"))
      .map((file) => {
        const role = file.name.toLowerCase().includes("beat") ? "beat" : "vocal";
        return {
          id: crypto.randomUUID(),
          file,
          role,
        };
      });

    setUploadedFiles((prev) => [...prev, ...newFiles]);
  }, []);

  const removeFile = (id: string) => {
    setUploadedFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const updateFileRole = (id: string, role: UploadedFile["role"]) => {
    setUploadedFiles((prev) =>
      prev.map((f) => (f.id === id ? { ...f, role } : f))
    );
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const audioContext = new AudioContext();
      const source = audioContext.createMediaStreamSource(stream);
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      analyserRef.current = analyser;

      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        audioChunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/wav" });
        const file = new File([audioBlob], `recording-${Date.now()}.wav`, {
          type: "audio/wav",
        });
        setUploadedFiles((prev) => [
          ...prev,
          { id: crypto.randomUUID(), file, role: "vocal" },
        ]);
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);

      const updateLevel = () => {
        if (analyserRef.current) {
          const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
          analyserRef.current.getByteFrequencyData(dataArray);
          const average = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
          setAudioLevel(average / 255);
        }
        if (isRecording) {
          animationFrameRef.current = requestAnimationFrame(updateLevel);
        }
      };
      updateLevel();
    } catch (error) {
      toast({
        title: "Microphone Error",
        description: "Could not access your microphone. Please check permissions.",
        variant: "destructive",
      });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    }
  };

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRecording) {
      interval = setInterval(() => {
        setRecordingTime((t) => t + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRecording]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const handleSubmit = () => {
    if (mode === "text_prompt" && !prompt.trim()) {
      toast({
        title: "Missing prompt",
        description: "Please describe the music you want to create.",
        variant: "destructive",
      });
      return;
    }

    if ((mode === "freestyle_upload" || mode === "live_recording") && uploadedFiles.length === 0) {
      toast({
        title: "No files",
        description: "Please upload or record at least one audio file.",
        variant: "destructive",
      });
      return;
    }

    const formData = new FormData();
    formData.append("mode", mode);
    formData.append("title", title || "Untitled Track");
    
    if (mode === "text_prompt") {
      const fullPrompt = [
        prompt,
        selectedGenres.length > 0 && `Genre: ${selectedGenres.join(", ")}`,
        selectedMoods.length > 0 && `Mood: ${selectedMoods.join(", ")}`,
      ].filter(Boolean).join("\n");
      formData.append("prompt", fullPrompt);
    }

    uploadedFiles.forEach((uf, idx) => {
      formData.append(`file_${idx}`, uf.file);
      formData.append(`role_${idx}`, uf.role);
    });

    if (voiceConsentChecked) {
      formData.append("voiceConsent", "true");
    }

    createJobMutation.mutate(formData);
  };

  const toggleGenre = (genre: string) => {
    setSelectedGenres((prev) =>
      prev.includes(genre) ? prev.filter((g) => g !== genre) : [...prev, genre]
    );
  };

  const toggleMood = (mood: string) => {
    setSelectedMoods((prev) =>
      prev.includes(mood) ? prev.filter((m) => m !== mood) : [...prev, mood]
    );
  };

  return (
    <div className="min-h-screen bg-background pt-20 pb-24 md:pb-8">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold mb-2">Create Your Track</h1>
          <p className="text-muted-foreground">
            Choose how you want to create your music
          </p>
        </div>

        <Tabs value={mode} onValueChange={(v) => setMode(v as CreationMode)} className="space-y-8">
          <TabsList className="grid w-full grid-cols-3 h-auto p-1 bg-muted/50">
            <TabsTrigger
              value="text_prompt"
              className="flex flex-col gap-1 py-3 data-[state=active]:bg-gradient-to-br data-[state=active]:from-purple-500/20 data-[state=active]:to-pink-500/20"
              data-testid="tab-text-prompt"
            >
              <Sparkles className="h-5 w-5" />
              <span className="text-xs sm:text-sm">Text to Music</span>
            </TabsTrigger>
            <TabsTrigger
              value="freestyle_upload"
              className="flex flex-col gap-1 py-3 data-[state=active]:bg-gradient-to-br data-[state=active]:from-blue-500/20 data-[state=active]:to-cyan-500/20"
              data-testid="tab-freestyle-upload"
            >
              <Upload className="h-5 w-5" />
              <span className="text-xs sm:text-sm">Upload Files</span>
            </TabsTrigger>
            <TabsTrigger
              value="live_recording"
              className="flex flex-col gap-1 py-3 data-[state=active]:bg-gradient-to-br data-[state=active]:from-orange-500/20 data-[state=active]:to-red-500/20"
              data-testid="tab-live-recording"
            >
              <Mic className="h-5 w-5" />
              <span className="text-xs sm:text-sm">Record Live</span>
            </TabsTrigger>
          </TabsList>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-4">
                <Input
                  placeholder="Track Title (optional)"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="text-lg font-medium"
                  data-testid="input-title"
                />
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <TabsContent value="text_prompt" className="mt-0 space-y-6">
                <div>
                  <Label htmlFor="prompt" className="text-base font-medium mb-2 block">
                    Describe your music
                  </Label>
                  <Textarea
                    id="prompt"
                    placeholder="A hard-hitting trap beat with dark synths and heavy 808s. The vibe should feel aggressive but with a melodic hook..."
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    className="min-h-[120px] text-base resize-none"
                    data-testid="textarea-prompt"
                  />
                  <p className="text-xs text-muted-foreground mt-2">
                    {prompt.length}/1000 characters
                  </p>
                </div>

                <div>
                  <Label className="text-sm font-medium mb-3 block">Genre</Label>
                  <div className="flex flex-wrap gap-2">
                    {genrePills.map((genre) => (
                      <Badge
                        key={genre}
                        variant={selectedGenres.includes(genre) ? "default" : "outline"}
                        className={cn(
                          "cursor-pointer transition-all",
                          selectedGenres.includes(genre)
                            ? "bg-purple-500 hover:bg-purple-600"
                            : "hover:bg-purple-500/10"
                        )}
                        onClick={() => toggleGenre(genre)}
                        data-testid={`badge-genre-${genre.toLowerCase().replace(/\s+/g, '-')}`}
                      >
                        {genre}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <Label className="text-sm font-medium mb-3 block">Mood</Label>
                  <div className="flex flex-wrap gap-2">
                    {moodPills.map((mood) => (
                      <Badge
                        key={mood}
                        variant={selectedMoods.includes(mood) ? "default" : "outline"}
                        className={cn(
                          "cursor-pointer transition-all",
                          selectedMoods.includes(mood)
                            ? "bg-pink-500 hover:bg-pink-600"
                            : "hover:bg-pink-500/10"
                        )}
                        onClick={() => toggleMood(mood)}
                        data-testid={`badge-mood-${mood.toLowerCase()}`}
                      >
                        {mood}
                      </Badge>
                    ))}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="freestyle_upload" className="mt-0 space-y-6">
                <div
                  className={cn(
                    "border-2 border-dashed rounded-xl p-8 text-center transition-colors",
                    "border-border hover:border-purple-500/50 hover:bg-purple-500/5"
                  )}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={handleDrop}
                  data-testid="dropzone"
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="audio/*"
                    multiple
                    className="hidden"
                    onChange={handleFileUpload}
                    data-testid="input-file"
                  />
                  <div className="mx-auto mb-4 h-16 w-16 rounded-full bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center">
                    <Upload className="h-8 w-8 text-purple-500" />
                  </div>
                  <h3 className="font-semibold mb-1">Drop your files here</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    WAV, MP3, FLAC, or OGG (up to 100MB each)
                  </p>
                  <Button
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                    className="border-purple-500/30 hover:bg-purple-500/10"
                    data-testid="button-browse-files"
                  >
                    <FileAudio className="mr-2 h-4 w-4" />
                    Browse Files
                  </Button>
                </div>

                {uploadedFiles.length > 0 && (
                  <div className="space-y-3">
                    <Label className="text-sm font-medium">Uploaded Files</Label>
                    {uploadedFiles.map((uf) => (
                      <Card key={uf.id} className="p-4" data-testid={`card-file-${uf.id}`}>
                        <div className="flex items-center gap-4">
                          <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center flex-shrink-0">
                            <Music className="h-5 w-5 text-white" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium truncate">{uf.file.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {(uf.file.size / (1024 * 1024)).toFixed(2)} MB
                            </p>
                          </div>
                          <select
                            value={uf.role}
                            onChange={(e) => updateFileRole(uf.id, e.target.value as UploadedFile["role"])}
                            className="h-9 rounded-md border border-border bg-background px-3 text-sm"
                            data-testid={`select-role-${uf.id}`}
                          >
                            <option value="vocal">Vocal</option>
                            <option value="beat">Beat</option>
                            <option value="reference">Reference</option>
                            <option value="adlib">Adlib</option>
                          </select>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => removeFile(uf.id)}
                            className="text-destructive hover:text-destructive"
                            data-testid={`button-remove-${uf.id}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </Card>
                    ))}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="live_recording" className="mt-0 space-y-6">
                <div className="text-center py-8">
                  <div className="mb-6 flex justify-center gap-4">
                    <Button
                      variant={recordingMode === "headphone" ? "default" : "outline"}
                      onClick={() => setRecordingMode("headphone")}
                      className={recordingMode === "headphone" ? "bg-purple-500 hover:bg-purple-600" : ""}
                      data-testid="button-headphone-mode"
                    >
                      <Headphones className="mr-2 h-4 w-4" />
                      Headphones
                    </Button>
                    <Button
                      variant={recordingMode === "room" ? "default" : "outline"}
                      onClick={() => setRecordingMode("room")}
                      className={recordingMode === "room" ? "bg-purple-500 hover:bg-purple-600" : ""}
                      data-testid="button-room-mode"
                    >
                      <Volume2 className="mr-2 h-4 w-4" />
                      Room
                    </Button>
                  </div>

                  <div className="relative mx-auto w-40 h-40 mb-6">
                    <div
                      className={cn(
                        "absolute inset-0 rounded-full transition-all duration-150",
                        isRecording
                          ? "bg-red-500/20 animate-pulse"
                          : "bg-gradient-to-br from-purple-500/20 to-pink-500/20"
                      )}
                      style={{
                        transform: isRecording ? `scale(${1 + audioLevel * 0.3})` : "scale(1)",
                      }}
                    />
                    <div className="absolute inset-4 rounded-full bg-card flex items-center justify-center">
                      {isRecording ? (
                        <div className="text-center">
                          <Circle className="h-4 w-4 text-red-500 mx-auto mb-1 animate-pulse" />
                          <span className="text-2xl font-mono font-bold">
                            {formatTime(recordingTime)}
                          </span>
                        </div>
                      ) : (
                        <Mic className="h-12 w-12 text-purple-500" />
                      )}
                    </div>
                  </div>

                  {isRecording && (
                    <div className="w-64 mx-auto mb-6">
                      <div className="h-2 rounded-full bg-muted overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-green-500 via-yellow-500 to-red-500 transition-all duration-75"
                          style={{ width: `${audioLevel * 100}%` }}
                        />
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">Input Level</p>
                    </div>
                  )}

                  <div className="flex justify-center gap-4">
                    {isRecording ? (
                      <Button
                        size="lg"
                        variant="destructive"
                        onClick={stopRecording}
                        className="h-14 px-8"
                        data-testid="button-stop-recording"
                      >
                        <Square className="mr-2 h-5 w-5" />
                        Stop Recording
                      </Button>
                    ) : (
                      <Button
                        size="lg"
                        onClick={startRecording}
                        className="h-14 px-8 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white border-0"
                        data-testid="button-start-recording"
                      >
                        <Circle className="mr-2 h-5 w-5 fill-current" />
                        Start Recording
                      </Button>
                    )}
                  </div>

                  {uploadedFiles.length > 0 && (
                    <div className="mt-8 space-y-3">
                      <Label className="text-sm font-medium">Recorded Takes</Label>
                      {uploadedFiles.map((uf) => (
                        <Card key={uf.id} className="p-4 mx-auto max-w-md" data-testid={`card-recording-${uf.id}`}>
                          <div className="flex items-center gap-4">
                            <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center">
                              <Mic className="h-5 w-5 text-white" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium truncate">{uf.file.name}</p>
                              <p className="text-xs text-muted-foreground">
                                {(uf.file.size / (1024 * 1024)).toFixed(2)} MB
                              </p>
                            </div>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => removeFile(uf.id)}
                              className="text-destructive hover:text-destructive"
                              data-testid={`button-remove-recording-${uf.id}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>
              </TabsContent>

              <div className="pt-4 border-t border-border space-y-4">
                <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50">
                  <Checkbox
                    id="voice-consent"
                    checked={voiceConsentChecked}
                    onCheckedChange={(c) => setVoiceConsentChecked(c === true)}
                    data-testid="checkbox-consent"
                  />
                  <div className="space-y-1">
                    <Label htmlFor="voice-consent" className="text-sm font-medium cursor-pointer">
                      Voice Cloning Consent (Optional)
                    </Label>
                    <p className="text-xs text-muted-foreground">
                      I consent to having my voice analyzed for generating AI adlibs and harmonies.
                      This data will only be used for this project.
                    </p>
                  </div>
                </div>

                <Button
                  size="lg"
                  className="w-full h-14 text-lg bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400 hover:from-purple-600 hover:via-pink-600 hover:to-orange-500 text-white border-0 shadow-lg shadow-purple-500/25"
                  onClick={handleSubmit}
                  disabled={createJobMutation.isPending}
                  data-testid="button-create-track"
                >
                  {createJobMutation.isPending ? (
                    <>
                      <div className="mr-2 h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <Wand2 className="mr-2 h-5 w-5" />
                      Create Track
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </Tabs>
      </div>
    </div>
  );
}
