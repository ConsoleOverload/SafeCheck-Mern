import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { ShieldAlert, Server, ShieldCheck, Mail } from 'lucide-react';

export default function About() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-slate-100 mb-8 bg-gradient-to-r from-blue-400 to-indigo-300 bg-clip-text text-transparent">
        About SafeCheck
      </h1>

      <div className="space-y-6">
        {/* Important Warning disclaimer card */}
        <div className="border border-yellow-500/20 bg-yellow-500/5 rounded-xl p-6 flex items-start gap-4">
          <div className="bg-yellow-500/10 p-2.5 rounded-lg border border-yellow-500/20 text-yellow-500 mt-1">
            <ShieldAlert size={20} />
          </div>
          <div>
            <h3 className="font-bold text-yellow-500">College Hackathon prototype disclaimer</h3>
            <p className="text-xs text-slate-350 leading-relaxed mt-2">
              SafeCheck is designed as a secure student safety tracking prototype. 
              The application simulates emergency response behaviors and sends email warning links using mock notification pathways.
              It does NOT contact public safety answering points (PSAPs) or dispatch local police, ambulance, or rescue services.
              Do not use this application to replace standard emergency services (e.g. 911, 999).
            </p>
          </div>
        </div>

        {/* Feature breakdowns */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShieldCheck className="text-blue-500" size={20} />
              Key Platform Capabilities
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-slate-300">
            <p>
              SafeCheck provides security reassurance for students traveling late, walking home from libraries, or taking unfamiliar transport options.
            </p>
            <ul className="list-disc pl-5 space-y-2 text-slate-400">
              <li>
                <strong>Authorized Trusted Contacts:</strong> Establish verified guardian emails. Shared journeys are restricted from unauthorized external lookups.
              </li>
              <li>
                <strong>Authoritative Server State Machine:</strong> Expiration countdowns are monitored server-side to guarantee alerts go out even if the student's browser closes or their phone runs out of battery.
              </li>
              <li>
                <strong>Interactive Grace Warning:</strong> If delayed, students are granted 5 minutes to override SOS alerts, reducing false alarms.
              </li>
              <li>
                <strong>Auditable Check-In Logs:</strong> Share checkpoints (e.g., "Near Destination") to provide context along the way.
              </li>
            </ul>
          </CardContent>
        </Card>

        {/* Architecture details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Server size={18} className="text-indigo-400" />
                MERN Technical Stack
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-slate-400 leading-relaxed">
              Express, Node.js, and MongoDB handle secure backend storage. Authorization middleware protects routes against IDOR, token hijacking, and operator injection.
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Mail size={18} className="text-emerald-400" />
                Notification System
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-slate-400 leading-relaxed">
              Nodemailer simulates SMTP relays, delivering SOS emails with student details and triggers directly to the parent's inbox in real time.
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
