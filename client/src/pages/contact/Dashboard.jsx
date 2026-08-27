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

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-100">Guardian Safety Center</h1>
          <p className="text-sm text-slate-400 mt-1">Real-time safety tracking feed for shared journeys.</p>
        </div>
        <Button variant="outline" size="sm" onClick={fetchDashboardData} className="border-slate-800">
          <RefreshCw size={14} className="mr-1" />
          Refresh Feed
        </Button>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/25 text-red-400 text-sm p-4 rounded-lg">
          {error}
        </div>
      )}

      {/* Safety Disclaimer */}
      <div className="bg-slate-900/40 border border-slate-850 p-4 rounded-xl text-xs text-slate-450 leading-relaxed">
        🚨 <strong>Demonstration Warning:</strong> SafeCheck simulates safety check failures and emergency email warning messages.
        It does not make real calls to law enforcement, campus police, or paramedic dispatch.
      </div>

      {/* Active Alerts Panel */}
      {data.activeAlerts.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-red-400 flex items-center gap-2">
            <BellRing size={20} className="animate-pulse" />
            Unresolved Safety Alerts
          </h2>
          <div className="space-y-4">
            {data.activeAlerts.map((alert) => (
              <Card key={alert._id} className="border-red-550/40 bg-red-950/5 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-2 h-full bg-red-600" />
                <CardContent className="pt-5 pl-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <span className="bg-red-500/15 border border-red-500/25 text-red-400 text-xxs px-2 py-0.5 rounded font-semibold uppercase tracking-wider">
                      {alert.type} ALERT
                    </span>
                    <h3 className="text-base font-bold text-slate-150 mt-1">
                      {alert.recipientName}, SafeCheck alert triggered for {alert.journey.user.name}
                    </h3>
                    <p className="text-xs text-slate-350">{alert.message}</p>
                    <span className="text-xxs text-slate-500 font-mono block pt-1">
                      Alert sent at {new Date(alert.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <Button
                    variant="danger"
                    size="sm"
                    className="shrink-0 font-bold"
                    onClick={() => handleAcknowledgeAlert(alert._id)}
                    isLoading={actionLoading}
                  >
                    <Check size={16} />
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
        <h2 className="text-lg font-bold text-slate-100">Live Journeys Shared with You</h2>
        {data.activeJourneys.length === 0 ? (
          <Card className="text-center py-10">
            <CardDescription>No active student journeys are currently being shared with you.</CardDescription>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {data.activeJourneys.map((journey) => (
              <Card
                key={journey._id}
                className={`relative overflow-hidden border-2 ${
                  journey.status === 'grace_period' ? 'border-amber-500/40 bg-amber-500/5' :
                  journey.status === 'sos' ? 'border-red-500/40 bg-red-500/5 pulsing-glow-danger' : 'border-blue-500/20'
                }`}
              >
                <div
                  className="absolute top-0 left-0 w-2.5 h-full"
                  style={{
                    backgroundColor: journey.status === 'grace_period' ? '#f59e0b' :
                                    journey.status === 'sos' ? '#ef4444' : '#10b981'
                  }}
                />
                <CardHeader className="pl-8 flex flex-row items-center justify-between border-b border-slate-850 pb-3">
                  <div>
                    <h3 className="font-bold text-slate-200 text-sm sm:text-base">Student: {journey.user.name}</h3>
                    <span className={`inline-block px-2.5 py-0.5 rounded text-xxs font-semibold mt-1.5 ${getStatusColor(journey.status)}`}>
                      {getStatusLabel(journey.status)}
                    </span>
                  </div>
                  <span className="text-slate-500 font-mono text-xxs">
                    Duration: {journey.expectedDuration} mins
                  </span>
                </CardHeader>
                <CardContent className="pl-8 pt-5 space-y-4">
                  <div className="space-y-2 text-xs sm:text-sm">
                    <div className="flex items-center gap-2 text-slate-300">
                      <Navigation size={16} className="text-slate-450 shrink-0" />
                      <span>Route: <strong>{journey.startLocation} ➔ {journey.destination}</strong></span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-300">
                      <Clock size={16} className="text-slate-455 shrink-0" />
                      <span>Expected Arrival: <strong>{new Date(journey.expectedArrivalAt).toLocaleTimeString()}</strong></span>
                    </div>
                  </div>

                  <div className="bg-slate-950/45 p-3 rounded-lg border border-slate-850 text-xs flex justify-between items-center">
                    <span className="text-slate-400">Last Report:</span>
                    <strong className="text-blue-400">{journey.lastStatus}</strong>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Historical Shared Journeys */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
          <History size={18} className="text-slate-405" />
          Journey History
        </h2>
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-850 text-slate-455 uppercase text-xxs font-semibold">
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 px-4">Route</th>
                  <th className="py-3 px-4">Arrival time</th>
                  <th className="py-3 px-4 text-right">Result</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850/80">
                {data.history.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="text-center py-6 text-slate-500 text-xs">
                      No past journeys logged.
                    </td>
                  </tr>
                ) : (
                  data.history.map((jny) => (
                    <tr key={jny._id} className="text-slate-305 hover:bg-slate-900/10">
                      <td className="py-3 px-4 font-semibold text-slate-205">
                        {jny.user.name}
                      </td>
                      <td className="py-3 px-4 text-slate-300">
                        {jny.startLocation} ➔ {jny.destination}
                      </td>
                      <td className="py-3 px-4 text-slate-400">
                        {jny.completedAt ? new Date(jny.completedAt).toLocaleString() : 'Cancelled'}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <span className={`px-2 py-0.5 rounded text-xxs font-semibold ${getStatusColor(jny.status)}`}>
                          {jny.status === 'completed' ? '✓ Safe' : jny.status}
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
