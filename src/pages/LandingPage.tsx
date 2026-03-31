import { Link } from "react-router-dom";
import { HeartPulse, Shield, Clock, Star, Users, MapPin, Phone, ArrowRight, CheckCircle2, Stethoscope, Home, Baby, Brain, Heart } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import heroBanner960 from "@/assets/hero-banner-960w.jpg";
import heroBanner1920 from "@/assets/hero-banner-1920w.jpg";

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" as const } },
};

const staggerContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};

const scaleIn = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.5, ease: "easeOut" as const } },
};

const services = [
  { icon: Home, title: "Elderly Care", desc: "Daily assistance, mobility support, medication management, and compassionate companionship for your loved ones at home.", color: "text-primary" },
  { icon: Stethoscope, title: "Post-Surgery Care", desc: "Wound care, rehabilitation support, medication administration, and recovery monitoring by qualified nurses.", color: "text-success" },
  { icon: Brain, title: "Chronic Illness Management", desc: "Expert care for diabetes, cardiac conditions, respiratory issues, and other long-term health conditions.", color: "text-warning" },
  { icon: Heart, title: "Palliative Care", desc: "Comfort-focused care with dignity for serious illness, including pain management and emotional support.", color: "text-destructive" },
  { icon: Baby, title: "Mother & Baby Care", desc: "Postnatal care, breastfeeding support, newborn care guidance, and recovery assistance for new mothers.", color: "text-info" },
  { icon: Users, title: "Live-in Nursing", desc: "Round-the-clock dedicated nursing care at home for patients requiring continuous medical attention.", color: "text-primary" },
];

const testimonials = [
  { name: "Suresh Rane", location: "Kothrud, Pune", rating: 5, text: "NurseBureau matched us with an excellent caregiver for my mother within 24 hours. The nurse was professional, caring, and well-trained. Highly recommended for elderly care.", avatar: "SR" },
  { name: "Dr. Meera Kulkarni", location: "Koregaon Park, Pune", rating: 5, text: "As a healthcare professional myself, I'm impressed by the vetting standards. Every caregiver on the platform has verified credentials and relevant experience.", avatar: "MK" },
  { name: "Sneha Deshpande", location: "Hadapsar, Pune", rating: 5, text: "The post-surgery care for my father was exceptional. The nurse managed wound care and physio exercises perfectly. The billing was transparent with no hidden charges.", avatar: "SD" },
  { name: "Ashok Phadke", location: "Baner, Pune", rating: 4, text: "Booking a caregiver through NurseBureau was seamless. The app is easy to use, and the support team responds quickly to any concerns.", avatar: "AP" },
];

const stats = [
  { value: "500+", label: "Verified Caregivers" },
  { value: "50+", label: "Partner Agencies" },
  { value: "2,000+", label: "Families Served" },
  { value: "4.8★", label: "Average Rating" },
];

const whyUs = [
  { icon: Shield, title: "Verified & Vetted", desc: "Every caregiver undergoes background checks, credential verification, and agency approval before joining." },
  { icon: Clock, title: "24/7 Availability", desc: "Book morning, afternoon, night, or live-in shifts. Emergency placements available within hours." },
  { icon: Star, title: "Quality Assured", desc: "Transparent ratings, post-service reviews, and continuous performance monitoring ensure top-quality care." },
  { icon: MapPin, title: "Pune-Wide Coverage", desc: "Serving all major areas — Kothrud, Koregaon Park, Baner, Hadapsar, Hinjewadi, Wakad, and more." },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2.5">
              <HeartPulse className="h-7 w-7 text-primary" />
              <span className="font-heading text-xl font-bold text-foreground tracking-tight">NurseBureau</span>
            </div>
            <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-muted-foreground">
              <a href="#services" className="hover:text-foreground transition-colors">Services</a>
              <a href="#why-us" className="hover:text-foreground transition-colors">Why Us</a>
              <a href="#testimonials" className="hover:text-foreground transition-colors">Testimonials</a>
              <a href="#contact" className="hover:text-foreground transition-colors">Contact</a>
            </nav>
            <div className="flex items-center gap-3">
              <Link to="/login">
                <Button variant="ghost" size="sm">Sign In</Button>
              </Link>
              <Link to="/signup">
                <Button size="sm" className="gradient-primary border-0 text-primary-foreground">Get Started</Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-info/5" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.3 }} variants={fadeUp}>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
                <Shield className="h-3.5 w-3.5" />
                Trusted by 2,000+ Pune Families
              </div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-heading font-bold text-foreground leading-tight">
                Professional Home Nursing Care in{" "}
                <span className="text-primary">Pune</span>
              </h1>
              <p className="mt-6 text-lg md:text-xl text-muted-foreground max-w-2xl leading-relaxed">
                Connect with verified caregivers and nursing agencies for elderly care, post-surgery recovery, chronic illness management, and more — all from the comfort of your home.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row gap-4">
                <Link to="/signup">
                  <Button size="lg" className="gradient-primary border-0 text-primary-foreground text-base px-8 h-12">
                    Book a Caregiver <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
                <a href="tel:+919876543210">
                  <Button size="lg" variant="outline" className="text-base px-8 h-12">
                    <Phone className="mr-2 h-5 w-5" /> Call Us Now
                  </Button>
                </a>
              </div>
              <div className="mt-10 flex items-center gap-6 flex-wrap">
                {stats.map((s) => (
                  <div key={s.label} className="text-center">
                    <p className="text-2xl font-heading font-bold text-foreground">{s.value}</p>
                    <p className="text-xs text-muted-foreground">{s.label}</p>
                  </div>
                ))}
              </div>
            </motion.div>
            <motion.div className="hidden lg:block" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={scaleIn}>
              <img
                srcSet={`${heroBanner960} 960w, ${heroBanner1920} 1920w`}
                sizes="(max-width: 1024px) 100vw, 584px"
                src={heroBanner960}
                alt="Professional caregiver providing compassionate home nursing care to an elderly patient in Pune"
                className="rounded-2xl shadow-elevated object-cover w-full h-[480px]"
                loading="eager"
                fetchPriority="high"
                width={960}
                height={540}
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-20 bg-accent/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-3xl md:text-4xl font-heading font-bold text-foreground">
              Comprehensive Home Healthcare Services
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              From daily assistance to specialized medical care, our verified caregivers cover every need.
            </p>
          </div>
          <motion.div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.2 }} variants={staggerContainer}>
            {services.map((service) => (
              <motion.div key={service.title} variants={fadeUp}>
                <Card className="shadow-card border-border/50 hover:shadow-elevated transition-all duration-300 group h-full">
                  <CardContent className="p-6">
                    <div className={cn("h-12 w-12 rounded-xl flex items-center justify-center bg-accent mb-4", service.color)}>
                      <service.icon className="h-6 w-6" />
                    </div>
                    <h3 className="text-lg font-heading font-semibold text-foreground mb-2">{service.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{service.desc}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Why Us Section */}
      <section id="why-us" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-3xl md:text-4xl font-heading font-bold text-foreground">
              Why Families Choose NurseBureau
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              We set the standard for quality, transparency, and reliability in home healthcare.
            </p>
          </div>
          <motion.div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8" initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.2 }} variants={staggerContainer}>
            {whyUs.map((item) => (
              <motion.div key={item.title} className="text-center" variants={fadeUp}>
                <div className="h-14 w-14 rounded-2xl gradient-primary flex items-center justify-center mx-auto mb-4">
                  <item.icon className="h-7 w-7 text-primary-foreground" />
                </div>
                <h3 className="font-heading font-semibold text-foreground mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-accent/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-3xl md:text-4xl font-heading font-bold text-foreground">
              Book a Caregiver in 3 Simple Steps
            </h2>
          </div>
          <motion.div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto" initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.2 }} variants={staggerContainer}>
            {[
              { step: "1", title: "Tell Us Your Needs", desc: "Share patient details, care type, preferred schedule, and location through our simple booking form." },
              { step: "2", title: "Get Matched", desc: "Our AI-powered system matches you with verified caregivers based on specialization, availability, and proximity." },
              { step: "3", title: "Care Begins", desc: "Your matched caregiver arrives at your doorstep. Track shifts, manage billing, and rate the service — all in one app." },
            ].map((item) => (
              <motion.div key={item.step} className="relative text-center" variants={fadeUp}>
                <div className="h-16 w-16 rounded-full gradient-primary flex items-center justify-center mx-auto mb-5">
                  <span className="text-2xl font-heading font-bold text-primary-foreground">{item.step}</span>
                </div>
                <h3 className="font-heading font-semibold text-foreground mb-2 text-lg">{item.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-3xl md:text-4xl font-heading font-bold text-foreground">
              What Pune Families Say
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Real stories from families who trust NurseBureau for their home healthcare needs.
            </p>
          </div>
          <motion.div className="grid grid-cols-1 md:grid-cols-2 gap-6" initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.2 }} variants={staggerContainer}>
            {testimonials.map((t) => (
              <motion.div key={t.name} variants={fadeUp}>
                <Card className="shadow-card border-border/50 h-full">
                  <CardContent className="p-6">
                    <div className="flex gap-0.5 mb-3">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className={cn("h-4 w-4", i < t.rating ? "text-warning fill-warning" : "text-muted")} />
                      ))}
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed mb-4">"{t.text}"</p>
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full gradient-primary flex items-center justify-center shrink-0">
                        <span className="text-xs font-bold text-primary-foreground">{t.avatar}</span>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">{t.name}</p>
                        <p className="text-xs text-muted-foreground flex items-center gap-1"><MapPin className="h-3 w-3" /> {t.location}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 relative overflow-hidden">
        <div className="absolute inset-0 gradient-primary opacity-95" />
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-heading font-bold text-primary-foreground">
            Ready to Find the Right Caregiver?
          </h2>
          <p className="mt-4 text-lg text-primary-foreground/80 max-w-2xl mx-auto">
            Join 2,000+ Pune families who trust NurseBureau for professional, verified home nursing care. Book your caregiver today.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/signup">
              <Button size="lg" variant="secondary" className="text-base px-8 h-12 font-semibold">
                Create Free Account <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <a href="tel:+919876543210">
              <Button size="lg" variant="outline" className="text-base px-8 h-12 border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10">
                <Phone className="mr-2 h-5 w-5" /> +91 98765 43210
              </Button>
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="bg-card border-t border-border py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
            <div className="md:col-span-2">
              <div className="flex items-center gap-2.5 mb-4">
                <HeartPulse className="h-7 w-7 text-primary" />
                <span className="font-heading text-xl font-bold text-foreground">NurseBureau</span>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed max-w-md">
                NurseBureau is Pune's trusted platform for connecting families with verified home nursing agencies and caregivers. We make quality healthcare accessible at home.
              </p>
              <div className="flex items-center gap-2 mt-4 text-sm text-muted-foreground">
                <MapPin className="h-4 w-4 text-primary" />
                Pune, Maharashtra, India
              </div>
            </div>
            <div>
              <h4 className="font-heading font-semibold text-foreground mb-4">Services</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>Elderly Care</li>
                <li>Post-Surgery Care</li>
                <li>Chronic Illness Management</li>
                <li>Palliative Care</li>
                <li>Mother & Baby Care</li>
                <li>Live-in Nursing</li>
              </ul>
            </div>
            <div>
              <h4 className="font-heading font-semibold text-foreground mb-4">Quick Links</h4>
              <ul className="space-y-2 text-sm">
                <li><Link to="/signup" className="text-muted-foreground hover:text-primary transition-colors">Book a Caregiver</Link></li>
                <li><Link to="/login" className="text-muted-foreground hover:text-primary transition-colors">Sign In</Link></li>
                <li><a href="#services" className="text-muted-foreground hover:text-primary transition-colors">Our Services</a></li>
                <li><a href="#testimonials" className="text-muted-foreground hover:text-primary transition-colors">Testimonials</a></li>
              </ul>
            </div>
          </div>
          <div className="mt-12 pt-8 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} NurseBureau. All rights reserved.</p>
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <span>Privacy Policy</span>
              <span>Terms of Service</span>
              <span>Cancellation Policy</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
