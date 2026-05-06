import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

const CTASection = () => (
  <section className="py-20 bg-primary text-center">
    <div className="container mx-auto px-4">
      <h2 className="text-3xl md:text-4xl font-bold text-primary-foreground font-heading">
        Ready to Chat with Your Personalized AI Astrologer?
      </h2>
      <p className="mt-4 text-primary-foreground/80 max-w-xl mx-auto">
        Join thousands discovering the power of AI astrology. Start your free chat now and get instant, personalized guidance for your life journey.
      </p>
      <a href="/signup">
        <Button size="lg" variant="secondary" className="mt-8 gap-2">
          Start Your Free Chat <ArrowRight className="h-5 w-5" />
        </Button>
      </a>
    </div>
  </section>
);

export default CTASection;
