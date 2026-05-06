import { Sparkles } from "lucide-react";

const Footer = () => (
  <footer className="py-10 border-t border-border bg-card">
    <div className="container mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
      <div className="flex items-center gap-2">
        <Sparkles className="h-5 w-5 text-primary" />
        <span className="font-heading font-bold text-foreground">Astrosky</span>
      </div>
      <p className="text-sm text-muted-foreground">© {new Date().getFullYear()} Astrosky. All rights reserved.</p>
      <div className="flex gap-6 text-sm">
        <a href="#" className="text-muted-foreground hover:text-primary transition-colors">Privacy</a>
        <a href="#" className="text-muted-foreground hover:text-primary transition-colors">Terms</a>
        <a href="#" className="text-muted-foreground hover:text-primary transition-colors">Contact</a>
      </div>
    </div>
  </footer>
);

export default Footer;
