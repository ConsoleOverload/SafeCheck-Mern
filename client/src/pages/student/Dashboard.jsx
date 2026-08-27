import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../../services/api';
import { Button } from '../../components/ui/Button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/Card';
import { MapPin, ShieldCheck, Clock, ShieldAlert, Plus, Shield, Users, ArrowRight } from 'lucide-react';

export default function StudentDashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState({
    activeJourney: null,
    contacts: [],
    recentJourneys: [],
    alerts: []
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboardData = async () => {
    try {
      const response = await api.dashboard.student();
      if (response.success) {
        setData(response.data);
      }
    } catch (err) {
      setError(err.message || 'Failed to load dashboard data.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    // Poll every 10 seconds to keep active status current
    const interval = setInterval(fetchDashboardData, 10000);
    return () => clearInterval(interval);
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'text-blue-400 bg-blue-500/10 border border-blue-500/20';
      case 'grace_period': return 'text-amber-400 bg-amber-500/10 border border-amber-500/20 pulsing-glow-warning';
      case 'sos': return 'text-red-400 bg-red-500/10 border border-red-500/20 pulsing-glow-danger';
      case 'completed': return 'text-emerald-400 bg-emerald-500/10 border border-emerald-500/20';
      case 'cancelled': return 'text-slate-400 bg-slate-500/10 border border-slate-500/20';
      default: return 'text-slate-400 bg-slate-500/10 border border-slate-500/20';
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'active': return '🟢 Travelling';
      case 'grace_period': return '🟡 Safety Check Required';
      case 'sos': return '🚨 SOS Active';
      case 'completed': return '✓ Completed';
      case 'cancelled': return 'Cancelled';
      default: return status;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }
  return(
    <div className="max-w-6xl mx-auto px-4 py-10 space-y-10 relative bg-grid-pattern min-h-[85vh]">
      {/* Welcome & Quick Action Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 pb-6 border-b border-white/5">
        <div>
          <h1 className="text-2xl sm:text-3.5xl font-extrabold text-white tracking-tight">Student Protection Hub</h1>
          <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider mt-1.5">Configure your safety check-ins and travel maps.</p>
        </div>
        <div className="flex gap-3 w-full sm:w-auto">
          <Button variant="outline" size="sm" onClick={() => navigate('/student/contacts')} className="flex-1 sm:flex-none border-white/10 hover:bg-white/5 py-2.5">
            <Users size={14} />
            Manage Contacts
          </Button>
          <Button variant="primary" size="sm" onClick={() => navigate('/student/journey/new')} className="flex-1 sm:flex-none py-2.5">
            <Plus size={14} />
            Start Journey
          </Button>
        </div>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs py-3.5 px-4 rounded-xl font-semibold">
          {error}
        </div>
      )}

      {/* Active Journey Warning Panel */}
      {data.activeJourney ? (
        <Card className={`relative overflow-hidden border-2 transition-all duration-300 ${
          data.activeJourney.status === 'grace_period' ? 'border-amber-500/30 bg-gradient-to-r from-amber-500/5 via-amber-500/[0.02] to-transparent pulsing-glow-warning' : 
          data.activeJourney.status === 'sos' ? 'border-red-500/30 bg-gradient-to-r from-red-500/5 via-red-500/[0.02] to-transparent pulsing-glow-danger' : 'border-blue-500/20 bg-gradient-to-r from-blue-600/5 to-transparent'
        }`}>
          {/* Top visual glow bar */}
          <div className="absolute top-0 left-0 w-full h-[2px]" style={{
            background: data.activeJourney.status === 'grace_period' ? 'linear-gradient(to right, #f59e0b, transparent)' : 
                        data.activeJourney.status === 'sos' ? 'linear-gradient(to right, #ef4444, transparent)' : 'linear-gradient(to right, #3b82f6, transparent)'
          }} />
          
          <CardHeader className="flex flex-row items-center justify-between border-b border-white/5 pb-4">
            <div className="flex items-center gap-3">
              <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${getStatusColor(data.activeJourney.status)}`}>
                {getStatusLabel(data.activeJourney.status)}
              </span>
              <span className="text-slate-500 text-[10px] uppercase tracking-wider font-semibold">Started at {new Date(data.activeJourney.startedAt).toLocaleTimeString()}</span>
            </div>
            <Button variant="outline" size="sm" onClick={() => navigate(`/student/journey/${data.activeJourney._id}`)} className="border-white/10 hover:bg-white/5 text-xs py-1.5 px-3">
              Open Panel
              <ArrowRight size={12} />
            </Button>
          </CardHeader>
          
          <CardContent className="pt-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1">
                <span className="text-[10px] uppercase tracking-widest font-bold text-slate-550 block">Trip Route</span>
                <span className="text-slate-200 font-semibold flex items-center gap-2 text-sm sm:text-base">
                  <MapPin size={15} className="text-blue-500 shrink-0" />
                  {data.activeJourney.startLocation} ➔ {data.activeJourney.destination}
                </span>
              </div>
              <div className="space-y-1">
                <span className="text-[10px] uppercase tracking-widest font-bold text-slate-550 block">Expected Arrival Window</span>
                <span className="text-slate-350 font-semibold flex items-center gap-2 text-sm">
                  <Clock size={15} className="text-indigo-400" />
                  {new Date(data.activeJourney.expectedArrivalAt).toLocaleTimeString()}
                </span>
              </div>
            </div>

            <div className="bg-white/[0.01] p-4 rounded-xl border border-white/5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
              <div className="font-semibold">
                <span className="text-slate-500">Current status log:</span>{' '}
                <strong className="text-blue-400 uppercase tracking-wide ml-1">{data.activeJourney.lastStatus}</strong>
              </div>
              <span className="text-slate-500 font-mono">
                Last updated check-in: {new Date(data.activeJourney.lastCheckInAt).toLocaleTimeString()}
              </span>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="text-center py-16 border border-white/5 bg-gradient-to-b from-white/5 via-white/[0.01] to-transparent">
          <CardContent className="space-y-5">
            <div className="mx-auto bg-white/[0.02] border border-white/5 p-4.5 w-fit rounded-2xl text-slate-400 shadow-sm">
              <Shield size={32} className="text-slate-500" />
            </div>
            <CardTitle className="text-lg">No Active Journey</CardTitle>
            <CardDescription className="max-w-md mx-auto text-xs text-slate-450 leading-relaxed font-semibold">
              SafeCheck guarantees fail-safe alerts when traveling. Register trusted contacts and launch a journey before leaving.
            </CardDescription>
            <div className="pt-3">
              {data.contacts.length === 0 ? (
                <Button variant="primary" size="sm" onClick={() => navigate('/student/contacts')} className="px-5">
                  <Users size={14} />
                  Add Trusted Contacts First
                </Button>
              ) : (
                <Button variant="primary" size="sm" onClick={() => navigate('/student/journey/new')} className="px-5">
                  <Plus size={14} />
                  Start SafeCheck Journey
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Grid: Contacts & History */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Trusted Contacts Card */}
        <div className="lg:col-span-1 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-300">Guardians</h2>
            <Link to="/student/contacts" className="text-xs text-blue-400 hover:text-blue-300 font-semibold hover:underline">
              Manage
            </Link>
          </div>
          <Card className="divide-y divide-white/5 border border-white/5 py-2 px-5">
            {data.contacts.length === 0 ? (
              <div className="text-center py-8 text-slate-550 text-xs font-semibold">
                No guardians registered. Add email profiles to dispatch automated SOS logs.
              </div>
            ) : (
              data.contacts.map((contact) => (
                <div key={contact._id} className="py-4 flex items-center justify-between text-xs font-medium">
                  <div>
                    <div className="font-bold text-slate-200">{contact.name}</div>
                    <div className="text-slate-500 text-[10px] mt-1 font-mono">{contact.email}</div>
                  </div>
                  <span className="bg-white/5 text-slate-400 px-2.5 py-0.5 rounded-lg text-[9px] uppercase tracking-wider font-semibold border border-white/5">
                    {contact.relationship}
                  </span>
                </div>
              ))
            )}
          </Card>
        </div>

        {/* History */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-300">Journey Logs</h2>
          <Card className="overflow-hidden border border-white/5 p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-medium">
                <thead>
                  <tr className="border-b border-white/5 bg-white/[0.01] text-slate-500 uppercase text-[9px] tracking-widest font-extrabold">
                    <th className="py-4.5 px-6">Date</th>
                    <th className="py-4.5 px-6">Trips Route</th>
                    <th className="py-4.5 px-6">Duration</th>
                    <th className="py-4.5 px-6 text-right">Safety Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {data.recentJourneys.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="text-center py-10 text-slate-550 text-xs font-semibold">
                        No logs recorded yet.
                      </td>
                    </tr>
                  ) : (
                    data.recentJourneys.map((journey) => (
                      <tr key={journey._id} className="text-slate-300 hover:bg-white/[0.01] transition-all">
                        <td className="py-4 px-6 font-mono text-[10px] text-slate-500">
                          {new Date(journey.createdAt).toLocaleDateString()}
                        </td>
                        <td className="py-4 px-6 font-bold text-slate-200 text-xs">
                          {journey.startLocation} ➔ {journey.destination}
                        </td>
                        <td className="py-4 px-6 text-slate-400">
                          {journey.expectedDuration} Mins
                        </td>
                        <td className="py-4 px-6 text-right">
                          <span className={`px-2.5 py-0.5 rounded-lg text-[9px] uppercase tracking-wider font-extrabold ${getStatusColor(journey.status)}`}>
                            {journey.status === 'completed' ? 'Safe' : journey.status === 'sos' ? 'SOS Triggered' : journey.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
