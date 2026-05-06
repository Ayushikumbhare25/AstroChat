import { useState } from "react";
import { Menu, X, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const Navbar = () => {
  const [open, setOpen] = useState(false);

const token = localStorage.getItem("token");
const user = JSON.parse(localStorage.getItem("user") || "{}");

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-card/80 backdrop-blur-md border-b border-border">
      <div className="container mx-auto flex items-center justify-between h-16 px-4">
        <a href="/" className="flex items-center gap-2">
          <Sparkles className="h-7 w-7 text-primary" />
          <span className="font-heading text-xl font-bold text-foreground">Astrosky</span>
        </a>
        

       <div className="hidden md:flex items-center gap-8">
  <a href="#about" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">Home</a>
  <a href="#features" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">Features</a>
  <a href="#faq" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">FAQ</a>

  {/*  PROFILE BUTTON */}
  {token && user?.role === "Astrologer" && (
    <Link to="/complete-profile">
      <Button size="sm" variant="outline">Profile</Button>
    </Link>
  )}

  <a href="/chat">
    <Button size="sm">Start Chatting</Button>
  </a>
</div>

        <button className="md:hidden" onClick={() => setOpen(!open)}>
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

     {open && (
  <div className="md:hidden bg-card border-b border-border px-4 pb-4 space-y-3">
    
    <a href="#about" className="block text-sm text-muted-foreground">Home</a>
    <a href="#features" className="block text-sm text-muted-foreground">Features</a>
    <a href="#faq" className="block text-sm text-muted-foreground">FAQ</a>

    {/*  PROFILE BUTTON */}
    {token && user?.role === "Astrologer" && (
      <Link to="/complete-profile">
        <Button size="sm" className="w-full">Profile</Button>
      </Link>
    )}

    <a href="/chat">
      <Button size="sm" className="w-full">Start Chatting</Button>
    </a>

  </div>
)}
    </nav>
  );
};

export default Navbar;
