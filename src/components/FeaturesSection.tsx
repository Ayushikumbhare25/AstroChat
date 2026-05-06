import { motion } from "framer-motion";
import { MessageCircle, Star, Heart, Calendar, Lock, Sparkles } from "lucide-react";

const features = [
  { icon: MessageCircle, title: "Conversational Astrology", desc: "Chat naturally with the AI — no jargon, just clear, friendly guidance." },
  { icon: Star, title: "Vedic & Western Astrology", desc: "Get insights from both Vedic and Western traditions for a holistic view." },
  { icon: Heart, title: "Compatibility Analysis", desc: "Check relationship compatibility for love, friendship, or business." },
  { icon: Calendar, title: "Daily & Weekly Horoscopes", desc: "Stay ahead with personalized daily and weekly predictions." },
  { icon: Lock, title: "100% Confidential", desc: "Your privacy is our top priority. All chats are encrypted and never stored." },
  { icon: Sparkles, title: "Spiritual Growth", desc: "Get meditative, spiritual, and self-discovery guidance tailored to you." },
];

const FeaturesSection = () => (
  <section id="features" className="py-20">
    <div className="container mx-auto px-4 text-center">
      <h2 className="text-3xl md:text-4xl font-bold text-foreground">Astrosky Features</h2>
      <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {features.map((f, i) => (
          <motion.div
            key={f.title}
            className="bg-card rounded-lg p-7 shadow-[var(--card-shadow)] hover:shadow-[var(--card-hover-shadow)] transition-shadow text-left"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.08 }}
          >
            <f.icon className="h-8 w-8 text-accent" />
            <h3 className="mt-4 text-base font-bold text-foreground font-heading">{f.title}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{f.desc}</p>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

export default FeaturesSection;
