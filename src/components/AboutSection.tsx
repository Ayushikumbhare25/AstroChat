import { motion } from "framer-motion";

const AboutSection = () => (
  <section id="about" className="py-20 bg-card">
    <div className="container mx-auto px-4 max-w-3xl text-center">
      <motion.h2
        className="text-3xl md:text-4xl font-bold text-foreground"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
      >
        About Astrosky
      </motion.h2>
      <motion.p
        className="mt-6 text-muted-foreground leading-relaxed"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: 0.15 }}
      >
        At Astrosky, we believe everyone deserves a little more clarity, comfort, and cosmic wonder in their lives. That's why we created a friendly AI astrologer who's always here to listen, guide, and inspire you — no matter where you are on your journey.
      </motion.p>
      <motion.p
        className="mt-4 text-muted-foreground leading-relaxed"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: 0.3 }}
      >
        We blend the wisdom of ancient astrology with the warmth of human connection, all powered by advanced technology. Your privacy is sacred, your questions are welcome, and your experience is always personal.
      </motion.p>
    </div>
  </section>
);

export default AboutSection;
