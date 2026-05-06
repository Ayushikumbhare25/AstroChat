import { motion } from "framer-motion";

const steps = [
  { num: "1", title: "Enter Your Birth Details", desc: "Provide your date, time, and place of birth for accurate chart generation." },
  { num: "2", title: "Chat with AI Astrologer", desc: "Ask any question — career, love, health, or spiritual growth — and get instant, insightful answers." },
  { num: "3", title: "Receive Personalized Guidance", desc: "Get detailed birth chart analysis, daily horoscopes, compatibility checks, and actionable advice." },
];

const HowItWorksSection = () => (
  <section className="py-20 bg-card">
    <div className="container mx-auto px-4 text-center">
      <h2 className="text-3xl md:text-4xl font-bold text-foreground">How Astrosky Works</h2>
      <div className="mt-12 grid md:grid-cols-3 gap-10">
        {steps.map((s, i) => (
          <motion.div
            key={s.num}
            className="flex flex-col items-center"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.15 }}
          >
            <div className="w-14 h-14 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-xl font-bold font-heading">
              {s.num}
            </div>
            <h3 className="mt-5 text-lg font-bold text-foreground font-heading">{s.title}</h3>
            <p className="mt-3 text-sm text-muted-foreground max-w-xs">{s.desc}</p>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

export default HowItWorksSection;
