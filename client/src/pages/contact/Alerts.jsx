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
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      {/* Return to Dashboard */}
      <Link to="/contact/dashboard" className="inline-flex items-center gap-1.5 text-xs text-slate-455 hover:text-slate-205 transition-colors mb-2">
        <ArrowLeft size={14} />
        Back to Safety Center
      </Link>

      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-100">Shared Alerts Feed</h1>
        <p className="text-sm text-slate-455 mt-1 font-normal">History of notifications sent by students who designated you as a contact.</p>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/25 text-red-400 text-sm p-4 rounded-lg">
          {error}
        </div>
      )}

      {/* Alerts list */}
      <Card className="divide-y divide-slate-850">
        {alerts.length === 0 ? (
          <div className="text-center py-10 text-slate-500 text-sm">
            No alerts logged for shared student journeys.
          </div>
        ) : (
          alerts.map((alert) => (
            <div key={alert._id} className="py-4 first:pt-0 last:pb-0 flex items-start gap-4 text-xs sm:text-sm">
              <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-850">
                {getAlertIcon(alert.type)}
              </div>
              <div className="flex-1 space-y-1">
                <div className="flex items-center justify-between gap-4">
                  <span className="font-semibold text-slate-200">
                    {alert.title} — Student: {alert.journey.user ? alert.journey.user.name : 'Unknown'}
                  </span>
                  <span className="text-slate-500 font-mono text-xxs shrink-0">
                    {new Date(alert.createdAt).toLocaleString()}
                  </span>
                </div>
                <p className="text-slate-400 text-xs">{alert.message}</p>
                <div className="flex items-center justify-between gap-2 pt-2">
                  <div className="flex items-center gap-2 text-xxs text-slate-500">
                    <span>Channel: <strong className="text-slate-450 font-normal uppercase">{alert.channel}</strong></span>
                    <span>•</span>
                    <span className={`font-semibold uppercase ${
                      alert.status === 'acknowledged' ? 'text-emerald-400' : 'text-slate-455'
                    }`}>
                      {alert.status}
                    </span>
                  </div>

                  {alert.status !== 'acknowledged' && alert.type === 'SOS' && (
                    <Button
                      variant="danger"
                      size="sm"
                      className="font-bold text-xxs px-2.5 py-1"
                      onClick={() => handleAcknowledgeAlert(alert._id)}
                      isLoading={actionLoading}
                    >
                      <Check size={12} />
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
