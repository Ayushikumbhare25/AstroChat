import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import heroImage from "@/assets/hero-astrology.png";

const HeroSection = () => (
  <section className="relative pt-28 pb-20 overflow-hidden" style={{ background: "var(--hero-gradient)" }}>
    <div className="container mx-auto px-4 flex flex-col md:flex-row items-center gap-12">
      <motion.div
        className="flex-shrink-0"
        initial={{ opacity: 0, x: -40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.7 }}
      >
        <img
          src={heroImage}
          alt="Astrosky zodiac wheel with meditating figure"
          width={420}
          height={420}
          className="animate-float"
        />
      </motion.div>

      <motion.div
        className="flex-1 text-center md:text-left"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.2 }}
      >
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-foreground leading-tight">
          Astrosky: AI Astrology Chat
        </h1>
        <p className="mt-6 text-lg text-muted-foreground max-w-xl">
          Instantly chat with our advanced AI astrologer for personalized birth chart analysis, daily horoscopes, compatibility insights, and spiritual guidance. Experience the future of astrology — private, accurate, and always available.
        </p>
        <a href="/signup">
          <Button size="lg" className="mt-8 text-base gap-2">
            Start Your Free Astrology Chat <ArrowRight className="h-5 w-5" />
          </Button>
        </a>
      </motion.div>
    </div>
  </section>
);

export default HeroSection;
