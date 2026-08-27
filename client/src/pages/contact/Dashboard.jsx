import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { Button } from '../../components/ui/Button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/Card';
import { ShieldCheck, ShieldAlert, Clock, Check, BellRing, Navigation, History, RefreshCw } from 'lucide-react';

export default function ContactDashboard() {
  const [data, setData] = useState({
    activeJourneys: [],
    activeAlerts: [],
    history: []
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const fetchDashboardData = async () => {
    try {
      const response = await api.dashboard.contact();
      if (response.success) {
        setData(response.data);
      }
    } catch (err) {
      setError(err.message || 'Failed to retrieve dashboard details.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    // Poll every 5 seconds to get real-time state changes (grace_period, sos updates)
    const interval = setInterval(fetchDashboardData, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleAcknowledgeAlert = async (alertId) => {
    setActionLoading(true);
    try {
      const response = await api.alerts.acknowledge(alertId);
      if (response.success) {
        fetchDashboardData();
      }
    } catch (err) {
      alert(err.message || 'Failed to acknowledge alert.');
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'text-emerald-400 bg-emerald-500/10 border border-emerald-500/20';
      case 'grace_period': return 'text-amber-400 bg-amber-500/10 border border-amber-500/20 pulsing-glow-warning';
      case 'sos': return 'text-red-400 bg-red-500/10 border border-red-500/20 pulsing-glow-danger';
      case 'completed': return 'text-slate-400 bg-slate-500/10 border border-slate-500/20';
      default: return 'text-slate-400 bg-slate-500/10 border border-slate-500/20';
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'active': return '🟢 Student Travelling';
      case 'grace_period': return '🟡 Safety Confirmation Pending';
      case 'sos': return '🔴 SIMULATED SOS ACTIVE';
      case 'completed': return '✓ Arrived Safely';
      case 'cancelled': return 'Journey Cancelled';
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
      {/* Header */}
      <div className="flex items-center justify-between pb-6 border-b border-white/5">
        <div>
          <h1 className="text-2xl sm:text-3.5xl font-extrabold text-white tracking-tight">Guardian Safety Center</h1>
          <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider mt-1.5 font-sans">Real-time safety tracking feed for shared journeys.</p>
        </div>
        <Button variant="outline" size="sm" onClick={fetchDashboardData} className="border-white/10 hover:bg-white/5 py-2.5">
          <RefreshCw size={13} className="mr-1.5 animate-spin-slow" />
          Refresh Feed
        </Button>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs py-3.5 px-4 rounded-xl font-semibold">
          {error}
        </div>
      )}

      {/* Safety Disclaimer (Apple Alert Style) */}
      <div className="border border-white/5 bg-white/[0.01] p-4 rounded-xl text-[10px] text-slate-450 leading-relaxed font-semibold uppercase tracking-wider flex items-center gap-3">
        <ShieldAlert size={14} className="text-blue-500 shrink-0" />
        <span>SafeCheck simulates emergency failsafe alerts. It does not replace real life emergency services (e.g. 911 / 999).</span>
      </div>

      {/* Active Alerts Panel */}
      {data.activeAlerts.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-red-400 flex items-center gap-2">
            <BellRing size={16} className="animate-pulse" />
            Unresolved Safety Alerts
          </h2>
          <div className="space-y-4">
            {data.activeAlerts.map((alert) => (
              <Card key={alert._id} className="border-red-500/30 bg-gradient-to-r from-red-500/5 via-red-500/[0.01] to-transparent relative overflow-hidden p-5 md:p-6 pulsing-glow-danger">
                {/* Visual indicator bar */}
                <div className="absolute top-0 left-0 w-full h-[2px] bg-red-550" />
                <CardContent className="flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
                  <div className="space-y-2">
                    <span className="bg-red-500/10 border border-red-500/25 text-red-400 text-[9px] px-2.5 py-0.5 rounded-lg font-extrabold uppercase tracking-widest">
                      {alert.type} ALERT
                    </span>
                    <h3 className="text-sm font-bold text-slate-205">
                      {alert.recipientName}, SafeCheck alert triggered for {alert.journey.user.name}
                    </h3>
                    <p className="text-xs text-slate-400 leading-relaxed font-medium">{alert.message}</p>
                    <span className="text-[10px] text-slate-500 font-mono block pt-1">
                      Alert sent: {new Date(alert.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <Button
                    variant="danger"
                    size="sm"
                    className="shrink-0 font-bold text-xs uppercase tracking-wider py-2 px-4.5 rounded-xl shadow-lg shadow-red-500/15"
                    onClick={() => handleAcknowledgeAlert(alert._id)}
                    isLoading={actionLoading}
                  >
                    <Check size={14} />
                    Acknowledge Alert
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Active Shared Journeys */}
      <div className="space-y-4">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-300">Live Journeys Shared with You</h2>
        {data.activeJourneys.length === 0 ? (
          <Card className="text-center py-12 border border-white/5 bg-gradient-to-b from-white/5 to-transparent">
            <CardDescription className="text-xs text-slate-450 leading-relaxed font-semibold">No active student journeys are currently being shared with you.</CardDescription>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {data.activeJourneys.map((journey) => (
              <Card
                key={journey._id}
                className={`relative overflow-hidden border-2 p-5 md:p-6 transition-all duration-300 ${
                  journey.status === 'grace_period' ? 'border-amber-500/30 bg-gradient-to-r from-amber-500/5 to-transparent pulsing-glow-warning' :
                  journey.status === 'sos' ? 'border-red-500/30 bg-gradient-to-r from-red-500/5 to-transparent pulsing-glow-danger' : 'border-blue-500/20 bg-gradient-to-r from-blue-600/5 to-transparent'
                }`}
              >
                {/* Visual accent top bar */}
                <div
                  className="absolute top-0 left-0 w-full h-[2px]"
                  style={{
                    backgroundColor: journey.status === 'grace_period' ? '#f59e0b' :
                                    journey.status === 'sos' ? '#ef4444' : '#10b981'
                  }}
                />
                <CardHeader className="flex flex-row items-center justify-between border-b border-white/5 pb-3">
                  <div>
                    <h3 className="font-bold text-slate-200 text-sm sm:text-base">Student: {journey.user.name}</h3>
                    <span className={`inline-block px-2.5 py-0.5 rounded-lg text-[9px] uppercase tracking-wider font-extrabold mt-1.5 ${getStatusColor(journey.status)}`}>
                      {getStatusLabel(journey.status)}
                    </span>
                  </div>
                  <span className="text-slate-500 font-mono text-[10px]">
                    ETA: {journey.expectedDuration} Mins
                  </span>
                </CardHeader>
                <CardContent className="pt-4 space-y-4">
                  <div className="space-y-2 text-xs">
                    <div className="flex items-center gap-2.5 text-slate-350">
                      <Navigation size={14} className="text-slate-500 shrink-0" />
                      <span>Route: <strong>{journey.startLocation} ➔ {journey.destination}</strong></span>
                    </div>
                    <div className="flex items-center gap-2.5 text-slate-350">
                      <Clock size={14} className="text-slate-500 shrink-0" />
                      <span>Expected Arrival: <strong>{new Date(journey.expectedArrivalAt).toLocaleTimeString()}</strong></span>
                    </div>
                  </div>

                  <div className="bg-white/[0.01] p-3 rounded-lg border border-white/5 text-xs flex justify-between items-center">
                    <span className="text-slate-500">Last Report checkpoint:</span>
                    <strong className="text-blue-400 uppercase tracking-wide">{journey.lastStatus}</strong>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Historical Shared Journeys */}
      <div className="space-y-4">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
          <History size={15} className="text-slate-400" />
          Journey History
        </h2>
        <Card className="overflow-hidden border border-white/5 p-0 bg-transparent">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-medium">
              <thead>
                <tr className="border-b border-white/5 bg-white/[0.01] text-slate-500 uppercase text-[9px] tracking-widest font-extrabold">
                  <th className="py-4.5 px-6">Student</th>
                  <th className="py-4.5 px-6">Route</th>
                  <th className="py-4.5 px-6">Arrival time</th>
                  <th className="py-4.5 px-6 text-right">Result</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {data.history.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="text-center py-10 text-slate-550 text-xs font-semibold">
                      No past journeys logged.
                    </td>
                  </tr>
                ) : (
                  data.history.map((jny) => (
                    <tr key={jny._id} className="text-slate-300 hover:bg-white/[0.01] transition-all">
                      <td className="py-4 px-6 font-bold text-slate-200">
                        {jny.user.name}
                      </td>
                      <td className="py-4 px-6 text-slate-300 text-xs font-semibold">
                        {jny.startLocation} ➔ {jny.destination}
                      </td>
                      <td className="py-4 px-6 text-slate-400">
                        {jny.completedAt ? new Date(jny.completedAt).toLocaleString() : 'Cancelled'}
                      </td>
                      <td className="py-4 px-6 text-right">
                        <span className={`px-2.5 py-0.5 rounded-lg text-[9px] uppercase tracking-wider font-extrabold ${getStatusColor(jny.status)}`}>
                          {jny.status === 'completed' ? 'Safe' : jny.status}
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
  );
}
