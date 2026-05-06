import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sparkles, User, Star } from "lucide-react";
import axios from "axios";

const Login = () => {
  const navigate = useNavigate();
  const [role, setRole] = useState<"user" | "astrologer">("user");
  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

 const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  try {
    const response = await axios.post(
      "http://localhost:5247/api/auth/login",
      {
        email: form.email,
        password: form.password,
      }
    );

    console.log("Login response:", response.data);

    // ✅ JWT token save karo
    const token = response.data.token || response.data.accessToken;
    if (token) {
      localStorage.setItem("token", token);
    }

    // ✅ user info save karo (id + role)
    if (response.data.user) {
      localStorage.setItem("user", JSON.stringify(response.data.user));
    }

    // ✅ Redirect logic
    if (role === "user") {
      navigate("/astrologer");
    } else {
      navigate("/astrologer-dashboard");
    }
  } catch (error: any) {
    console.error("Login error:", error);
    alert(error.response?.data?.message || "Login failed!");
  }
};

  

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-24 pb-16 px-4">
        <div className="max-w-2xl mx-auto text-center mb-10">
          <h1 className="text-3xl md:text-4xl font-bold font-heading text-foreground">
            Welcome Back
          </h1>
          <p className="mt-4 text-muted-foreground max-w-xl mx-auto">
            Log in to continue your astrology journey, chat with expert
            astrologers, and access personalized insights.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="max-w-2xl mx-auto bg-card rounded-2xl shadow-lg p-8 space-y-6"
        >
          {/* Role Selection */}
          <div className="space-y-3">
            <Label className="text-base font-semibold">
              I am logging in as *
            </Label>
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
                  Continue chatting & exploring your personalized horoscopes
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
                <span className="font-semibold text-foreground">
                  Astrologer
                </span>
                <span className="text-xs text-muted-foreground text-center">
                  Access your dashboard & connect with waiting clients
                </span>
              </button>
            </div>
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

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="password">Password *</Label>
              <a
                href="/forgot-password"
                className="text-xs text-primary hover:underline font-medium"
              >
                Forgot password?
              </a>
            </div>
            <Input
              id="password"
              name="password"
              type="password"
              placeholder="Enter your password"
              required
              minLength={8}
              value={form.password}
              onChange={handleChange}
            />
          </div>

          <Button type="submit" size="lg" className="w-full gap-2 text-base">
            <Sparkles className="h-5 w-5" />{" "}
            {role === "user"
              ? "Log In & Browse Astrologers"
              : "Log In to Dashboard"}
          </Button>

          <p className="text-center text-sm text-muted-foreground">
            Don't have an account?{" "}
            <a
              href="/signup"
              className="text-primary hover:underline font-medium"
            >
              Sign up
            </a>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Login;
