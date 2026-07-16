import React, { useState } from 'react';
import { 
  BookOpen, Brain, Sparkles, CheckCircle, Shield, Cpu, 
  ArrowRight, ShieldCheck, Zap, Database, Star, HelpCircle, 
  ChevronDown, ChevronUp, Clock, FileText, Check, FileCheck
} from 'lucide-react';

interface LandingPageProps {
  onGetStarted: (mode: 'login' | 'signup') => void;
}

export default function LandingPage({ onGetStarted }: LandingPageProps) {
  const [isYearly, setIsYearly] = useState(false);
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const toggleFaq = (index: number) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  const features = [
    {
      icon: <Shield className="w-5 h-5 text-blue-400" />,
      title: "Secure Audit Regulatory Compliance",
      desc: "Cross-checks plans, building designs, and specs against the official Saudi Building Code (SBC), SBC 801 Architectural, and regional standards in real-time."
    },
    {
      icon: <Brain className="w-5 h-5 text-emerald-400" />,
      title: "Adaptive Self-Learning Engine",
      desc: "Teaches the AI dynamic municipal corrections or specific zone overrides, automatically embedding custom regulations over general rules on subsequent audits."
    },
    {
      icon: <Cpu className="w-5 h-5 text-indigo-400" />,
      title: "Multi-Model Flexibility",
      desc: "Tailors speed and analysis depth: uses fast flash-lite modes for simple plumbing, deep thinking models for fire safety corridors, and grounding modes for web-verified updates."
    },
    {
      icon: <FileText className="w-5 h-5 text-amber-400" />,
      title: "Direct Code Document Ingestion",
      desc: "Drag-and-drop PDFs of regional building regulations or specific client requirements; the AI parses them instantly, loading regulations directly into the workspace."
    },
    {
      icon: <Clock className="w-5 h-5 text-rose-400" />,
      title: "Sub-Second Latency Checks",
      desc: "Eliminates weeks of physical municipal checks. CodeWise processes layout questions, clearance metrics, and plumbing counts in seconds."
    },
    {
      icon: <Database className="w-5 h-5 text-teal-400" />,
      title: "Central Standards Library",
      desc: "Inspect and search the baseline standards database (SBC, NFPA, IPC, UPC) through a dedicated, lightning-fast UI with comprehensive filtering."
    }
  ];

  const pricingPlans = [
    {
      name: "Free Trial",
      priceMonthly: 0,
      priceYearly: 0,
      desc: "Perfect for testing compliance checking capabilities and evaluating AI accuracy.",
      features: [
        "20 AI queries per day",
        "Full access to standard baseline databases",
        "Adaptive Self-Learning Override bank",
        "Google and GitHub authentication",
        "Standard response latency"
      ],
      cta: "START FREE TRIAL",
      popular: false,
      mode: 'signup' as const
    },
    {
      name: "Pro Auditor",
      priceMonthly: 19.99,
      priceYearly: 190,
      desc: "Ideal for individual compliance officers, fire safety inspectors, and structural engineers.",
      features: [
        "Unlimited queries & audits",
        "Deep Thinking AI Mode (SBC 3.1 Pro)",
        "Search-Grounding live standards lookup",
        "Interactive PDF standards uploading & parsing",
        "Full history of conversations with search & bookmarking",
        "Priority dedicated API response speeds"
      ],
      cta: "UPGRADE TO PRO",
      popular: true,
      mode: 'signup' as const
    },
    {
      name: "Enterprise Team",
      priceMonthly: 49.99,
      priceYearly: 490,
      desc: "Best for commercial development firms, MEP design consultancies, and municipalities.",
      features: [
        "Everything in Pro Auditor plan",
        "Shared team database ingestion rules",
        "Up to 5 simultaneous active team seats",
        "Dedicated admin controls panel & usage metrics",
        "SLA guaranteed sub-second latency responses",
        "Direct export of compliance audit reports"
      ],
      cta: "PROVISION TEAM PLAN",
      popular: false,
      mode: 'signup' as const
    }
  ];

  const testimonials = [
    {
      quote: "CodeWise AI has cut our structural plan checking duration from three weeks to less than fifteen minutes. The self-learning correction rule overrides are incredibly robust.",
      author: "Eng. Ahmed Al-Mutairi",
      role: "Lead Municipal Consultant, Riyadh Developer Group",
      stars: 5
    },
    {
      quote: "Checking door swings and egress corridors against SBC 801 is highly automated now. The Deep Thinking reasoning is astonishingly accurate under NFPA 101 rules.",
      author: "Sarah Jenkins, AIA",
      role: "Senior Safety Auditor, GCC Fire Safe Consultants",
      stars: 5
    }
  ];

  const faqs = [
    {
      q: "What building code standards are pre-loaded in the database?",
      a: "CodeWise AI comes equipped with structured regulations from the Saudi Building Code (SBC 801 Architectural, SBC 401 Electrical, SBC 301 Structural), the National Fire Protection Association (NFPA 101 Life Safety), and the International Plumbing/Mechanical Codes (IPC/IMC). You can also upload any PDF to ingest custom local standards instantly!"
    },
    {
      q: "How does the self-learning override feature work?",
      a: "If an auditor corrects the assistant or specifies a particular regional zoning override (e.g., 'Riyadh zone requires clear corridor widths of 1200mm instead of 1100mm'), this correction is captured in the Self-Learning Bank. CodeWise embeds these memories in subsequent queries, prioritizing them over baseline official rules."
    },
    {
      q: "Can I manage or cancel my premium subscription at any time?",
      a: "Absolutely! Your account dashboard provides a self-serve Billing Center where you can securely checkout, upgrade, downgrade, or cancel your Pro/Team plan. Subscriptions cancel automatically at the end of the billing period with no hidden fees."
    },
    {
      q: "Are my uploaded PDFs and project blueprints kept secure?",
      a: "Yes. All uploaded standards and private chats are fully sandboxed and stored in encrypted Firestore collections associated strictly with your user account. Your intellectual data is never shared or used to train public open-source LLMs."
    }
  ];

  return (
    <div id="landing-page-root" className="min-h-screen bg-[#071324] text-slate-100 flex flex-col relative overflow-hidden font-mono">
      {/* Background decoration */}
      <div className="absolute inset-0 bg-tech-grid-dark opacity-10 pointer-events-none" />
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* 1. SaaS Header */}
      <header className="sticky top-0 bg-[#071324]/90 backdrop-blur-md border-b border-[#1E3A5F] z-50 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-[#2B6CB0] border border-[#4299E1]/30 rounded text-white flex items-center justify-center">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-display font-bold text-sm tracking-tight text-white leading-tight">
              CODEWISE <span className="text-[#4299E1] font-mono text-[10px] bg-[#1E3A5F] px-1 py-0.5 rounded">AI</span>
            </h1>
            <p className="text-[10px] text-slate-400 font-mono tracking-wider">MEP & FIRE CODES • SECURE SAAS</p>
          </div>
        </div>

        <nav className="hidden md:flex items-center gap-8 text-xs font-semibold tracking-wider">
          <a href="#features-section" className="text-slate-300 hover:text-white transition-colors">FEATURES</a>
          <a href="#pricing-section" className="text-slate-300 hover:text-white transition-colors">PRICING</a>
          <a href="#testimonial-section" className="text-slate-300 hover:text-white transition-colors">TESTIMONIALS</a>
          <a href="#faq-section" className="text-slate-300 hover:text-white transition-colors">FAQ</a>
        </nav>

        <div className="flex items-center gap-4">
          <button 
            onClick={() => onGetStarted('login')}
            className="text-xs font-bold text-[#4299E1] hover:text-white transition-colors cursor-pointer"
          >
            SIGN IN
          </button>
          <button 
            onClick={() => onGetStarted('signup')}
            className="bg-[#2B6CB0] hover:bg-[#3182CE] text-white px-4 py-2 rounded text-xs font-bold transition-all shadow-md shadow-blue-500/10 cursor-pointer"
          >
            GET STARTED FREE
          </button>
        </div>
      </header>

      {/* 2. Majestic Hero Section */}
      <section className="relative px-6 py-20 md:py-28 text-center max-w-4xl mx-auto z-10">
        <div className="inline-flex items-center gap-2 bg-[#1E3A5F]/40 border border-[#3182CE]/30 rounded-full px-4 py-1.5 text-[10px] font-bold text-blue-400 mb-6 tracking-wide animate-pulse">
          <Sparkles className="w-3.5 h-3.5" />
          <span>PRODUCTION READY SECURE SAAS PLATFORM FOR ENGINEERING COMPLIANCE</span>
        </div>

        <h2 className="text-3xl md:text-5xl font-extrabold font-display text-white leading-tight tracking-tight">
          Modern AI Assistant for <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-[#3182CE] to-emerald-400">Saudi Building Codes</span> and Standards Auditing
        </h2>

        <p className="text-xs md:text-sm text-slate-400 mt-6 leading-relaxed max-w-2xl mx-auto">
          Ingest layout specs, upload PDF blueprints, check structural clearances under the 
          **Saudi Building Code (SBC)**, fire protections (NFPA 101), plumbing (IPC), and 
          instantly teach the assistant regional zoning rule overrides.
        </p>

        <div className="mt-10 flex flex-col sm:flex-row justify-center items-center gap-4">
          <button 
            onClick={() => onGetStarted('signup')}
            className="w-full sm:w-auto bg-gradient-to-r from-blue-600 to-[#2B6CB0] hover:from-blue-500 hover:to-blue-600 text-white font-bold px-8 py-3.5 rounded-lg text-xs tracking-wider transition-all shadow-xl hover:shadow-blue-500/10 flex items-center justify-center gap-2 cursor-pointer group"
          >
            <span>PROVISION AN AUDITOR WORKSPACE</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
          
          <a 
            href="#features-section"
            className="w-full sm:w-auto border border-[#1E3A5F] hover:bg-[#112240] text-slate-300 font-bold px-8 py-3.5 rounded-lg text-xs tracking-wider transition-all cursor-pointer"
          >
            EXPLORE THE CORE FEATURES
          </a>
        </div>

        <div className="mt-6 flex justify-center items-center gap-6 text-slate-500 text-[10px] tracking-widest font-mono uppercase">
          <span className="flex items-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /> SECURE SANDBOXED ENV</span>
          <span className="flex items-center gap-1.5"><Zap className="w-3.5 h-3.5 text-emerald-500" /> LOW-LATENCY AUDITS</span>
        </div>
      </section>

      {/* 3. Bento-Grid Core Features */}
      <section id="features-section" className="px-6 py-20 bg-[#08162B]/50 border-t border-b border-[#1E3A5F] z-10">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-xl mx-auto mb-16">
            <h3 className="text-xl md:text-2xl font-bold font-display text-white">ENGINEERED FOR PROFESSIONAL AUDITING</h3>
            <p className="text-xs text-slate-400 mt-2">State-of-the-art AI compliance models backed by robust regional overrides and real document structures.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feat, idx) => (
              <div 
                key={idx} 
                className="p-6 bg-[#0B1E36]/80 border border-[#1E3A5F]/60 rounded-xl hover:border-[#3182CE] transition-all hover:translate-y-[-2px] group relative overflow-hidden"
              >
                <div className="absolute top-0 left-0 w-1 h-full bg-[#3182CE] opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="p-3 bg-[#112240] border border-[#1E3A5F] rounded-lg w-fit mb-4">
                  {feat.icon}
                </div>
                <h4 className="font-bold text-sm text-white mb-2">{feat.title}</h4>
                <p className="text-xs text-slate-400 leading-relaxed">{feat.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Flexible Pricing Plans Comparison */}
      <section id="pricing-section" className="px-6 py-20 z-10">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-xl mx-auto mb-12">
            <h3 className="text-xl md:text-2xl font-bold font-display text-white">FLEXIBLE, PREDICTABLE PRICING PLANS</h3>
            <p className="text-xs text-slate-400 mt-2">Scale from simple local compliance checks up to advanced multi-disciplinary enterprise auditing squads.</p>
            
            {/* Monthly / Yearly Toggle */}
            <div className="inline-flex items-center gap-3 bg-[#112240] border border-[#1E3A5F] p-1.5 rounded-lg mt-6 font-mono text-2xs">
              <button 
                onClick={() => setIsYearly(false)}
                className={`px-3 py-1.5 rounded-md font-bold transition-all cursor-pointer ${!isYearly ? 'bg-[#2B6CB0] text-white' : 'text-slate-400 hover:text-white'}`}
              >
                MONTHLY
              </button>
              <button 
                onClick={() => setIsYearly(true)}
                className={`px-3 py-1.5 rounded-md font-bold transition-all cursor-pointer flex items-center gap-1 ${isYearly ? 'bg-[#2B6CB0] text-white' : 'text-slate-400 hover:text-white'}`}
              >
                YEARLY <span className="text-[9px] bg-emerald-950 text-emerald-400 px-1 rounded border border-emerald-800">SAVE 20%</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
            {pricingPlans.map((plan, idx) => (
              <div 
                key={idx}
                className={`p-8 rounded-2xl border flex flex-col justify-between relative overflow-hidden transition-all ${
                  plan.popular 
                    ? 'bg-[#0B1E36]/90 border-[#3182CE] shadow-xl shadow-blue-500/5' 
                    : 'bg-[#0B1E36]/40 border-[#1E3A5F]/60'
                }`}
              >
                {/* Popular Ribbon */}
                {plan.popular && (
                  <div className="absolute top-4 right-4 bg-emerald-500 text-slate-900 text-[8px] font-extrabold px-2 py-1 rounded border border-emerald-300">
                    MOST POPULAR
                  </div>
                )}

                <div className="space-y-6">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">{plan.name}</h4>
                    <div className="mt-3 flex items-baseline gap-1.5">
                      <span className="text-3xl md:text-4xl font-extrabold text-white">
                        ${isYearly ? plan.priceYearly : plan.priceMonthly}
                      </span>
                      <span className="text-2xs text-slate-400">/{isYearly ? 'year' : 'month'}</span>
                    </div>
                    <p className="text-2xs text-slate-400 mt-2 leading-relaxed h-12">{plan.desc}</p>
                  </div>

                  <div className="border-t border-[#1E3A5F]/60 pt-6 space-y-3.5">
                    <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest block">PLAN INCLUDES:</span>
                    <ul className="space-y-2.5">
                      {plan.features.map((feat, fIdx) => (
                        <li key={fIdx} className="text-xs text-slate-300 flex items-start gap-2">
                          <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-8 pt-6 border-t border-[#1E3A5F]/40">
                  <button
                    onClick={() => onGetStarted(plan.mode)}
                    className={`w-full py-3.5 rounded-lg text-xs font-bold tracking-wider transition-all cursor-pointer ${
                      plan.popular
                        ? 'bg-[#2B6CB0] hover:bg-[#3182CE] text-white shadow-lg'
                        : 'border border-[#1E3A5F] hover:bg-[#112240] text-slate-200'
                    }`}
                  >
                    {plan.cta}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. User Testimonials */}
      <section id="testimonial-section" className="px-6 py-20 bg-[#08162B]/50 border-t border-b border-[#1E3A5F] z-10">
        <div className="max-w-5xl mx-auto">
          <div className="text-center max-w-xl mx-auto mb-16">
            <h3 className="text-xl md:text-2xl font-bold font-display text-white">TRUSTED BY GCC CIVIL ENGINEERS</h3>
            <p className="text-xs text-slate-400 mt-2">Hear from lead developers and standards coordinators who secure compliance with CodeWise.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {testimonials.map((test, idx) => (
              <div key={idx} className="p-8 bg-[#0B1E36]/60 border border-[#1E3A5F]/40 rounded-xl space-y-4">
                <div className="flex items-center gap-1">
                  {[...Array(test.stars)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                  ))}
                </div>
                <p className="text-xs text-slate-300 italic leading-relaxed">"{test.quote}"</p>
                <div>
                  <h5 className="text-xs font-bold text-white">{test.author}</h5>
                  <p className="text-[10px] text-slate-500 mt-0.5">{test.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Frequently Asked Questions (FAQ) Accordion */}
      <section id="faq-section" className="px-6 py-20 z-10">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-16">
            <h3 className="text-xl md:text-2xl font-bold font-display text-white">FREQUENTLY ASKED QUESTIONS</h3>
            <p className="text-xs text-slate-400 mt-2">Everything you need to know about pre-loaded standards, overrides, security, and billing.</p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, idx) => (
              <div 
                key={idx}
                className="bg-[#0B1E36]/40 border border-[#1E3A5F]/60 rounded-xl overflow-hidden transition-all"
              >
                <button
                  onClick={() => toggleFaq(idx)}
                  className="w-full px-6 py-4 flex items-center justify-between text-left text-xs font-bold text-white hover:bg-[#112240] transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2.5">
                    <HelpCircle className="w-4 h-4 text-blue-400" />
                    {faq.q}
                  </span>
                  {activeFaq === idx ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                </button>
                
                {activeFaq === idx && (
                  <div className="px-6 pb-5 pt-1 border-t border-[#1E3A5F]/30 bg-[#08162B]/30 animate-fadeIn">
                    <p className="text-xs text-slate-400 leading-relaxed">{faq.a}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Footer CTA Block */}
      <section className="px-6 py-20 bg-gradient-to-b from-[#071324] to-[#040C18] border-t border-[#1E3A5F] text-center z-10">
        <div className="max-w-2xl mx-auto space-y-6">
          <h3 className="text-2xl font-extrabold font-display text-white">Ready to secure your compliance process?</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Create an account instantly and start performing dynamic building code checks, 
            overriding regional guidelines, and auditing layouts against Saudi specifications today.
          </p>
          <div className="pt-4">
            <button 
              onClick={() => onGetStarted('signup')}
              className="bg-[#2B6CB0] hover:bg-[#3182CE] text-white font-bold px-8 py-3.5 rounded-lg text-xs tracking-wider transition-all shadow-xl hover:shadow-blue-500/10 cursor-pointer inline-flex items-center gap-2 group"
            >
              <span>REGISTER SECURE WORKSPACE</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      </section>

      {/* Footer copyright */}
      <footer className="p-6 bg-[#040C18] border-t border-slate-900 text-center text-slate-500 text-[10px] tracking-wider z-10">
        CODEWISE SAAS PLATFORM • CIVICCODE SYSTEM • ALL RIGHTS RESERVED
      </footer>
    </div>
  );
}
