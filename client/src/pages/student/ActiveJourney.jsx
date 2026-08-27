import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api } from '../../services/api';
import { Button } from '../../components/ui/Button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/Card';
import { Dialog } from '../../components/ui/Dialog';
import { MapPin, Clock, ShieldAlert, ShieldCheck, AlertOctagon, HeartHandshake, History, Plus, ArrowLeft, RefreshCw } from 'lucide-react';

export default function ActiveJourney() {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [journey, setJourney] = useState(null);
  const [checkIns, setCheckIns] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Timer state
  const [timeRemaining, setTimeRemaining] = useState('');
  const [isTimerEnded, setIsTimerEnded] = useState(false);

  // Dialog controls
  const [isCheckInOpen, setIsCheckInOpen] = useState(false);
  const [isSosConfirmOpen, setIsSosConfirmOpen] = useState(false);
  
  // Check-in form fields
  const [checkInStatus, setCheckInStatus] = useState('travelling');
  const [checkInMsg, setCheckInMsg] = useState('');
  
  const [actionLoading, setActionLoading] = useState(false);
  
  // Fetch journey data
  const fetchJourney = async () => {
    try {
      const response = await api.journeys.get(id);
      if (response.success) {
        setJourney(response.data.journey);
        setCheckIns(response.data.checkIns);
      }
    } catch (err) {
      setError(err.message || 'Failed to load journey details.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchJourney();
    
    // Poll journey state from server every 5 seconds to keep synced
    const pollInterval = setInterval(fetchJourney, 5000);
    return () => clearInterval(pollInterval);
  }, [id]);

  // Timer countdown updater
  useEffect(() => {
    if (!journey) return;

    const updateTimer = () => {
      let targetTime = null;

      if (journey.status === 'active') {
        targetTime = new Date(journey.expectedArrivalAt).getTime();
      } else if (journey.status === 'grace_period') {
        targetTime = new Date(journey.gracePeriodEndsAt).getTime();
      }

      if (!targetTime) {
        setTimeRemaining('');
        return;
      }

      const diff = targetTime - Date.now();

      if (diff <= 0) {
        setTimeRemaining('00:00');
        setIsTimerEnded(true);
        // Force refresh state from server
        fetchJourney();
        return;
      }

      setIsTimerEnded(false);
      const minutes = Math.floor((diff / 1000 / 60) % 60);
      const seconds = Math.floor((diff / 1000) % 60);

      const strMin = String(minutes).padStart(2, '0');
      const strSec = String(seconds).padStart(2, '0');
      setTimeRemaining(`${strMin}:${strSec}`);
    };

    // Run immediately
    updateTimer();

    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [journey]);

  // Action: Add Check-in
  const handleCheckIn = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      const res = await api.journeys.checkIn(journey._id, checkInStatus, checkInMsg);
      if (res.success) {
        setIsCheckInOpen(false);
        setCheckInMsg('');
        fetchJourney();
      }
    } catch (err) {
      alert(err.message || 'Check-in failed');
    } finally {
      setActionLoading(false);
    }
  };

  // Action: Confirm safety ("I'm Safe")
  const handleSafeArrival = async () => {
    setActionLoading(true);
    try {
      const res = await api.journeys.safe(journey._id);
      if (res.success) {
        fetchJourney();
      }
    } catch (err) {
      alert(err.message || 'Request failed');
    } finally {
      setActionLoading(false);
    }
  };

  // Action: Cancel journey
  const handleCancelJourney = async () => {
    if (!window.confirm('Are you sure you want to cancel this safety session? Contacts will not be alerted.')) return;
    setActionLoading(true);
    try {
      const res = await api.journeys.cancel(journey._id);
      if (res.success) {
        fetchJourney();
      }
    } catch (err) {
      alert(err.message || 'Cancellation failed');
    } finally {
      setActionLoading(false);
    }
  };

  // Action: Confirm & Trigger SOS
  const handleTriggerSOS = async () => {
    setIsSosConfirmOpen(false);
    setActionLoading(true);
    try {
      const res = await api.journeys.sos(journey._id);
      if (res.success) {
        fetchJourney();
      }
    } catch (err) {
      alert(err.message || 'Failed to trigger SOS');
    } finally {
      setActionLoading(false);
    }
  };

  // Action: Simulate Expiry (DEV ONLY)
  const handleSimulateExpiry = async () => {
    setActionLoading(true);
    try {
      const res = await api.dev.simulateExpiry(journey._id);
      if (res.success) {
        fetchJourney();
      }
    } catch (err) {
      alert(err.message || 'Simulation failed');
    } finally {
      setActionLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error || !journey) {
    return (
      <div className="max-w-md mx-auto px-4 py-12 text-center space-y-4">
        <div className="bg-red-500/10 border border-red-500/25 text-red-400 text-sm p-4 rounded-lg">
          {error || 'Journey session not found.'}
        </div>
        <Link to="/student/dashboard" className="inline-flex items-center gap-1.5 text-xs text-blue-450 hover:underline">
          <ArrowLeft size={14} />
          Return to Dashboard
        </Link>
      </div>
    );
  }

  const isDevelopment = true; // Enabled for college/hackathon demonstration

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      {/* Return link */}
      <div className="flex items-center justify-between">
        <Link to="/student/dashboard" className="inline-flex items-center gap-1.5 text-xs text-slate-450 hover:text-slate-200 transition-colors">
          <ArrowLeft size={14} />
          Back to Dashboard
        </Link>
        {isDevelopment && ['active', 'grace_period'].includes(journey.status) && (
          <Button
            variant="outline"
            size="sm"
            onClick={handleSimulateExpiry}
            className="border-yellow-600/35 hover:bg-yellow-500/10 text-yellow-450 text-xs gap-1.5"
            disabled={actionLoading}
          >
            <RefreshCw size={12} className={actionLoading ? 'animate-spin' : ''} />
            Simulate Timer Expiry (Demo Control)
          </Button>
        )}
      </div>

      {/* Main Journey panel status controller */}
      {journey.status === 'completed' && (
        <Card className="border-emerald-500/30 bg-emerald-500/5 text-center py-10 space-y-4">
          <div className="mx-auto bg-slate-900 border border-slate-800 p-3.5 w-fit rounded-full text-emerald-400">
            <ShieldCheck size={40} />
          </div>
          <CardTitle className="text-emerald-400 text-2xl font-bold">✓ You're Safe</CardTitle>
          <CardDescription className="max-w-md mx-auto">
            Journey completed successfully. Your expected safety tracking session is closed, and contacts have been informed.
          </CardDescription>
          <div className="pt-2">
            <Button variant="secondary" size="sm" onClick={() => navigate('/student/dashboard')}>
              Back to Dashboard
            </Button>
          </div>
        </Card>
      )}

      {journey.status === 'cancelled' && (
        <Card className="text-center py-10 space-y-4">
          <div className="mx-auto bg-slate-900 border border-slate-800 p-3.5 w-fit rounded-full text-slate-400">
            <AlertOctagon size={40} />
          </div>
          <CardTitle className="text-slate-400 text-2xl font-bold">Journey Cancelled</CardTitle>
          <CardDescription className="max-w-md mx-auto">
            This safety session was cancelled. No alerts were sent to contacts.
          </CardDescription>
          <div className="pt-2">
            <Button variant="secondary" size="sm" onClick={() => navigate('/student/dashboard')}>
              Back to Dashboard
            </Button>
          </div>
        </Card>
      )}

      {journey.status === 'sos' && (
        <Card className="border-red-500/40 bg-red-500/5 pulsing-glow-danger text-center py-10 space-y-4">
          <div className="mx-auto bg-red-950/20 border border-red-500/20 p-3.5 w-fit rounded-full text-red-500">
            <AlertOctagon size={40} className="animate-bounce" />
          </div>
          <CardTitle className="text-red-500 text-2xl font-bold">🚨 SIMULATED SOS ACTIVE</CardTitle>
          <CardDescription className="max-w-md mx-auto text-slate-300">
            A simulated safety alert was triggered. Your trusted contacts have been notified via email.
          </CardDescription>
          
          <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-850 max-w-sm mx-auto text-xs text-left space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-400">Alert Reason:</span>
              <span className="text-slate-200 font-medium">Timer Exceeded Grace check</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">SOS Time:</span>
              <span className="text-slate-200 font-mono">{new Date(journey.sosTriggeredAt || Date.now()).toLocaleTimeString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Email status:</span>
              <span className="text-emerald-400 font-semibold">Sent Successfully</span>
            </div>
          </div>

          <div className="pt-2">
            <Button variant="secondary" size="sm" onClick={() => navigate('/student/dashboard')}>
              Back to Hub
            </Button>
          </div>
        </Card>
      )}

      {journey.status === 'active' && (
        <Card className="relative overflow-hidden border-blue-500/20">
          <div className="absolute top-0 left-0 w-2.5 h-full bg-blue-600" />
          <CardHeader className="pl-8 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-850 pb-4">
            <div>
              <span className="bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs px-2.5 py-0.5 rounded font-semibold uppercase tracking-wider">
                🟢 JOURNEY ACTIVE
              </span>
              <CardTitle className="mt-2 text-xl font-bold flex items-center gap-2">
                <MapPin size={18} className="text-blue-500 shrink-0" />
                {journey.startLocation} ➔ {journey.destination}
              </CardTitle>
            </div>
            {/* Timer visual block */}
            <div className="bg-slate-950/60 border border-slate-800 rounded-xl px-5 py-3 text-center shrink-0">
              <span className="text-slate-450 text-xxs font-semibold uppercase tracking-wider block">Remaining</span>
              <span className="text-2xl font-bold font-mono text-blue-400 tracking-wider mt-0.5 block">
                {timeRemaining}
              </span>
            </div>
          </CardHeader>
          <CardContent className="pl-8 pt-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
              <div className="flex items-center gap-2.5 text-slate-300">
                <Clock size={16} className="text-slate-400" />
                <span>Expected Arrival: <strong>{new Date(journey.expectedArrivalAt).toLocaleTimeString()}</strong></span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-300">
                <HeartHandshake size={16} className="text-slate-400" />
                <span>Shared contacts: <strong>{journey.sharedContacts.map(c => c.name).join(', ')}</strong></span>
              </div>
            </div>

            {/* Quick dashboard operations */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Button
                variant="outline"
                className="flex-1 border-slate-800"
                onClick={() => setIsCheckInOpen(true)}
                disabled={actionLoading}
              >
                Check In
              </Button>
              <Button
                variant="success"
                className="flex-1 font-semibold"
                onClick={handleSafeArrival}
                isLoading={actionLoading}
              >
                I Arrived Safely
              </Button>
              <Button
                variant="danger"
                className="flex-1 font-semibold"
                onClick={() => setIsSosConfirmOpen(true)}
                disabled={actionLoading}
              >
                🚨 SEND SOS NOW
              </Button>
            </div>

            {/* Cancellation trigger link */}
            <div className="text-center pt-2">
              <button
                onClick={handleCancelJourney}
                className="text-xs text-slate-450 hover:text-red-400 transition-colors uppercase tracking-wider"
              >
                Cancel Safety check session
              </button>
            </div>
          </CardContent>
        </Card>
      )}

      {journey.status === 'grace_period' && (
        <Card className="relative overflow-hidden border-2 border-amber-500/40 bg-amber-500/5 pulsing-glow-warning">
          <div className="absolute top-0 left-0 w-2.5 h-full bg-amber-500" />
          <CardHeader className="pl-8 text-center border-b border-slate-850 pb-5">
            <div className="mx-auto bg-amber-500/10 border border-amber-500/20 p-2.5 w-fit rounded-full text-amber-500 mb-2">
              <ShieldAlert size={28} />
            </div>
            <CardTitle className="text-amber-400 text-xl font-bold uppercase tracking-wider">
              ⚠️ Safety Check Required
            </CardTitle>
            <CardDescription className="max-w-md mx-auto text-slate-205">
              Your expected arrival time has passed. We understand journeys can be delayed by traffic or weather.
              Please confirm your safety within:
            </CardDescription>
            {/* Timer visual block */}
            <div className="text-4xl font-extrabold font-mono text-amber-500 my-4 tracking-widest">
              {timeRemaining}
            </div>
          </CardHeader>
          <CardContent className="pl-8 pt-5 flex flex-col sm:flex-row gap-3">
            <Button
              variant="warning"
              className="flex-1 font-bold text-slate-900"
              onClick={handleSafeArrival}
              isLoading={actionLoading}
            >
              ✓ I'M SAFE
            </Button>
            <Button
              variant="danger"
              className="flex-1 font-semibold"
              onClick={() => setIsSosConfirmOpen(true)}
              disabled={actionLoading}
            >
              🚨 SEND SOS NOW
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Check-ins Timeline history */}
      {journey.status !== 'completed' && (
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <History size={18} className="text-slate-400" />
            Check-In Timeline
          </h2>
          <Card className="divide-y divide-slate-850/80">
            {checkIns.length === 0 ? (
              <div className="text-center py-6 text-slate-500 text-xs">
                No check-ins logged yet.
              </div>
            ) : (
              checkIns.map((chk, idx) => (
                <div key={chk._id} className="py-3 first:pt-0 last:pb-0 flex items-start justify-between text-xs sm:text-sm">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-200">
                        {chk.status === 'safe' ? '✓ Arrived' : chk.status === 'near_destination' ? 'Near Destination' : 'Travelling'}
                      </span>
                      <span className="text-slate-500 font-mono text-xxs">
                        {new Date(chk.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                    {chk.message && <p className="text-slate-400 mt-1 text-xs">{chk.message}</p>}
                  </div>
                  <span className="bg-slate-950 border border-slate-800 text-slate-400 px-2 py-0.5 rounded text-xxs">
                    Mock GPS Confirmed
                  </span>
                </div>
              ))
            )}
          </Card>
        </div>
      )}

      {/* Modal Dialog: Add Check-in */}
      <Dialog
        isOpen={isCheckInOpen}
        onClose={() => setIsCheckInOpen(false)}
        title="Log a Check-In Status"
      >
        <form onSubmit={handleCheckIn} className="space-y-4 text-xs sm:text-sm">
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Select Mock Status
            </label>
            <select
              value={checkInStatus}
              onChange={(e) => setCheckInStatus(e.target.value)}
              className="block w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
            >
              <option value="travelling">Travelling (on schedule)</option>
              <option value="near_destination">Near Destination (almost there)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Optional message
            </label>
            <textarea
              value={checkInMsg}
              onChange={(e) => setCheckInMsg(e.target.value)}
              placeholder="e.g. Traffic is heavy / walking past the library now."
              className="block w-full px-3 py-2 bg-slate-950/60 border border-slate-800 rounded-lg text-sm text-slate-100 placeholder-slate-550 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all h-24 resize-none"
            />
          </div>

          <div className="flex gap-3 justify-end pt-2">
            <Button variant="outline" size="sm" onClick={() => setIsCheckInOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" type="submit" isLoading={actionLoading}>
              Post Status
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Modal Dialog: Confirm Manual SOS */}
      <Dialog
        isOpen={isSosConfirmOpen}
        onClose={() => setIsSosConfirmOpen(false)}
        title="Confirm Emergency SOS"
      >
        <div className="space-y-4 text-xs sm:text-sm">
          <div className="border border-red-500/25 bg-red-500/5 p-4 rounded-lg text-red-400 flex gap-3">
            <ShieldAlert size={20} className="shrink-0 mt-0.5" />
            <div>
              <strong className="font-bold block">Are you sure you want to trigger SOS?</strong>
              <span className="text-xs leading-relaxed mt-1 block">
                This will trigger an immediate SIMULATED emergency SOS. Warning emails detailing your route and checkpoints will be dispatched to your selected trusted contacts.
              </span>
            </div>
          </div>

          <div className="flex gap-3 justify-end pt-2">
            <Button variant="outline" size="sm" onClick={() => setIsSosConfirmOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" size="sm" onClick={handleTriggerSOS} isLoading={actionLoading}>
              Send SOS Now
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
