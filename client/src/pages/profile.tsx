import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useQuery } from "@tanstack/react-query";
import type { Job } from "@shared/schema";
import {
  User,
  Music,
  Calendar,
  LogOut,
  Settings,
  Shield,
  Zap,
  Crown,
  TrendingUp,
  CheckCircle2,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export default function Profile() {
  const { user } = useAuth();

  const { data: jobs } = useQuery<Job[]>({
    queryKey: ["/api/jobs"],
  });

  const completedJobs = jobs?.filter(j => j.status === "completed") || [];
  const totalJobs = jobs?.length || 0;

  return (
    <div className="min-h-screen bg-background pt-20 pb-24 md:pb-8">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8">
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <Avatar className="h-24 w-24 border-4 border-purple-500/50">
                <AvatarImage src={user?.profileImageUrl || undefined} />
                <AvatarFallback className="bg-gradient-to-br from-purple-500 to-pink-500 text-white text-2xl">
                  {user?.firstName?.charAt(0) || user?.email?.charAt(0) || "U"}
                </AvatarFallback>
              </Avatar>
              
              <div className="flex-1 text-center sm:text-left">
                <h1 className="text-2xl font-bold">
                  {user?.firstName} {user?.lastName}
                </h1>
                <p className="text-muted-foreground">{user?.email}</p>
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mt-3">
                  <Badge variant="outline" className="bg-purple-500/10 text-purple-500 border-purple-500/20">
                    <Zap className="mr-1 h-3 w-3" />
                    Free Plan
                  </Badge>
                  <Badge variant="outline" className="text-muted-foreground">
                    <Calendar className="mr-1 h-3 w-3" />
                    Joined {user?.createdAt && formatDistanceToNow(new Date(user.createdAt), { addSuffix: true })}
                  </Badge>
                </div>
              </div>
              
              <div className="flex flex-col gap-2">
                <Button variant="outline" size="sm" data-testid="button-settings">
                  <Settings className="mr-2 h-4 w-4" />
                  Settings
                </Button>
                <Button variant="outline" size="sm" asChild className="text-destructive hover:text-destructive" data-testid="button-logout-profile">
                  <a href="/api/logout">
                    <LogOut className="mr-2 h-4 w-4" />
                    Log out
                  </a>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-4 sm:grid-cols-3 mb-6">
          <Card>
            <CardContent className="p-4 text-center">
              <div className="mx-auto mb-2 h-10 w-10 rounded-full bg-purple-500/10 flex items-center justify-center">
                <Music className="h-5 w-5 text-purple-500" />
              </div>
              <p className="text-2xl font-bold">{totalJobs}</p>
              <p className="text-sm text-muted-foreground">Total Tracks</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4 text-center">
              <div className="mx-auto mb-2 h-10 w-10 rounded-full bg-green-500/10 flex items-center justify-center">
                <CheckCircle2 className="h-5 w-5 text-green-500" />
              </div>
              <p className="text-2xl font-bold">{completedJobs.length}</p>
              <p className="text-sm text-muted-foreground">Completed</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4 text-center">
              <div className="mx-auto mb-2 h-10 w-10 rounded-full bg-blue-500/10 flex items-center justify-center">
                <TrendingUp className="h-5 w-5 text-blue-500" />
              </div>
              <p className="text-2xl font-bold">{completedJobs.length * 5}</p>
              <p className="text-sm text-muted-foreground">Variants Created</p>
            </CardContent>
          </Card>
        </div>

        <Card className="mb-6 bg-gradient-to-br from-purple-500/10 via-pink-500/5 to-orange-500/10 border-purple-500/20">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <div className="h-16 w-16 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-lg">
                <Crown className="h-8 w-8 text-white" />
              </div>
              <div className="flex-1 text-center sm:text-left">
                <h3 className="text-lg font-semibold">Upgrade to Pro</h3>
                <p className="text-sm text-muted-foreground">
                  Unlock voice cloning, AI lyric enhancement, unlimited tracks, and priority processing.
                </p>
              </div>
              <Button className="bg-gradient-to-r from-purple-500 to-pink-500 text-white border-0" data-testid="button-upgrade">
                Upgrade Now
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Privacy & Security
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Voice Cloning Consent</p>
                <p className="text-sm text-muted-foreground">
                  Control how your voice data is used
                </p>
              </div>
              <Button variant="outline" size="sm" data-testid="button-manage-consent">
                Manage
              </Button>
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Download Your Data</p>
                <p className="text-sm text-muted-foreground">
                  Get a copy of all your projects and data
                </p>
              </div>
              <Button variant="outline" size="sm" data-testid="button-download-data">
                Request
              </Button>
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-destructive">Delete Account</p>
                <p className="text-sm text-muted-foreground">
                  Permanently delete your account and all data
                </p>
              </div>
              <Button variant="outline" size="sm" className="text-destructive hover:text-destructive" data-testid="button-delete-account">
                Delete
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
