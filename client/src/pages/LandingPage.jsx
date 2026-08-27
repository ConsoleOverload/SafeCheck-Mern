import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/Button';
import { ShieldCheck, MapPin, BellRing, Hourglass, ShieldAlert, ArrowRight } from 'lucide-react';
import gsap from 'gsap';
import Lenis from 'lenis';

export default function LandingPage() {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  
  const heroRef = useRef(null);

  useEffect(() => {
    const lenis = new Lenis();
    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    const ctx = gsap.context(() => {
      // Hero entrance animations
      gsap.from('.hero-anim', {
        opacity: 0,
        y: 30,
        duration: 1.2,
        stagger: 0.15,
        ease: 'power4.out',
      });

      // Ambient background glow animate
      gsap.to('.ambient-glow', {
        opacity: 0.8,
        scale: 1.1,
        duration: 4,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut'
      });
    }, heroRef);

    return () => {
      lenis.destroy();
      ctx.revert();
    };
  }, []);

  const handleStart = () => {
    if (currentUser) {
      if (currentUser.role === 'student') {
        navigate('/student/dashboard');
      } else {
        navigate('/contact/dashboard');
      }
    } else {
      navigate('/login');
    }
  };

  return (
    <div ref={heroRef} className="relative min-h-screen bg-grid-pattern">
      {/* Dynamic Ambient Glow Orbs */}
      <div className="absolute top-[-10%] left-[20%] w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-[140px] pointer-events-none -z-10 ambient-glow" />
      <div className="absolute top-[20%] right-[10%] w-[500px] h-[500px] bg-purple-600/5 rounded-full blur-[120px] pointer-events-none -z-10" />

      {/* Hero Section */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16 text-center relative z-10">
        <div className="inline-flex items-center gap-2 bg-white/5 border border-white/10 px-4 py-1.5 rounded-full text-[11px] text-slate-350 uppercase tracking-widest font-semibold mb-8 hero-anim shadow-sm">
          <ShieldCheck size={13} className="text-blue-500" />
          Fail-safe campus security
        </div>
        
        <h1 className="text-5xl sm:text-7.5xl font-extrabold tracking-tight leading-tight hero-anim">
          <span className="apple-gradient-text">Travel safely.</span> <br />
          <span className="apple-blue-text font-bold">
            Stay connected.
          </span>
        </h1>
        
        <p className="mt-8 text-base sm:text-lg text-slate-400 max-w-xl mx-auto hero-anim leading-relaxed font-medium">
          Automated safety check-ins for students traveling alone. SafeCheck automatically triggers alerts if you fail to confirm arrival.
        </p>

        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4 hero-anim">
          <Button variant="primary" size="lg" onClick={handleStart} className="w-full sm:w-auto px-8 py-3.5 shadow-xl shadow-blue-500/10">
            Start Your Journey
            <ArrowRight size={16} />
          </Button>
          <Button variant="outline" size="lg" onClick={() => {
            document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
          }} className="w-full sm:w-auto border-white/10 hover:bg-white/5 hover:border-white/20 text-slate-300">
            Learn Design Principles
          </Button>
        </div>

        {/* High-Fidelity App Canvas Visual */}
        <div className="mt-20 border border-white/5 bg-gradient-to-b from-white/5 via-white/[0.02] to-transparent rounded-3xl p-6 max-w-4xl mx-auto shadow-[0_24px_80px_rgba(0,0,0,0.8)] backdrop-blur-xl hero-anim group relative overflow-hidden">
          {/* Subtle canvas border highlight */}
          <div className="absolute inset-0 bg-gradient-to-b from-white/10 to-transparent opacity-30 pointer-events-none rounded-3xl" />
          
          <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-5 text-[10px] uppercase tracking-widest text-slate-500 font-semibold">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-white/10" />
              <span className="w-2.5 h-2.5 rounded-full bg-white/10" />
              <span className="w-2.5 h-2.5 rounded-full bg-white/10" />
            </div>
            <span>Status: Active journey</span>
            <span className="font-mono text-blue-400">ETA countdown: 28:42</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-left">
            <div className="p-5 bg-white/[0.02] rounded-2xl border border-white/5">
              <div className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Current Route</div>
              <div className="text-sm text-slate-200 font-semibold mt-2">Campus Quad ➔ East Dorms</div>
            </div>
            <div className="p-5 bg-white/[0.02] rounded-2xl border border-white/5">
              <div className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Declared ETA</div>
              <div className="text-sm text-slate-200 font-semibold mt-2">30 Minutes</div>
            </div>
            <div className="p-5 bg-white/[0.02] rounded-2xl border border-white/5">
              <div className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Trusted Contact</div>
              <div className="text-sm text-slate-200 font-semibold mt-2">Campus Safety Marshal</div>
            </div>
          </div>
        </div>
      </div>

      {/* Safety Disclaimer Banner (Apple Style Alert Bar) */}
      <div className="border-y border-white/5 bg-black/40 backdrop-blur-xl py-8 my-16">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2 text-amber-500 font-semibold text-xs uppercase tracking-wider mb-3">
            <ShieldAlert size={14} />
            IMPORTANT PROTOCOL DISCLAIMER
          </div>
          <p className="text-xs text-slate-400 leading-relaxed max-w-2xl mx-auto font-medium">
            SafeCheck is a college/hackathon demonstration project. All emergency workflows and alerts are fully simulated. This application is NOT linked to local law enforcement, medical dispatch, or active first responders.
          </p>
        </div>
      </div>

      {/* How it Works Section */}
      <section id="how-it-works" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20 relative z-10">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="text-xs text-blue-500 uppercase tracking-widest font-bold mb-3">Modular Workflow</div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Passive Fail-Safe Mechanics
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            {
              num: '01',
              title: 'Start Journey',
              desc: 'Declare your destination and route. Select active guardians and set your arrival window.',
              icon: <MapPin className="text-blue-500" size={20} />
            },
            {
              num: '02',
              title: 'Check In',
              desc: 'Update checkpoints along the path. Keep trusted contacts informed at each stop.',
              icon: <ShieldCheck className="text-indigo-400" size={20} />
            },
            {
              num: '03',
              title: 'Confirm Safety',
              desc: 'When safely arrived, close the trip. Your emergency alarms cancel instantly.',
              icon: <Hourglass className="text-emerald-400" size={20} />
            },
            {
              num: '04',
              title: 'SOS triggers',
              desc: 'If delayed and grace timer expires, email alerts trigger automatically to your guardians.',
              icon: <BellRing className="text-red-500" size={20} />
            }
          ].map((step, idx) => (
            <div key={idx} className="relative bg-card/25 border border-border/60 hover:border-white/10 p-6 rounded-2xl hover:translate-y-[-4px] hover:shadow-[0_20px_50px_rgba(0,0,0,0.5)] transition-all duration-300 group">
              <div className="text-4xl font-extrabold text-slate-800 font-mono mb-4 group-hover:text-blue-500 transition-colors">
                {step.num}
              </div>
              <div className="bg-white/[0.02] p-3 w-fit rounded-xl border border-white/5 mb-4 group-hover:bg-blue-600/10 transition-colors duration-300">
                {step.icon}
              </div>
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider mb-2">{step.title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed font-medium">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Grace Period Storytelling */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute top-[30%] left-[-10%] w-[400px] h-[400px] bg-amber-500/5 rounded-full blur-[100px] pointer-events-none" />
        
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
          <div className="space-y-6">
            <div className="text-amber-500 font-semibold text-xs uppercase tracking-widest">
              Grace interval protection
            </div>
            <h2 className="text-3xl sm:text-4.5xl font-extrabold text-white leading-tight tracking-tight">
              Delayed commute? <br />
              No false alarms.
            </h2>
            <p className="text-sm text-slate-400 leading-relaxed font-medium">
              We know transport schedules are irregular. When the declared ETA countdown reaches zero, SafeCheck registers a 5-minute safety override warning before triggering alerts.
            </p>
            <div className="flex items-center gap-3 text-amber-500/80 text-xs font-semibold uppercase tracking-wider">
              <Hourglass className="animate-spin duration-1000" size={14} />
              Authoritative server state tracking
            </div>
          </div>

          <div className="border border-amber-500/15 bg-gradient-to-b from-amber-500/5 to-transparent pulsing-glow-warning rounded-3xl p-8 relative backdrop-blur-2xl">
            <div className="absolute top-4 right-4 bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded text-[9px] uppercase tracking-wider font-semibold">
              Grace Mode
            </div>
            <h3 className="text-sm font-bold text-amber-400 uppercase tracking-wider flex items-center gap-2">
              Action Required
            </h3>
            <p className="text-xs text-slate-300 mt-2 font-medium">
              Your expected arrival time was reached. Please confirm safety within:
            </p>
            <div className="text-5xl font-bold font-mono text-amber-500 my-6 text-center tracking-widest">
              04:37
            </div>
            <div className="flex flex-col gap-2.5">
              <div className="bg-amber-500 hover:bg-amber-400 text-slate-950 text-center font-bold py-2.5 rounded-xl text-xs uppercase tracking-wider cursor-pointer shadow-lg shadow-amber-500/25 transition-all select-none duration-200">
                Confirm Safety
              </div>
              <div className="bg-red-650/10 hover:bg-red-650/20 border border-red-500/20 text-red-400 text-center font-semibold py-2.5 rounded-xl text-xs uppercase tracking-wider cursor-pointer transition-all select-none duration-200">
                Trigger emergency SOS
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 bg-black/60 backdrop-blur-md py-12 mt-16">
        <div className="max-w-6xl mx-auto px-4 text-center text-xs text-slate-500 font-medium">
          <p>© 2026 SafeCheck MERN Project. Built with premium React & Tailwind animations.</p>
        </div>
      </footer>
    </div>
  );
}
