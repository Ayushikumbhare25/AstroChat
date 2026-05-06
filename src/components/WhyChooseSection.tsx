import { motion } from "framer-motion";
import { Zap, ShieldCheck, Globe } from "lucide-react";

const cards = [
  {
    icon: Zap,
    title: "Instant AI Astrology Chat",
    desc: "No waiting, no appointments. Get real-time answers to your astrology questions 24/7 from our advanced AI astrologer.",
  },
  {
    icon: ShieldCheck,
    title: "Private & Secure",
    desc: "Your birth details and conversations are confidential. Astrosky never stores or shares your personal data.",
  },
  {
    icon: Globe,
    title: "Global & Multilingual",
    desc: "Astrosky supports users worldwide and chats in multiple languages for a truly inclusive astrology experience.",
  },
];

const WhyChooseSection = () => (
  <section className="py-20">
    <div className="container mx-auto px-4 text-center">
      <h2 className="text-3xl md:text-4xl font-bold text-foreground">Why Choose Astrosky?</h2>
      <div className="mt-12 grid md:grid-cols-3 gap-8">
        {cards.map((c, i) => (
          <motion.div
            key={c.title}
            className="bg-card rounded-lg p-8 shadow-[var(--card-shadow)] hover:shadow-[var(--card-hover-shadow)] transition-shadow"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.12 }}
          >
            <c.icon className="h-10 w-10 text-primary mx-auto" />
            <h3 className="mt-5 text-lg font-bold text-foreground font-heading">{c.title}</h3>
            <p className="mt-3 text-sm text-muted-foreground">{c.desc}</p>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

export default WhyChooseSection;
