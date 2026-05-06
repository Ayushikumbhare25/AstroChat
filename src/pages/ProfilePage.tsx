// src/pages/Profile.tsx
import { useState } from "react";
import { updateProfile } from "@/api/auth";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Sparkles, Globe, User as UserIcon, FileText, Loader2, X } from "lucide-react";

const Profile = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    displayName: "",
    languages: "",
    bio: "",
  });

  const languageList = form.languages
    .split(",")
    .map((l) => l.trim())
    .filter(Boolean);

  const initials = form.displayName
    ? form.displayName
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "?";

  const removeLanguage = (lang: string) => {
    const remaining = languageList.filter((l) => l !== lang);
    setForm({ ...form, languages: remaining.join(", ") });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.displayName.trim()) {
      toast({
        title: "Display name required",
        description: "Please enter your display name before saving.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem("token") ?? "";
      await updateProfile(
        {
          displayName: form.displayName,
          languages: languageList,
          bio: form.bio,
          specializations: [],
        },
        token,
      );
      toast({
        title: "Profile updated",
        description: "Your changes have been saved successfully.",
      });
    } catch (err) {
      toast({
        title: "Something went wrong",
        description: "We couldn't save your profile. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-24 pb-16 px-4">
        <div className="max-w-3xl mx-auto">
          {/* Header */}
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium mb-4">
              <Sparkles className="h-3.5 w-3.5" />
              Your Profile
            </div>
            <h1 className="text-3xl md:text-4xl font-bold font-heading text-foreground">
              Manage your profile
            </h1>
            <p className="mt-3 text-muted-foreground max-w-xl mx-auto">
              Keep your information up to date so astrologers can offer you the most personalized guidance.
            </p>
          </div>

          {/* Preview card */}
          <Card className="mb-6 border-border/60">
            <CardContent className="flex flex-col sm:flex-row items-center gap-5 p-6">
              <Avatar className="h-20 w-20 border-2 border-primary/30">
                <AvatarImage src="" alt={form.displayName} />
                <AvatarFallback className="bg-primary/10 text-primary text-xl font-semibold">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="text-center sm:text-left flex-1">
                <h2 className="text-xl font-semibold text-foreground">
                  {form.displayName || "Your name"}
                </h2>
                <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                  {form.bio || "Add a short bio to introduce yourself."}
                </p>
                {languageList.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-3 justify-center sm:justify-start">
                    {languageList.map((lang) => (
                      <Badge key={lang} variant="secondary" className="gap-1 pr-1">
                        {lang}
                        <button
                          type="button"
                          onClick={() => removeLanguage(lang)}
                          className="hover:bg-background/50 rounded-full p-0.5 transition-colors"
                          aria-label={`Remove ${lang}`}
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Edit form */}
          <Card className="border-border/60">
            <CardHeader>
              <CardTitle className="text-xl">Profile details</CardTitle>
              <CardDescription>
                Update your public information visible to astrologers and other users.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="displayName" className="flex items-center gap-2">
                    <UserIcon className="h-4 w-4 text-muted-foreground" />
                    Display name
                  </Label>
                  <Input
                    id="displayName"
                    placeholder="e.g. Aarav Sharma"
                    value={form.displayName}
                    onChange={(e) => setForm({ ...form, displayName: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="languages" className="flex items-center gap-2">
                    <Globe className="h-4 w-4 text-muted-foreground" />
                    Languages
                  </Label>
                  <Input
                    id="languages"
                    placeholder="English, Hindi, Tamil"
                    value={form.languages}
                    onChange={(e) => setForm({ ...form, languages: e.target.value })}
                  />
                  <p className="text-xs text-muted-foreground">
                    Separate multiple languages with commas.
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bio" className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-muted-foreground" />
                    Bio
                  </Label>
                  <Textarea
                    id="bio"
                    placeholder="Tell us a little about yourself, your interests in astrology, or what guidance you seek."
                    rows={5}
                    value={form.bio}
                    onChange={(e) => setForm({ ...form, bio: e.target.value })}
                  />
                  <p className="text-xs text-muted-foreground text-right">
                    {form.bio.length}/300
                  </p>
                </div>

                <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setForm({ displayName: "", languages: "", bio: "" })}
                    disabled={loading}
                  >
                    Reset
                  </Button>
                  <Button type="submit" disabled={loading} className="min-w-[140px]">
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      "Save changes"
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Profile;
