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

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      {/* Welcome & Quick Action Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-100">Student Protection Hub</h1>
          <p className="text-sm text-slate-400 mt-1">Configure your safety check-ins and travel maps.</p>
        </div>
        <div className="flex gap-3 w-full sm:w-auto">
          <Button variant="outline" size="sm" onClick={() => navigate('/student/contacts')} className="flex-1 sm:flex-none border-slate-800">
            <Users size={16} />
            Manage Contacts
          </Button>
          <Button variant="primary" size="sm" onClick={() => navigate('/student/journey/new')} className="flex-1 sm:flex-none">
            <Plus size={16} />
            Start Journey
          </Button>
        </div>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/25 text-red-400 text-sm p-4 rounded-lg">
          {error}
        </div>
      )}

      {/* Active Journey Warning Panel */}
      {data.activeJourney ? (
        <Card className={`relative overflow-hidden border-2 ${
          data.activeJourney.status === 'grace_period' ? 'border-amber-500/40 bg-amber-500/5' : 
          data.activeJourney.status === 'sos' ? 'border-red-500/40 bg-red-500/5' : 'border-blue-500/20'
        }`}>
          <div className="absolute top-0 left-0 w-2 h-full bg-blue-500" style={{
            backgroundColor: data.activeJourney.status === 'grace_period' ? '#f59e0b' : 
                            data.activeJourney.status === 'sos' ? '#ef4444' : '#2563eb'
          }} />
          <CardHeader className="flex flex-row items-center justify-between border-b border-slate-800/60 pb-3 pl-8">
            <div>
              <span className={`px-2 py-0.5 rounded text-xs font-semibold ${getStatusColor(data.activeJourney.status)}`}>
                {getStatusLabel(data.activeJourney.status)}
              </span>
              <span className="text-slate-500 text-xs ml-3">Started at {new Date(data.activeJourney.startedAt).toLocaleTimeString()}</span>
            </div>
            <Button variant="outline" size="sm" onClick={() => navigate(`/student/journey/${data.activeJourney._id}`)} className="border-slate-800">
              Open Panel
              <ArrowRight size={14} />
            </Button>
          </CardHeader>
          <CardContent className="pt-5 pl-8 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <span className="text-xs uppercase font-semibold text-slate-500 block">Route</span>
                <span className="text-slate-200 font-medium flex items-center gap-1.5 mt-1 text-sm sm:text-base">
                  <MapPin size={16} className="text-blue-500 shrink-0" />
                  {data.activeJourney.startLocation} ➔ {data.activeJourney.destination}
                </span>
              </div>
              <div>
                <span className="text-xs uppercase font-semibold text-slate-500 block">Expected Arrival</span>
                <span className="text-slate-250 font-medium flex items-center gap-1.5 mt-1 text-sm">
                  <Clock size={16} className="text-indigo-400" />
                  {new Date(data.activeJourney.expectedArrivalAt).toLocaleTimeString()}
                </span>
              </div>
            </div>

            <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-850 flex items-center justify-between gap-4 text-xs sm:text-sm">
              <div>
                <span className="text-slate-400">Current status:</span>{' '}
                <strong className="text-blue-400">{data.activeJourney.lastStatus}</strong>
              </div>
              <span className="text-slate-500 font-mono text-xs">
                Last checked in: {new Date(data.activeJourney.lastCheckInAt).toLocaleTimeString()}
              </span>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="text-center py-12">
          <CardContent className="space-y-4">
            <div className="mx-auto bg-slate-900 border border-slate-800 p-4 w-fit rounded-full text-slate-400">
              <Shield size={36} />
            </div>
            <CardTitle>No Active Journey</CardTitle>
            <CardDescription className="max-w-md mx-auto">
              SafeCheck guarantees safety checks when walking alone. Start a journey to link trusted contacts.
            </CardDescription>
            <div className="pt-2">
              {data.contacts.length === 0 ? (
                <Button variant="primary" size="md" onClick={() => navigate('/student/contacts')}>
                  <Users size={16} />
                  Add Trusted Contacts First
                </Button>
              ) : (
                <Button variant="primary" size="md" onClick={() => navigate('/student/journey/new')}>
                  <Plus size={16} />
                  Start SafeCheck Journey
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Grid: Contacts & History */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Trusted Contacts */}
        <div className="lg:col-span-1 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-100">Trusted Contacts</h2>
            <Link to="/student/contacts" className="text-xs text-blue-450 hover:underline">
              Manage
            </Link>
          </div>
          <Card className="divide-y divide-slate-850">
            {data.contacts.length === 0 ? (
              <div className="text-center py-6 text-slate-500 text-xs">
                No contacts added yet. Add contact emails to receive SOS warnings.
              </div>
            ) : (
              data.contacts.map((contact) => (
                <div key={contact._id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between text-xs sm:text-sm">
                  <div>
                    <div className="font-semibold text-slate-200">{contact.name}</div>
                    <div className="text-slate-450 text-xs mt-0.5">{contact.email}</div>
                  </div>
                  <span className="bg-slate-850 text-slate-400 px-2 py-0.5 rounded text-xxs border border-slate-800">
                    {contact.relationship}
                  </span>
                </div>
              ))
            )}
          </Card>
        </div>

        {/* History & Active Alerts */}
        <div className="lg:col-span-2 space-y-6">
          {/* Journey History */}
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-slate-100">Recent Journeys</h2>
            <Card className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-slate-850 text-slate-450 uppercase text-xxs font-semibold">
                      <th className="py-3 px-4">Date</th>
                      <th className="py-3 px-4">Route</th>
                      <th className="py-3 px-4">Duration</th>
                      <th className="py-3 px-4 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-850/80">
                    {data.recentJourneys.length === 0 ? (
                      <tr>
                        <td colSpan="4" className="text-center py-6 text-slate-500 text-xs">
                          No journey history yet.
                        </td>
                      </tr>
                    ) : (
                      data.recentJourneys.map((journey) => (
                        <tr key={journey._id} className="text-slate-300 hover:bg-slate-900/10">
                          <td className="py-3.5 px-4 font-mono text-xxs text-slate-450">
                            {new Date(journey.createdAt).toLocaleDateString()}
                          </td>
                          <td className="py-3.5 px-4 font-medium text-slate-200">
                            {journey.startLocation} ➔ {journey.destination}
                          </td>
                          <td className="py-3.5 px-4 text-slate-400">
                            {journey.expectedDuration} mins
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <span className={`px-2 py-0.5 rounded text-xxs font-semibold ${getStatusColor(journey.status)}`}>
                              {journey.status === 'completed' ? '✓ Safe' : journey.status === 'sos' ? '🚨 SOS' : journey.status}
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
    </div>
  );
}
