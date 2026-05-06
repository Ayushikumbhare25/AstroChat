import { motion } from "framer-motion";
import { Quote } from "lucide-react";

const testimonials = [
  { quote: "Astrosky's AI astrologer gave me more clarity in 5 minutes than years of reading horoscopes. The chat is so natural and insightful!", name: "Aarav S.", role: "Entrepreneur" },
  { quote: "I love how Astrosky respects my privacy. I can ask anything, anytime, and get real answers — no judgment, no waiting.", name: "Meera T.", role: "Designer" },
  { quote: "The compatibility and daily horoscope features are spot on. Astrosky is my go-to for spiritual guidance and self-growth.", name: "Rahul K.", role: "Student" },
];

const TestimonialsSection = () => (
  <section className="py-20 bg-card">
    <div className="container mx-auto px-4 text-center">
      <h2 className="text-3xl md:text-4xl font-bold text-foreground">What Users Say About Astrosky</h2>
      <div className="mt-12 grid md:grid-cols-3 gap-8">
        {testimonials.map((t, i) => (
          <motion.div
            key={t.name}
            className="bg-background rounded-lg p-8 shadow-[var(--card-shadow)] text-left relative"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.12 }}
          >
            <Quote className="h-6 w-6 text-primary/40 absolute top-6 right-6" />
            <p className="text-sm text-muted-foreground italic leading-relaxed">"{t.quote}"</p>
            <div className="mt-6">
              <p className="font-bold text-foreground text-sm">{t.name}</p>
              <p className="text-xs text-muted-foreground">{t.role}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

export default TestimonialsSection;
