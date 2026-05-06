import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sparkles } from "lucide-react";

const Chat = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    dob: "",
    tob: "",
    pob: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  try {
    const token = localStorage.getItem("token");
    
   

    const res = await fetch("http://localhost:5247/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        topic: form.name,
      }),
    });

    const data = await res.json();

    console.log("CHAT CREATED:", data); // 🔥 debug

    if (!data?.id) {
      alert("Chat create nahi hua");
      return;
    }

    navigate(`/chat/${data.id}`); // ✅ correct
  } catch (err) {
    console.log(err);
  }
};

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-24 pb-16 px-4">
        <div className="max-w-2xl mx-auto text-center mb-10">
          <h1 className="text-3xl md:text-4xl font-bold font-heading text-foreground">
            Start Your AI Astrology Chat
          </h1>
          <p className="mt-4 text-muted-foreground max-w-xl mx-auto">
            Enter your birth details to unlock instant, private astrology guidance.
            Astrosky's AI astrologer is ready to answer your questions about your birth chart,
            horoscope, compatibility, and spiritual journey, anytime, anywhere.
          </p>
          <p className="mt-2 text-sm text-accent font-medium">
            No registration. 100% confidential. Multi-language support.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="max-w-2xl mx-auto bg-card rounded-2xl shadow-lg p-8 space-y-6"
        >
          <div className="space-y-2">
            <Label htmlFor="name">Your Name *</Label>
            <Input
              id="name"
              name="name"
              placeholder="e.g. Priya Sharma"
              required
              value={form.name}
              onChange={handleChange}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="dob">Date of Birth *</Label>
              <Input
                id="dob"
                name="dob"
                type="date"
                required
                value={form.dob}
                onChange={handleChange}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="tob">Time of Birth *</Label>
              <Input
                id="tob"
                name="tob"
                type="time"
                required
                value={form.tob}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="pob">Place of Birth *</Label>
            <Input
              id="pob"
              name="pob"
              placeholder="City, State, Country"
              required
              value={form.pob}
              onChange={handleChange}
            />
          </div>

          <Button type="submit" size="lg" className="w-full gap-2 text-base">
            <Sparkles className="h-5 w-5" /> Start Astrology Chat
          </Button>
        </form>
      </div>
    </div>
  );
};

export default Chat;
