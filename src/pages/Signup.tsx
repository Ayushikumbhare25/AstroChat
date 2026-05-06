import { useState } from "react";
import { registerUser } from "../api/auth";
import { useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Sparkles, User, Star } from "lucide-react";
import axios from "axios";

const Signup = () => {
  const navigate = useNavigate();
  const [role, setRole] = useState<"user" | "astrologer">("user");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  setForm({ ...form, [e.target.name]: e.target.value });
};
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  if (form.password !== form.confirmPassword) {
    alert("Passwords do not match!");
    return;
  }

  try {
    const response = await registerUser({
  username: form.name,
  email: form.email,
  password: form.password,
  role: role === "user" ? "User" : "Astrologer"
});

    console.log("Signup response:", response);

    // Agar backend token return kare to localStorage me save karo
    if (response.accessToken) {
      localStorage.setItem("token", response.accessToken);
    }

    // Redirect logic
    if (role === "user") {
      navigate("/astrologer");
    } else {
      alert("Astrologer account created! Approval pending.");
    }
  } catch (error: any) {
    console.error("Signup error:", error);
    alert(error.response?.data?.message || "Signup failed!");
  }
};


  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-24 pb-16 px-4">
        <div className="max-w-2xl mx-auto text-center mb-10">
          <h1 className="text-3xl md:text-4xl font-bold font-heading text-foreground">
            Create Your Account
          </h1>
          <p className="mt-4 text-muted-foreground max-w-xl mx-auto">
            Join Astrosky to unlock personalized astrology insights, AI-powered
            chart readings, and connect with expert astrologers.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="max-w-2xl mx-auto bg-card rounded-2xl shadow-lg p-8 space-y-6"
        >
          {/* Role Selection */}
          <div className="space-y-3">
            <Label className="text-base font-semibold">I am signing up as *</Label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setRole("user")}
                className={`flex flex-col items-center gap-3 p-6 rounded-xl border-2 transition-all duration-200 cursor-pointer ${
                  role === "user"
                    ? "border-primary bg-primary/10 shadow-md"
                    : "border-border bg-background hover:border-primary/40"
                }`}
              >
                <div
                  className={`w-14 h-14 rounded-full flex items-center justify-center ${
                    role === "user"
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  <User className="h-7 w-7" />
                </div>
                <span className="font-semibold text-foreground">User</span>
                <span className="text-xs text-muted-foreground text-center">
                  Get personalized horoscopes, birth chart readings & AI guidance
                </span>
              </button>

              <button
                type="button"
                onClick={() => setRole("astrologer")}
                className={`flex flex-col items-center gap-3 p-6 rounded-xl border-2 transition-all duration-200 cursor-pointer ${
                  role === "astrologer"
                    ? "border-primary bg-primary/10 shadow-md"
                    : "border-border bg-background hover:border-primary/40"
                }`}
              >
                <div
                  className={`w-14 h-14 rounded-full flex items-center justify-center ${
                    role === "astrologer"
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  <Star className="h-7 w-7" />
                </div>
                <span className="font-semibold text-foreground">Astrologer</span>
                <span className="text-xs text-muted-foreground text-center">
                  Offer consultations, build your profile & connect with clients
                </span>
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="name">Full Name *</Label>
            <Input
              id="name"
              name="name"
              placeholder="e.g. Priya Sharma"
              required
              value={form.name}
              onChange={handleChange}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email Address *</Label>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder="you@example.com"
              required
              value={form.email}
              onChange={handleChange}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="password">Password *</Label>
              <Input
                id="password"
                name="password"
                type="password"
                placeholder="Min 8 characters"
                required
                minLength={8}
                value={form.password}
                onChange={handleChange}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm Password *</Label>
              <Input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                placeholder="Re-enter password"
                required
                minLength={8}
                value={form.confirmPassword}
                onChange={handleChange}
              />
            </div>
          </div>

          <Button type="submit" size="lg" className="w-full gap-2 text-base">
            <Sparkles className="h-5 w-5" />{" "}
            {role === "user" ? "Sign Up & Browse Astrologers" : "Sign Up as Astrologer"}
          </Button>

          <p className="text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <a href="/login" className="text-primary hover:underline font-medium">
              Log in
            </a>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Signup;
