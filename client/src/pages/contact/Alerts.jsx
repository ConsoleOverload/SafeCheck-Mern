import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { ArrowLeft, Bell, BellRing, CheckCircle, AlertTriangle, Check } from 'lucide-react';

export default function ContactAlerts() {
  const [alerts, setAlerts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const fetchAlerts = async () => {
    try {
      const response = await api.alerts.list();
      if (response.success) {
        setAlerts(response.data);
      }
    } catch (err) {
      setError(err.message || 'Failed to retrieve alerts.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, []);

  const handleAcknowledgeAlert = async (alertId) => {
    setActionLoading(true);
    try {
      const response = await api.alerts.acknowledge(alertId);
      if (response.success) {
        fetchAlerts();
      }
    } catch (err) {
      alert(err.message || 'Failed to acknowledge alert.');
    } finally {
      setActionLoading(false);
    }
  };

  const getAlertIcon = (type) => {
    switch (type) {
      case 'SOS': return <AlertTriangle className="text-red-500 shrink-0" size={18} />;
      case 'GRACE_PERIOD': return <BellRing className="text-amber-500 shrink-0" size={18} />;
      case 'SAFE_ARRIVAL': return <CheckCircle className="text-emerald-500 shrink-0" size={18} />;
      default: return <Bell className="text-slate-400 shrink-0" size={18} />;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-10 relative bg-grid-pattern min-h-[85vh]">
      {/* Return to Dashboard */}
      <div className="pb-6 border-b border-white/5">
        <Link to="/contact/dashboard" className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-slate-350 transition-colors uppercase tracking-wider">
          <ArrowLeft size={13} />
          Back to Center
        </Link>
      </div>

      <div>
        <h1 className="text-2xl sm:text-3.5xl font-extrabold text-white tracking-tight">Shared Alerts Feed</h1>
        <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider mt-1.5 font-sans">History of notifications sent by students who designated you as a contact.</p>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs py-3.5 px-4 rounded-xl font-semibold">
          {error}
        </div>
      )}

      {/* Alerts list */}
      <Card className="divide-y divide-white/5 border border-white/5 py-2 px-6 bg-transparent">
        {alerts.length === 0 ? (
          <div className="text-center py-12 text-slate-550 text-xs font-semibold">
            No alerts logged for shared student journeys.
          </div>
        ) : (
          alerts.map((alert) => (
            <div key={alert._id} className="py-5 flex items-start gap-4 text-xs font-semibold">
              <div className="bg-white/[0.01] p-2.5 rounded-xl border border-white/5 shadow-sm">
                {getAlertIcon(alert.type)}
              </div>
              <div className="flex-1 space-y-2">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                  <span className="font-bold text-slate-200 text-sm leading-snug">
                    {alert.title} — Student: {alert.journey.user ? alert.journey.user.name : 'Unknown'}
                  </span>
                  <span className="text-slate-500 font-mono text-[10px]">
                    {new Date(alert.createdAt).toLocaleString()}
                  </span>
                </div>
                <p className="text-slate-400 text-xs leading-relaxed font-medium">{alert.message}</p>
                <div className="flex items-center justify-between gap-4 pt-1">
                  <div className="flex items-center gap-3 text-[10px]">
                    <span className="text-slate-500 uppercase tracking-wide">Channel: <strong className="text-slate-350 font-bold">{alert.channel}</strong></span>
                    <span className="text-white/10">•</span>
                    <span className={`font-extrabold uppercase tracking-widest ${
                      alert.status === 'acknowledged' ? 'text-emerald-400' : 'text-slate-500'
                    }`}>
                      {alert.status}
                    </span>
                  </div>

                  {alert.status !== 'acknowledged' && alert.type === 'SOS' && (
                    <Button
                      variant="danger"
                      size="sm"
                      className="font-bold text-[10px] px-3.5 py-1.5 uppercase tracking-wider rounded-lg shadow-sm shadow-red-500/10"
                      onClick={() => handleAcknowledgeAlert(alert._id)}
                      isLoading={actionLoading}
                    >
                      <Check size={11} />
                      Acknowledge
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </Card>
    </div>
  );
}
