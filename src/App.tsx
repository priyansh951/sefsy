/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState, useRef } from 'react';
import { 
  ChevronDown, 
  Check, 
  Menu, 
  X, 
  ArrowRight, 
  Clock, 
  Heart, 
  Zap, 
  ChefHat, 
  Smartphone, 
  ShieldCheck, 
  Layers,
  Star,
  Quote
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import AOS from 'aos';
import 'aos/dist/aos.css';
import { cn } from './lib/utils';
import { submitLead } from './lib/firebase';

// --- Sub-components ---

const Logo = () => (
  <div className="flex items-center gap-2 group cursor-pointer">
    <div className="relative">
      <svg width="32" height="32" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="transition-transform group-hover:scale-110 duration-300">
        <path d="M20 5C14 5 10 12 10 20C10 28 14 35 20 35C26 35 30 28 30 20C30 12 26 5 20 5Z" stroke="#F5A623" strokeWidth="2.5" />
        <path d="M20 12C18 12 16 15 16 20C16 25 18 28 20 28C22 28 24 25 24 20C24 15 22 12 20 12Z" fill="#F5A623" className="animate-pulse-slow" />
        <path d="M20 5V3M30 20H32M10 20H8" stroke="#F5A623" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </div>
    <span className="text-2xl font-bold tracking-tighter text-brand-text">Sefsy</span>
  </div>
);

const Button = ({ 
  children, 
  variant = 'primary', 
  className, 
  ...props 
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'outline' }) => {
  const variants = {
    primary: 'bg-brand-amber text-brand-dark hover:bg-white hover:scale-105 shadow-[0_0_20px_rgba(245,166,35,0.3)]',
    secondary: 'bg-brand-surface2 text-brand-text hover:bg-brand-surface3 hover:scale-105',
    outline: 'border border-brand-border text-brand-text hover:border-brand-amber hover:text-brand-amber'
  };

  return (
    <button 
      className={cn(
        "px-8 py-4 rounded-full font-bold transition-all duration-300 flex items-center justify-center gap-2", 
        variants[variant],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
};

const SectionHeading = ({ title, subtitle, className }: { title: string; subtitle?: string; className?: string }) => (
  <div className={cn("mb-12", className)} data-aos="fade-up">
    <h2 className="text-2xl-fluid font-extrabold tracking-tight mb-4 leading-tight">{title}</h2>
    {subtitle && <p className="text-brand-muted text-lg max-w-2xl mx-auto">{subtitle}</p>}
  </div>
);

const Card = ({ children, className, ...props }: { children: React.ReactNode; className?: string; [key: string]: any }) => (
  <div 
    className={cn(
      "bg-brand-surface p-8 rounded-2xl border border-brand-border hover:border-brand-amber/30 transition-all duration-500 group",
      className
    )}
    data-aos="fade-up"
    {...props}
  >
    {children}
  </div>
);

const StatCounter = ({ end, label }: { end: string; label: string }) => {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setIsVisible(true);
      },
      { threshold: 0.5 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isVisible) return;
    let start = 0;
    const endNum = parseInt(end.replace(/[^0-9]/g, ''));
    if (isNaN(endNum)) return;
    
    const duration = 2000;
    const increment = endNum / (duration / 16);
    
    const timer = setInterval(() => {
      start += increment;
      if (start >= endNum) {
        setCount(endNum);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);

    return () => clearInterval(timer);
  }, [isVisible, end]);

  return (
    <div ref={ref} className="text-center">
      <div className="text-4xl md:text-6xl font-extrabold text-brand-amber mb-2">
        {count.toLocaleString()}{end.includes('+') ? '+' : ''}
      </div>
      <div className="text-brand-muted uppercase tracking-widest text-sm font-semibold">{label}</div>
    </div>
  );
};

// --- Main Page Sections ---

export default function App() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [formState, setFormState] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    AOS.init({
      duration: 1000,
      once: true,
      easing: 'ease-out-cubic',
    });

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleJoinWaitlist = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get('name') as string,
      email: formData.get('email') as string,
      phone: formData.get('phone') as string,
    };

    if (!data.name || !data.email || !data.phone) {
      setErrorMessage('Please fill all fields.');
      setFormState('error');
      return;
    }

    setFormState('submitting');
    
    submitLead(data)
      .then(() => {
        setFormState('success');
      })
      .catch((err) => {
        console.error(err);
        setErrorMessage('Something went wrong. Please try again.');
        setFormState('error');
      });
  };

  const scrollToWaitlist = () => {
    document.getElementById('waitlist')?.scrollIntoView({ behavior: 'smooth' });
    setIsMenuOpen(false);
  };

  return (
    <div className="min-h-screen">
      {/* 1. NAVBAR */}
      <nav className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300 px-6 py-4",
        isScrolled ? "bg-brand-dark/80 backdrop-blur-xl border-bottom border-brand-border py-3" : "bg-transparent"
      )}>
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Logo />
          
          <div className="hidden md:flex items-center gap-8">
            {['Features', 'How It Works', 'Health', 'Reviews', 'FAQ'].map((item) => (
              <a 
                key={item} 
                href={`#${item.toLowerCase().replace(/\s+/g, '-')}`} 
                className="text-brand-muted hover:text-brand-amber transition-colors font-medium text-sm"
              >
                {item}
              </a>
            ))}
            <Button variant="primary" className="px-6 py-2 text-sm" onClick={scrollToWaitlist}>
              Join Waitlist
            </Button>
          </div>

          <button className="md:hidden text-brand-text" onClick={() => setIsMenuOpen(!isMenuOpen)}>
            {isMenuOpen ? <X /> : <Menu />}
          </button>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="absolute top-full left-0 right-0 bg-brand-surface2 border-b border-brand-border p-6 flex flex-col gap-4 md:hidden"
            >
              {['Features', 'How It Works', 'Health', 'Reviews', 'FAQ'].map((item) => (
                <a 
                  key={item} 
                  href={`#${item.toLowerCase().replace(/\s+/g, '-')}`} 
                  className="text-brand-text font-medium text-lg border-b border-brand-border/50 pb-2"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {item}
                </a>
              ))}
              <Button variant="primary" className="w-full mt-4" onClick={scrollToWaitlist}>
                Join Waitlist
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      <main>
        {/* 2. HERO SECTION */}
        <section className="relative pt-32 pb-20 overflow-hidden min-h-screen flex items-center bg-radial-[circle_at_center,_var(--color-brand-surface)_0%,_var(--color-brand-dark)_100%]">
          {/* Animated mesh grid background */}
          <div className="absolute inset-0 z-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-brand-amber/5 blur-[120px] rounded-full pointer-events-none"></div>
          
          <div className="max-w-7xl mx-auto px-6 relative z-10 text-center">
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <span className="inline-block px-4 py-1.5 rounded-full bg-brand-amber/10 border border-brand-amber/20 text-brand-amber text-xs font-bold uppercase tracking-widest mb-6">
                Redefining Home Cooking
              </span>
              <h1 className="text-hero font-[800] tracking-tight leading-[1.05] mb-8">
                Your Kitchen. <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-amber to-orange-400">On Autopilot.</span>
              </h1>
              <p className="text-lg md:text-xl text-brand-muted max-w-2xl mx-auto mb-10 leading-relaxed">
                Load your ingredients once. Walk away. Come back to freshly cooked, low-oil Indian food — exactly how you like it.
              </p>
              
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
                <Button variant="primary" onClick={scrollToWaitlist}>
                  Join the Waitlist — Free
                </Button>
                <a href="#how-it-works">
                  <Button variant="secondary" className="group">
                    See How It Works <ChevronDown className="group-hover:translate-y-1 transition-transform" />
                  </Button>
                </a>
              </div>

              <div className="flex items-center justify-center gap-3 text-sm text-brand-muted/80">
                <span className="flex">
                  {[1,2,3,4,5].map(i => <Star key={i} size={14} fill="#F5A623" color="#F5A623" />)}
                </span>
                <span><strong className="text-brand-text">2,400+ families</strong> already on the waitlist · Limited spots remaining</span>
              </div>
            </motion.div>
          </div>
        </section>

        {/* 3. PROBLEM SECTION */}
        <section className="py-24 bg-brand-dark px-6 overflow-hidden">
          <div className="max-w-7xl mx-auto text-center">
            <SectionHeading 
              title="Cooking is Stealing Your Evenings." 
              subtitle="The modern urban life demands too much. Why is dinner one of them?"
            />
            
            <div className="grid md:grid-cols-3 gap-6">
              {[
                { 
                  icon: <Clock className="text-brand-amber" size={32} />, 
                  title: "Time Lost", 
                  stat: "1.5 Hours Daily", 
                  desc: "The average Indian urban professional spends 1.5 hours daily on cooking and kitchen prep. That's 547 hours a year." 
                },
                { 
                  icon: <Zap className="text-brand-amber" size={32} />, 
                  title: "Health Compromised", 
                  stat: "4+ Orders Weekly", 
                  desc: "85% of urban Indians admit they order food delivery 4+ times a week — knowing it's less healthy, but seeing no other option." 
                },
                { 
                  icon: <Heart className="text-brand-amber" size={32} />, 
                  title: "Energy Drained", 
                  stat: "Zero Motivation", 
                  desc: "After long work hours, cooking a proper dal-sabzi from scratch feels impossible. So the guilt cycle continues." 
                }
              ].map((item, idx) => (
                <Card key={idx} className="text-left flex flex-col gap-4">
                  <div className="bg-brand-amber/10 w-14 h-14 rounded-xl flex items-center justify-center mb-2">
                    {item.icon}
                  </div>
                  <h3 className="text-2xl font-bold">{item.title}</h3>
                  <div className="text-brand-amber font-mono font-bold text-lg">{item.stat}</div>
                  <p className="text-brand-muted leading-relaxed">{item.desc}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* 4. SOLUTION SECTION */}
        <section id="features" className="py-24 bg-brand-surface px-6 relative overflow-hidden">
          <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-16">
            <div className="flex-1 relative order-2 lg:order-1" data-aos="fade-right">
              {/* Device Mockup Visualization */}
              <div className="relative w-full aspect-square max-w-md mx-auto">
                <div className="absolute inset-0 bg-gradient-to-tr from-brand-amber/20 to-transparent rounded-full animate-pulse-slow"></div>
                <div className="absolute inset-4 bg-brand-dark rounded-full border-[10px] border-brand-surface3 flex items-center justify-center shadow-2xl overflow-hidden group">
                  <div className="absolute inset-0 opacity-10 bg-[url('https://picsum.photos/seed/kitchen/800/800')] bg-cover"></div>
                  <div className="relative text-center p-8">
                    <div className="text-brand-amber mb-4"><Zap size={48} className="mx-auto" /></div>
                    <div className="text-3xl font-black text-brand-text mb-2">Ready in 25m</div>
                    <div className="text-xl text-brand-amber font-bold">Dal Tadka</div>
                  </div>
                  {/* Glowing Ring */}
                  <div className="absolute inset-0 border-[2px] border-brand-amber/30 rounded-full animate-spin-[20s_linear_infinite]"></div>
                </div>
              </div>
            </div>

            <div className="flex-1 order-1 lg:order-2">
              <SectionHeading 
                title="Meet Sefsy. Your Personal Healthy Chef." 
                subtitle="The only automatic cooking appliance designed specifically for Indian meals."
                className="text-left mb-8"
              />
              
              <ul className="space-y-6 mb-10">
                {[
                  { title: "One-shot ingredient loading", desc: "Add vegetables, dal, spices, water—all at once. Sefsy handles the sequence." },
                  { title: "Hands-free from start to finish", desc: "Zero stirring, zero timing, zero monitoring required while you live your life." },
                  { title: "80% less oil cooking", desc: "Proprietary heating technology uses precise moisture control for maximum flavor with minimal oil." }
                ].map((item, idx) => (
                  <li key={idx} className="flex gap-4 group" data-aos="fade-left" data-aos-delay={idx * 100}>
                    <div className="shrink-0 w-8 h-8 rounded-full bg-brand-teal/20 flex items-center justify-center text-brand-teal mt-1">
                      <Check size={18} strokeWidth={3} />
                    </div>
                    <div>
                      <h4 className="font-bold text-lg mb-1 group-hover:text-brand-amber transition-colors">{item.title}</h4>
                      <p className="text-brand-muted">{item.desc}</p>
                    </div>
                  </li>
                ))}
              </ul>

              {/* micro table */}
              <div className="overflow-x-auto rounded-xl border border-brand-border bg-brand-dark p-1" data-aos="fade-up">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-brand-surface text-brand-muted uppercase text-[10px] tracking-widest font-bold">
                      <th className="p-3 text-left">Feature</th>
                      <th className="p-3">Sefsy</th>
                      <th className="p-3">Guided Cookers</th>
                      <th className="p-3">Traditional</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { f: "Hands-free", s: true, g: false, t: false },
                      { f: "Zero Monitoring", s: true, g: "Partial", t: false },
                      { f: "True One-Shot", s: true, g: false, t: false },
                      { f: "Price (Approx)", s: "₹29,999", g: "₹27,500", t: "₹2,500" }
                    ].map((row, i) => (
                      <tr key={i} className="border-t border-brand-border">
                        <td className="p-3 font-medium">{row.f}</td>
                        <td className="p-3 text-center text-brand-amber font-bold">{row.s === true ? <Check size={16} className="inline" /> : row.s}</td>
                        <td className="p-3 text-center text-brand-muted">{row.g === true ? <Check size={16} className="inline" /> : (row.g === false ? <X size={16} className="inline" /> : row.g)}</td>
                        <td className="p-3 text-center text-brand-muted">{row.t === true ? <Check size={16} className="inline" /> : (row.t === false ? <X size={16} className="inline" /> : row.t)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        {/* 5. FEATURES BENTO GRID */}
        <section className="py-24 bg-brand-dark px-6">
          <div className="max-w-7xl mx-auto">
            <SectionHeading 
              title="Everything Your Kitchen Was Missing." 
              className="text-center"
            />
            
            <div className="grid grid-cols-1 md:grid-cols-6 md:grid-rows-2 gap-6 h-auto md:h-[600px]">
              <Card className="md:col-span-3 h-full flex flex-col justify-end">
                <ChefHat className="text-brand-amber mb-4" size={40} />
                <h3 className="text-2xl font-bold mb-2">500+ Indian Recipes</h3>
                <p className="text-brand-muted">Dal makhani, rajma, khichdi, biryani, sabzi — built-in recipe library curated by home chefs.</p>
              </Card>
              
              <Card className="md:col-span-3 h-full flex flex-col justify-end">
                <Heart className="text-brand-amber mb-4" size={40} />
                <h3 className="text-2xl font-bold mb-2">Low-Oil Cooking Engine</h3>
                <p className="text-brand-muted">Proprietary heating tech uses up to 80% less oil. Same taste. Better health.</p>
              </Card>

              <Card className="md:col-span-2 h-full flex flex-col justify-end">
                <Smartphone className="text-brand-amber mb-4" size={32} />
                <h3 className="text-xl font-bold mb-2">App Control</h3>
                <p className="text-brand-muted text-sm">Start cooking from office. Get real-time notifications.</p>
              </Card>

              <Card className="md:col-span-2 h-full flex flex-col justify-end">
                <Zap className="text-brand-amber mb-4" size={32} />
                <h3 className="text-xl font-bold mb-2">One-Shot Loading</h3>
                <p className="text-brand-muted text-sm">Add ingredients once. Walk away. We do the rest.</p>
              </Card>

              <Card className="md:col-span-2 h-full flex flex-col justify-end">
                <Layers className="text-brand-amber mb-4" size={32} />
                <h3 className="text-xl font-bold mb-2">Easy Cleanup</h3>
                <p className="text-brand-muted text-sm">Non-stick, dishwasher-safe inner pot. Clean in 2 mins.</p>
              </Card>
            </div>
          </div>
        </section>

        {/* 6. HOW IT WORKS */}
        <section id="how-it-works" className="py-24 bg-brand-surface px-6 relative">
          <div className="max-w-7xl mx-auto">
            <SectionHeading title="Three Steps to a Perfect Meal." className="text-center" />
            
            <div className="relative mt-20">
              {/* Dashed connector line */}
              <div className="hidden lg:block absolute top-[28%] left-[10%] right-[10%] h-[2px] border-t-4 border-dashed border-brand-amber/20 z-0"></div>
              
              <div className="grid lg:grid-cols-3 gap-16 relative z-10">
                {[
                  { num: "01", title: "Load", desc: "Add your ingredients — vegetables, dal, spices, water — all at once into Sefsy's cooking chamber." },
                  { num: "02", title: "Select", desc: "Choose a recipe on the app or let Sefsy auto-detect and cook based on what you added." },
                  { num: "03", title: "Eat", desc: "Come back to perfectly cooked, low-oil Indian food. Hot, fresh, and exactly right." }
                ].map((step, idx) => (
                  <div key={idx} className="text-center group" data-aos="fade-up" data-aos-delay={idx * 200}>
                    <div className="w-20 h-20 rounded-full bg-brand-amber text-brand-dark text-3xl font-black flex items-center justify-center mx-auto mb-8 shadow-[0_0_30px_rgba(245,166,35,0.4)] group-hover:scale-110 transition-transform">
                      {step.num}
                    </div>
                    <h3 className="text-3xl font-extrabold mb-4">{step.title}</h3>
                    <p className="text-brand-muted leading-relaxed text-lg">{step.desc}</p>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="mt-16 py-8 px-10 rounded-2xl bg-brand-dark/50 border border-brand-border text-center max-w-2xl mx-auto" data-aos="zoom-in">
               <p className="text-brand-text font-bold text-lg">
                 Average meal ready in <span className="text-brand-amber">25–40 minutes</span>. <br />
                 Average effort: <span className="text-brand-amber">under 5 minutes</span> of your time.
               </p>
            </div>
          </div>
        </section>

        {/* 7. HEALTH BENEFITS */}
        <section id="health" className="py-24 bg-brand-dark px-6">
          <div className="max-w-7xl mx-auto text-center">
            <SectionHeading title="Eat Like You Mean It." subtitle="Sefsy isn't just convenient — it's the healthier choice your body deserves." />
            
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
              {[
                { title: "80% Less Oil", desc: "Dramatically reduce your daily oil intake without giving up taste or texture." },
                { title: "No Deep Frying", desc: "Sefsy's cooking method eliminates the need for high-temperature oil immersion." },
                { title: "Preserve Nutrients", desc: "Precise heat control ensures vitamins and minerals aren't destroyed during cooking." },
                { title: "Consistent Portions", desc: "Recipe-based cooking means accurate calorie counts. Great for fitness goals." }
              ].map((item, idx) => (
                <div key={idx} className="p-8 rounded-2xl bg-brand-surface border border-brand-border hover:bg-brand-surface2 transition-all flex flex-col gap-4 text-left" data-aos="fade-up" data-aos-delay={idx * 100}>
                  <div className="w-12 h-12 rounded-lg bg-brand-teal/10 flex items-center justify-center text-brand-teal">
                    <Heart size={24} />
                  </div>
                  <h4 className="font-bold text-xl">{item.title}</h4>
                  <p className="text-brand-muted text-sm">{item.desc}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-x-12 gap-y-6 py-6 border-y border-brand-border px-6">
               <div className="flex flex-col items-center">
                 <span className="text-2xl font-bold text-brand-text">₹29,999</span>
                 <span className="text-[10px] text-brand-muted uppercase tracking-widest font-bold">Standard Price</span>
               </div>
               <div className="h-10 w-px bg-brand-border hidden md:block"></div>
               <div className="flex flex-col items-center">
                 <span className="text-2xl font-bold text-brand-text">2 Months</span>
                 <span className="text-[10px] text-brand-muted uppercase tracking-widest font-bold">ROI vs Delivery</span>
               </div>
               <div className="h-10 w-px bg-brand-border hidden md:block"></div>
               <div className="flex flex-col items-center">
                 <span className="text-2xl font-bold text-brand-text">500+</span>
                 <span className="text-[10px] text-brand-muted uppercase tracking-widest font-bold">Chef Recipes</span>
               </div>
            </div>
          </div>
        </section>

        {/* 8. STATS SECTION */}
        <section className="py-24 bg-brand-surface px-6">
          <div className="max-w-7xl mx-auto">
             <div className="grid md:grid-cols-3 gap-12 mb-16">
               <StatCounter end="2,400+" label="Waitlist Members" />
               <StatCounter end="₹8,000+" label="Monthly Delivery Savings" />
               <StatCounter end="500+" label="Chef Developed Recipes" />
             </div>
             <div className="text-center opacity-40 grayscale hover:grayscale-0 transition-all duration-700">
                <p className="text-sm uppercase tracking-widest mb-6 font-bold">As seen in</p>
                <div className="flex flex-wrap justify-center gap-10 md:gap-20 text-2xl font-black italic">
                  <span>YourStory</span>
                  <span>INC42</span>
                  <span>ECONOMIC TIMES</span>
                </div>
             </div>
          </div>
        </section>

        {/* 9. TESTIMONIALS */}
        <section id="reviews" className="py-24 bg-brand-dark px-6">
          <div className="max-w-7xl mx-auto">
            <SectionHeading title="What Early Users Are Saying." className="text-center" />
            
            <div className="grid md:grid-cols-3 gap-8">
              {[
                { 
                  text: "I work 10-hour days. Sefsy changed everything. I come home to fresh dal-chawal without touching a ladle.", 
                  author: "Priya S.", 
                  role: "Product Manager, Bengaluru" 
                },
                { 
                  text: "I was spending ₹12,000 a month on Swiggy. Now I cook healthy food every day. The khichdi mode is absolute magic.", 
                  author: "Arjun M.", 
                  role: "Software Engineer, Mumbai" 
                },
                { 
                  text: "As someone managing my weight, the low-oil cooking and accurate portion control is exactly what I needed.", 
                  author: "Sneha R.", 
                  role: "Fitness Trainer, Delhi" 
                }
              ].map((item, idx) => (
                <Card key={idx} className="relative pt-12">
                  <Quote className="absolute top-8 left-8 text-brand-amber/20" size={40} />
                  <div className="flex mb-4">
                    {[1,2,3,4,5].map(i => <Star key={i} size={16} fill="#F5A623" color="#F5A623" />)}
                  </div>
                  <p className="text-brand-text mb-6 italic leading-relaxed text-lg">"{item.text}"</p>
                  <div className="mt-auto">
                    <div className="font-bold text-brand-text">{item.author}</div>
                    <div className="text-brand-muted text-sm">{item.role}</div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* 10. FAQ SECTION */}
        <section id="faq" className="py-24 bg-brand-surface px-6">
          <div className="max-w-4xl mx-auto">
            <SectionHeading title="Answers to Your Questions." className="text-center" />
            
            <div className="space-y-4">
              {[
                { q: "What dishes can Sefsy cook?", a: "500+ Indian recipes including dal, sabzi, khichdi, pulao, rajma, chole, biryani, soups, and more. New recipes added monthly via app." },
                { q: "How is Sefsy different from a pressure cooker?", a: "Traditional multicookers require you to set timers, monitor, and often stir manually. Sefsy is fully autonomous — load once, walk away, eat." },
                { q: "Does food actually taste like home-cooked?", a: "Yes. Our recipe library was developed with 50+ Indian home chefs and nutritionists to ensure authentic gharke-khana taste." },
                { q: "What is the price and does it come on EMI?", a: "Sefsy is priced at ₹29,999. No-cost EMI available via major banks and BNPL platforms at launch." },
                { q: "How does the app work?", a: "The Sefsy app (iOS & Android) lets you start cooking remotely, schedule meals, browse recipes, monitor cooking in real-time, and get notifications." },
                { q: "Is it safe to leave unattended?", a: "Yes. Sefsy has built-in sensors for overheat protection, auto-shutoff, and pressure regulation. It's designed to be left alone." },
                { q: "What's the warranty?", a: "1-year standard warranty with doorstep service in 20+ major cities. Extended warranty available." },
                { q: "When will I receive my Sefsy?", a: "We're currently in the final production phase. Waitlist members will get priority early access with a special launch price." }
              ].map((item, idx) => (
                <FAQItem key={idx} question={item.q} answer={item.a} />
              ))}
            </div>
          </div>
        </section>

        {/* 11. FINAL CTA / WAITLIST */}
        <section id="waitlist" className="py-24 bg-brand-dark px-6 relative overflow-hidden">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-brand-amber/10 blur-[150px] rounded-full pointer-events-none"></div>
          
          <div className="max-w-4xl mx-auto rounded-[2rem] bg-brand-surface border border-brand-amber/30 p-8 md:p-16 relative z-10 text-center shadow-[0_0_80px_rgba(245,166,35,0.1)]">
            <h2 className="text-4xl md:text-5xl font-black mb-6 leading-tight">Get Early Access to Sefsy.</h2>
            <p className="text-lg text-brand-muted mb-8 max-w-xl mx-auto">
              Join 2,400+ families already on the waitlist. Limited early-access units available at a special launch price.
            </p>
            
            <div className="inline-block bg-brand-amber/10 border border-brand-amber/30 rounded-full px-4 py-1.5 text-brand-amber text-xs font-bold mb-10 animate-pulse-slow">
              🔴 Only 500 early-access spots remaining
            </div>

            <AnimatePresence mode="wait">
              {formState === 'success' ? (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-brand-dark/50 p-10 rounded-2xl border border-brand-teal/30"
                >
                  <div className="w-20 h-20 bg-brand-teal/20 rounded-full flex items-center justify-center text-brand-teal mx-auto mb-6">
                    <Check size={40} strokeWidth={3} />
                  </div>
                  <h3 className="text-2xl font-bold mb-4">You're on the list! 🎉</h3>
                  <p className="text-brand-muted">We'll reach out soon with your exclusive early-access link and special launch pricing.</p>
                </motion.div>
              ) : (
                <form onSubmit={handleJoinWaitlist} className="space-y-4 max-w-md mx-auto text-left">
                  <div>
                    <input 
                      type="text" 
                      name="name" 
                      placeholder="Full Name" 
                      className="w-full bg-brand-dark border border-brand-border rounded-xl px-6 py-4 focus:outline-none focus:border-brand-amber focus:ring-1 focus:ring-brand-amber transition-all"
                      required 
                    />
                  </div>
                  <div>
                    <input 
                      type="email" 
                      name="email" 
                      placeholder="Email Address" 
                      className="w-full bg-brand-dark border border-brand-border rounded-xl px-6 py-4 focus:outline-none focus:border-brand-amber focus:ring-1 focus:ring-brand-amber transition-all"
                      required 
                    />
                  </div>
                  <div className="relative">
                    <span className="absolute left-6 top-1/2 -translate-y-1/2 text-brand-muted font-bold">+91</span>
                    <input 
                      type="tel" 
                      name="phone" 
                      placeholder="Phone Number" 
                      pattern="[0-9]{10}"
                      maxLength={10}
                      className="w-full bg-brand-dark border border-brand-border rounded-xl pl-16 pr-6 py-4 focus:outline-none focus:border-brand-amber focus:ring-1 focus:ring-brand-amber transition-all"
                      required 
                    />
                  </div>
                  
                  {formState === 'error' && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="text-red-500 text-sm font-medium px-2"
                    >
                      {errorMessage}
                    </motion.div>
                  )}

                  <Button 
                    variant="primary" 
                    className="w-full text-lg py-5 shadow-2xl" 
                    type="submit"
                    disabled={formState === 'submitting'}
                  >
                    {formState === 'submitting' ? 'Reserving your spot...' : 'Reserve My Spot →'}
                  </Button>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8 opacity-60 text-[10px] font-bold uppercase tracking-widest text-center">
                    <div className="flex flex-col items-center gap-1">
                      <ShieldCheck size={16} /> <span>No Spam</span>
                    </div>
                    <div className="flex flex-col items-center gap-1">
                      <Zap size={16} /> <span>Priority Shipping</span>
                    </div>
                    <div className="flex flex-col items-center gap-1">
                      <Star size={16} /> <span>Launch Discount</span>
                    </div>
                    <div className="flex flex-col items-center gap-1">
                      <ShieldCheck size={16} /> <span>1-Year Warranty</span>
                    </div>
                  </div>
                </form>
              )}
            </AnimatePresence>
          </div>
        </section>
      </main>

      {/* 12. FOOTER */}
      <footer className="bg-brand-dark border-t border-brand-border py-16 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-10">
            <div>
              <Logo />
              <p className="mt-4 text-brand-muted max-w-xs leading-relaxed">
                The high-performance smart cooking appliance built for modern Indian households. Healthy cooking, automated.
              </p>
            </div>
            
            <div className="flex gap-10">
              <div className="flex flex-col gap-3">
                <span className="text-xs font-bold uppercase tracking-widest text-brand-amber mb-2">Company</span>
                <a href="#" className="text-brand-muted hover:text-brand-text transition-colors">About Us</a>
                <a href="#" className="text-brand-muted hover:text-brand-text transition-colors">Privacy Policy</a>
                <a href="#" className="text-brand-muted hover:text-brand-text transition-colors">Terms of Service</a>
              </div>
              <div className="flex flex-col gap-3">
                <span className="text-xs font-bold uppercase tracking-widest text-brand-amber mb-2">Connect</span>
                <a href="#" className="text-brand-muted hover:text-brand-text transition-colors">Instagram</a>
                <a href="#" className="text-brand-muted hover:text-brand-text transition-colors">X / Twitter</a>
                <a href="#" className="text-brand-muted hover:text-brand-text transition-colors">LinkedIn</a>
              </div>
            </div>
          </div>
          
          <div className="mt-16 pt-8 border-t border-brand-border flex flex-col md:flex-row justify-between gap-4 text-brand-muted text-sm">
            <p>© 2025 Sefsy Technologies Pvt. Ltd. All rights reserved.</p>
            <p className="flex items-center gap-1">Made with <Heart size={14} className="text-red-500 fill-red-500" /> for Indian kitchens</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

const FAQItem = ({ question, answer }: { question: string; answer: string; [key: string]: any }) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="border border-brand-border rounded-2xl overflow-hidden bg-brand-surface transition-all duration-300">
      <button 
        className="w-full p-6 text-left flex justify-between items-center bg-transparent"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className="font-bold text-lg md:text-xl pr-4">{question}</span>
        <ChevronDown className={cn("shrink-0 transition-transform duration-300 text-brand-amber", isOpen ? "rotate-180" : "")} />
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="p-6 pt-0 text-brand-muted leading-relaxed border-t border-brand-border/50">
              {answer}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

