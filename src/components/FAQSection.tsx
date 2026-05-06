import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const faqs = [
  { q: "Is Astrosky free to use?", a: "Yes! Astrosky offers free astrology chat and insights. You can start chatting with our AI astrologer instantly, no registration required." },
  { q: "How accurate is the AI astrology reading?", a: "Astrosky uses advanced algorithms and authentic astrology principles to provide highly accurate, personalized readings based on your birth details." },
  { q: "Is my data private and secure?", a: "Absolutely. Astrosky never stores or shares your personal information. All chats are encrypted and confidential." },
  { q: "Can I use Astrosky in my language?", a: "Yes! Astrosky supports multiple languages for a truly inclusive experience." },
  { q: "What can I ask the AI astrologer?", a: "Anything! From birth chart analysis, daily horoscopes, compatibility, career, love, health, to spiritual growth — Astrosky is here to guide you." },
  { q: "Is Astrosky a substitute for a human astrologer?", a: "Astrosky provides instant, AI-powered guidance and insights. For deeply personal or complex matters, you may also consult a professional astrologer." },
];

const FAQSection = () => (
  <section id="faq" className="py-20">
    <div className="container mx-auto px-4 max-w-2xl">
      <h2 className="text-3xl md:text-4xl font-bold text-foreground text-center">Frequently Asked Questions</h2>
      <Accordion type="single" collapsible className="mt-10">
        {faqs.map((f, i) => (
          <AccordionItem key={i} value={`faq-${i}`}>
            <AccordionTrigger className="text-left font-heading font-semibold text-foreground">{f.q}</AccordionTrigger>
            <AccordionContent className="text-muted-foreground">{f.a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  </section>
);

export default FAQSection;
