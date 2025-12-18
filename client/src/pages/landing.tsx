import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Music, 
  Mic, 
  Sparkles, 
  Wand2, 
  Users, 
  Zap, 
  Play,
  ArrowRight,
  Headphones,
  Layers,
  Volume2
} from "lucide-react";

const features = [
  {
    icon: Mic,
    title: "Live Freestyle Recording",
    description: "Record your freestyles directly in the browser with professional-grade audio capture and real-time VU metering.",
    gradient: "from-purple-500 to-pink-500",
  },
  {
    icon: Users,
    title: "Multi-Voice Support",
    description: "Collaborate with multiple artists. Our AI automatically separates and balances each voice in the mix.",
    gradient: "from-blue-500 to-cyan-500",
  },
  {
    icon: Wand2,
    title: "5 Mastering Variants",
    description: "Get Authentic, Hybrid, Polished, Raw, and Club versions of your track - each optimized for different vibes.",
    gradient: "from-orange-500 to-red-500",
  },
  {
    icon: Zap,
    title: "AI-Powered Processing",
    description: "Automatic stem separation, noise reduction, EQ balancing, and professional mastering in minutes.",
    gradient: "from-green-500 to-emerald-500",
  },
  {
    icon: Layers,
    title: "Stem Separation",
    description: "Extract vocals, beats, and instruments from any track. Mix and match elements for unique creations.",
    gradient: "from-violet-500 to-purple-500",
  },
  {
    icon: Headphones,
    title: "Radio-Ready Output",
    description: "LUFS-normalized masters ready for streaming platforms, radio, and club systems.",
    gradient: "from-pink-500 to-rose-500",
  },
];

const variants = [
  { name: "Authentic", lufs: "-14", color: "bg-emerald-500", description: "Raw, natural feel" },
  { name: "Hybrid", lufs: "-12", color: "bg-blue-500", description: "Balanced warmth" },
  { name: "Polished", lufs: "-9", color: "bg-purple-500", description: "Radio-ready" },
  { name: "Raw", lufs: "-16", color: "bg-orange-500", description: "Maximum authenticity" },
  { name: "Club", lufs: "-7", color: "bg-pink-500", description: "Loud and punchy" },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <section className="relative overflow-hidden pt-24 pb-20 md:pt-32 md:pb-32">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-900/20 via-background to-pink-900/20" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-purple-600/20 via-transparent to-transparent" />
        
        <div className="absolute top-20 left-10 w-72 h-72 bg-purple-500/30 rounded-full blur-[100px] animate-pulse" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-pink-500/20 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: "1s" }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-500/10 rounded-full blur-[150px]" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <Badge variant="secondary" className="mb-6 px-4 py-2 text-sm bg-purple-500/10 border-purple-500/20 text-purple-400" data-testid="badge-beta">
              <Sparkles className="mr-2 h-3 w-3" />
              AI-Powered Music Production
            </Badge>
            
            <h1 className="text-4xl font-bold tracking-tight sm:text-6xl lg:text-7xl">
              <span className="block text-foreground">Turn Your Freestyle Into</span>
              <span className="block mt-2 bg-gradient-to-r from-purple-400 via-pink-400 to-orange-400 bg-clip-text text-transparent">
                Radio-Ready Hits
              </span>
            </h1>
            
            <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground sm:text-xl">
              Upload your vocals, add a beat, and let our AI master your track into 5 professional variants. 
              No studio needed. No experience required.
            </p>
            
            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button 
                size="lg" 
                className="h-14 px-8 text-lg bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400 hover:from-purple-600 hover:via-pink-600 hover:to-orange-500 text-white border-0 shadow-lg shadow-purple-500/25"
                data-testid="button-get-started"
                onClick={() => alert('Login disabled for Codespace development.')}
              >
                Start Creating Free
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              <Button 
                size="lg" 
                variant="outline" 
                className="h-14 px-8 text-lg border-purple-500/30 hover:bg-purple-500/10"
                data-testid="button-watch-demo"
              >
                <Play className="mr-2 h-5 w-5" />
                Watch Demo
              </Button>
            </div>

            <div className="mt-16 flex items-center justify-center gap-8 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-green-500" />
                Free to start
              </div>
              <div className="flex items-center gap-2">
                <Volume2 className="h-4 w-4" />
                Pro-quality output
              </div>
              <div className="flex items-center gap-2">
                <Zap className="h-4 w-4" />
                Minutes, not hours
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 border-t border-border/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold sm:text-4xl">
              5 Unique Mastering Styles
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Every track gets 5 professionally mastered variants, each with its own character
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            {variants.map((variant) => (
              <Card 
                key={variant.name} 
                className="relative overflow-hidden group hover-elevate active-elevate-2 cursor-pointer"
                data-testid={`card-variant-${variant.name.toLowerCase()}`}
              >
                <CardContent className="p-4 text-center">
                  <div className={`mx-auto mb-3 h-12 w-12 rounded-full ${variant.color} flex items-center justify-center shadow-lg`}>
                    <Music className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="font-semibold text-sm">{variant.name}</h3>
                  <p className="text-xs text-muted-foreground mt-1">{variant.description}</p>
                  <Badge variant="outline" className="mt-2 text-xs">
                    {variant.lufs} LUFS
                  </Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-gradient-to-b from-background via-purple-950/5 to-background">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold sm:text-4xl">
              Everything You Need to Create
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Professional-grade tools powered by cutting-edge AI
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <Card 
                  key={feature.title} 
                  className="relative overflow-hidden group hover-elevate"
                  data-testid={`card-feature-${feature.title.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  <CardContent className="p-6">
                    <div className={`mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${feature.gradient} shadow-lg`}>
                      <Icon className="h-6 w-6 text-white" />
                    </div>
                    <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                      {feature.description}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-20 border-t border-border/40">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold sm:text-4xl mb-6">
            Ready to Create Your Next Hit?
          </h2>
          <p className="text-lg text-muted-foreground mb-10">
            Join thousands of artists using Rap Caviar AI to produce professional tracks
          </p>
          <Button 
            size="lg" 
            className="h-14 px-10 text-lg bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400 hover:from-purple-600 hover:via-pink-600 hover:to-orange-500 text-white border-0 shadow-lg shadow-purple-500/25"
            data-testid="button-cta-bottom"
            onClick={() => alert('Login disabled for Codespace development.')}
          >
            Get Started for Free
            <Sparkles className="ml-2 h-5 w-5" />
          </Button>
        </div>
      </section>

      <footer className="border-t border-border/40 py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-purple-500 via-pink-500 to-orange-400 flex items-center justify-center">
                <Music className="h-4 w-4 text-white" />
              </div>
              <span className="font-semibold">Rap Caviar AI</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Powered by advanced AI. Made for artists.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
