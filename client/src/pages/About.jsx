import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { ShieldAlert, Server, ShieldCheck, Mail } from 'lucide-react';

export default function About() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-16 relative">
      {/* Background glow orb */}
      <div className="absolute top-[20%] right-[-10%] w-[350px] h-[350px] bg-blue-600/5 rounded-full blur-[90px] pointer-events-none -z-10" />

      <h1 className="text-4xl font-extrabold text-white tracking-tight mb-8 bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
        About SafeCheck
      </h1>

      <div className="space-y-8">
        {/* Apple Style Protocol Warning Box */}
        <div className="border border-amber-500/15 bg-gradient-to-r from-amber-500/5 to-transparent rounded-2xl p-6 flex items-start gap-4 backdrop-blur-md">
          <div className="bg-amber-500/10 p-2.5 rounded-xl border border-amber-500/20 text-amber-500 mt-1 shadow-sm">
            <ShieldAlert size={18} />
          </div>
          <div>
            <h3 className="font-bold text-amber-500 uppercase tracking-wider text-xs">College Hackathon Prototype Disclaimer</h3>
            <p className="text-[11px] text-slate-400 leading-relaxed mt-2.5 font-medium">
              SafeCheck is engineered as a secure safety monitoring simulation. It triggers test warnings and emails utilizing mock notification channels. It is not integrated with 911 dispatch, campus security personnel, or emergency response agencies. Do not rely on this system to address critical real-life threats or safety emergencies.
            </p>
          </div>
        </div>

        {/* Feature breakdowns */}
        <Card className="border border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-3 text-lg">
              <div className="bg-blue-600/10 p-2 rounded-xl border border-blue-500/25">
                <ShieldCheck className="text-blue-500" size={18} />
              </div>
              Key Platform Capabilities
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-xs text-slate-350 leading-relaxed font-medium">
            <p>
              SafeCheck addresses security concerns for students walking alone at night, commuting off-campus, or catching late transit options:
            </p>
            <ul className="space-y-3.5 pl-2 text-slate-400">
              <li className="flex items-start gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 shrink-0" />
                <span><strong>Role-based Authorization:</strong> Separate portals for travelers and trusted contact guardians. Journey routes and alerts are secured against unauthorized access.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 shrink-0" />
                <span><strong>Authoritative State Machine:</strong> Timers are tracked server-side in MongoDB, ensuring fail-safe alert execution even if the traveler's phone loses battery or network signal.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 shrink-0" />
                <span><strong>Interactive Grace Warnings:</strong> Provides a 5-minute overlay interval to report safety, reducing false triggers from transit delays.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 shrink-0" />
                <span><strong>Trip timelines:</strong> Record custom checkpoints along the journey to keep guardians fully briefed on progress.</span>
              </li>
            </ul>
          </CardContent>
        </Card>

        {/* Architecture details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="border border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-3 text-sm uppercase tracking-wider text-slate-300">
                <div className="bg-indigo-600/10 p-2 rounded-xl border border-indigo-500/25">
                  <Server size={14} className="text-indigo-400" />
                </div>
                MERN Stack Architecture
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-slate-400 leading-relaxed font-medium">
              Node.js, Express, and MongoDB secure the trip histories. Custom token middleware limits endpoints to prevent data exposures and IDOR vulnerabilities.
            </CardContent>
          </Card>
          
          <Card className="border border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-3 text-sm uppercase tracking-wider text-slate-300">
                <div className="bg-emerald-600/10 p-2 rounded-xl border border-emerald-500/25">
                  <Mail size={14} className="text-emerald-400" />
                </div>
                Notification System
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-slate-400 leading-relaxed font-medium">
              Nodemailer handles automated SMTP routing, dispatching alerts to guardian inboxes in real-time, detailing the student's route and checkpoint log history.
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
