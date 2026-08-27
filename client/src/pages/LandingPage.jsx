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
  const cardsRef = useRef(null);
  const stepsRef = useRef(null);

  // Initialize Lenis Smooth Scroll & GSAP animations
  useEffect(() => {
    const lenis = new Lenis();
    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    // Hero Anim
    const ctx = gsap.context(() => {
      gsap.from('.hero-anim', {
        opacity: 0,
        y: 40,
        duration: 1,
        stagger: 0.2,
        ease: 'power3.out',
      });

      // Simple scroll trigger simulation for cards
      gsap.from('.card-anim', {
        opacity: 0,
        y: 30,
        duration: 0.8,
        stagger: 0.15,
        ease: 'power2.out',
        delay: 0.5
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
    <div ref={heroRef} className="relative overflow-hidden min-h-screen">
      {/* Background radial glow */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(37,99,235,0.15),transparent_55%)] pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(99,102,241,0.08),transparent_50%)] pointer-events-none" />

      {/* Hero Section */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-2 bg-blue-900/30 border border-blue-500/25 px-3 py-1 rounded-full text-xs text-blue-400 font-medium mb-6 hero-anim">
          <ShieldCheck size={14} />
          SafeCheck Student Safety check-in
        </div>
        
        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white max-w-4xl mx-auto leading-tight hero-anim">
          Travel alone. <br />
          <span className="bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent">
            Stay connected.
          </span>
        </h1>
        
        <p className="mt-6 text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto hero-anim leading-relaxed">
          A modern, automated safety check-in platform for students travelling alone. Automatically alert trusted contacts if you fail to check in.
        </p>

        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4 hero-anim">
          <Button variant="primary" size="lg" onClick={handleStart} className="w-full sm:w-auto font-semibold">
            Start Your Journey
            <ArrowRight size={18} />
          </Button>
          <Button variant="outline" size="lg" onClick={() => {
            document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
          }} className="w-full sm:w-auto text-slate-350 border-slate-800">
            How It Works
          </Button>
        </div>

        {/* Mock Screen visual layout */}
        <div className="mt-16 border border-slate-800 bg-slate-900/35 rounded-2xl p-4 max-w-4xl mx-auto shadow-2xl shadow-blue-500/5 glassmorphism hero-anim">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-3 mb-4 text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
              <span className="w-2.5 h-2.5 rounded-full bg-yellow-500" />
              <span className="w-2.5 h-2.5 rounded-full bg-green-500" />
            </div>
            <span>JOURNEY STATUS: ACTIVE</span>
            <span className="font-mono">Time remaining: 28:42</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-left p-2">
            <div className="p-4 bg-slate-950/40 rounded-xl border border-slate-850">
              <div className="text-slate-400 text-xs uppercase font-semibold">Route</div>
              <div className="text-slate-200 font-medium mt-1">College Campus ➔ Residence Hall</div>
            </div>
            <div className="p-4 bg-slate-950/40 rounded-xl border border-slate-850">
              <div className="text-slate-400 text-xs uppercase font-semibold">Arrival Window</div>
              <div className="text-slate-200 font-medium mt-1">30 Minutes</div>
            </div>
            <div className="p-4 bg-slate-950/40 rounded-xl border border-slate-850">
              <div className="text-slate-400 text-xs uppercase font-semibold">Trusted Contact</div>
              <div className="text-slate-200 font-medium mt-1">Parent (Guardian Email)</div>
            </div>
          </div>
        </div>
      </div>

      {/* Safety Disclaimer Banner */}
      <div className="bg-slate-950/80 border-y border-slate-850 py-6 my-10">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 text-yellow-500 font-semibold mb-2">
            <ShieldAlert size={18} />
            IMPORTANT PROTOCOL DISCLAIMER
          </div>
          <p className="text-xs text-slate-450 leading-relaxed max-w-2xl mx-auto">
            SafeCheck is a college hackathon project/prototype. All SOS triggers and notifications are simulated. This application is NOT connected to real emergency services, police department, or medical dispatch. It does not replace real life emergency services (e.g. 911 / 999).
          </p>
        </div>
      </div>

      {/* How it Works Section */}
      <section id="how-it-works" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <h2 className="text-3xl font-bold text-center text-slate-100 mb-16">
          Simple Four-Step Protection
        </h2>
        <div ref={stepsRef} className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {[
            {
              num: '01',
              title: 'Start Journey',
              desc: 'Enter your destination, select expected travel duration, and select your trusted contacts.',
              icon: <MapPin className="text-blue-500" size={24} />
            },
            {
              num: '02',
              title: 'Check In',
              desc: 'Provide periodic status check-ins while traveling to keep contacts informed of your safety.',
              icon: <ShieldCheck className="text-indigo-400" size={24} />
            },
            {
              num: '03',
              title: 'Confirm Safety',
              desc: 'Upon arriving, tap "I\'m Safe" in-app. The safety session closes and contacts are notified.',
              icon: <Hourglass className="text-emerald-400" size={24} />
            },
            {
              num: '04',
              title: 'SOS on Delay',
              desc: 'If delayed and the 5-minute grace timer runs out, simulated SOS alerts go out automatically.',
              icon: <BellRing className="text-red-500" size={24} />
            }
          ].map((step, idx) => (
            <div key={idx} className="relative bg-slate-900/40 border border-slate-850 p-6 rounded-xl group card-anim">
              <div className="text-5xl font-extrabold text-slate-800 font-mono mb-4 group-hover:text-blue-550 transition-colors">
                {step.num}
              </div>
              <div className="bg-slate-950 p-3 w-fit rounded-lg border border-slate-800/80 mb-4">
                {step.icon}
              </div>
              <h3 className="text-lg font-semibold text-slate-200 mb-2">{step.title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Grace Period Storytelling */}
      <section className="bg-gradient-to-b from-transparent via-slate-950/60 to-transparent py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div>
            <div className="text-amber-500 font-semibold text-sm uppercase tracking-wider mb-2">
              Flexible grace periods
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-100 leading-tight">
              Journey delayed? <br />
              That's okay.
            </h2>
            <p className="mt-4 text-slate-400 leading-relaxed">
              SafeCheck understands that public transport delays, traffic stops, and weather can slow down travel.
            </p>
            <p className="mt-3 text-slate-400 leading-relaxed">
              When expected arrival is reached, the application gives you an extra <strong>5 minutes</strong> to confirm you're safe before triggering any alerts.
            </p>
            <div className="mt-6 flex items-center gap-3 text-amber-500/90 text-sm font-medium">
              <Hourglass className="animate-spin duration-1000" size={16} />
              Includes 5-Minute In-App Warning countdown.
            </div>
          </div>

          <div className="border border-amber-500/20 bg-amber-500/5 pulsing-glow-warning rounded-2xl p-6 relative">
            <div className="absolute top-4 right-4 bg-amber-500/20 text-amber-400 border border-amber-500/30 px-2 py-0.5 rounded text-xxs font-mono">
              ⚠️ GRACE PERIOD
            </div>
            <h3 className="text-lg font-bold text-amber-400 flex items-center gap-2">
              Safety check required
            </h3>
            <p className="text-xs text-slate-300 mt-2">
              Expected arrival time has passed. Please confirm safety within:
            </p>
            <div className="text-4xl font-extrabold font-mono text-amber-500 my-4 text-center tracking-widest">
              04:37
            </div>
            <div className="flex flex-col gap-2">
              <div className="bg-amber-500 hover:bg-amber-400 text-slate-950 text-center font-bold py-2 rounded-lg text-sm cursor-pointer shadow-lg shadow-amber-500/20 transition-all select-none">
                ✓ I'M SAFE
              </div>
              <div className="bg-red-650/20 hover:bg-red-600/30 border border-red-500/30 text-red-400 text-center font-semibold py-2 rounded-lg text-sm cursor-pointer transition-all select-none">
                🚨 SEND SOS NOW
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-900 py-10 mt-10">
        <div className="max-w-6xl mx-auto px-4 text-center text-xs text-slate-500">
          <p>© 2026 SafeCheck MERN Project. Simulated emergency checks for hackathon presentation purposes.</p>
        </div>
      </footer>
    </div>
  );
}
