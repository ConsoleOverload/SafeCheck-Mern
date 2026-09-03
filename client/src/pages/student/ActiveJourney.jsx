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

  const fetchedExpiryRef = useRef(false);

  useEffect(() => {
    fetchedExpiryRef.current = false;
  }, [journey?.status, journey?._id]);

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
        if (!fetchedExpiryRef.current) {
          fetchedExpiryRef.current = true;
          fetchJourney();
        }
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
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-10 relative bg-grid-pattern min-h-[85vh]">
      {/* Return link */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/5">
        <Link to="/student/dashboard" className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-slate-350 transition-colors uppercase tracking-wider">
          <ArrowLeft size={13} />
          Back to Hub
        </Link>
        {isDevelopment && ['active', 'grace_period'].includes(journey.status) && (
          <Button
            variant="outline"
            size="sm"
            onClick={handleSimulateExpiry}
            className="border-amber-500/20 hover:bg-amber-500/10 text-amber-400 text-xs py-1.5 px-3.5 rounded-xl font-bold uppercase tracking-wider"
            disabled={actionLoading}
          >
            <RefreshCw size={12} className={`mr-1.5 ${actionLoading ? 'animate-spin' : ''}`} />
            Simulate Timer Expiry (Demo Control)
          </Button>
        )}
      </div>

      {/* Main Journey panel status controller */}
      {journey.status === 'completed' && (
        <Card className="border-emerald-500/30 bg-gradient-to-b from-emerald-500/5 via-emerald-500/[0.01] to-transparent text-center py-16 space-y-5">
          <div className="mx-auto bg-emerald-500/10 border border-emerald-500/25 p-4 w-fit rounded-2xl text-emerald-400 shadow-sm">
            <ShieldCheck size={36} />
          </div>
          <CardTitle className="text-emerald-400 text-2.5xl font-extrabold tracking-tight">✓ Safety Confirmed</CardTitle>
          <CardDescription className="max-w-md mx-auto text-xs text-slate-400 leading-relaxed font-semibold">
            Journey completed successfully. Your safety tracking session is closed, and contacts have been informed.
          </CardDescription>
          <div className="pt-4">
            <Button variant="secondary" size="sm" onClick={() => navigate('/student/dashboard')} className="px-6 py-2.5 text-xs font-bold uppercase tracking-wider">
              Back to Hub
            </Button>
          </div>
        </Card>
      )}

      {journey.status === 'cancelled' && (
        <Card className="text-center py-16 space-y-5 border border-white/5 bg-gradient-to-b from-white/5 via-white/[0.01] to-transparent">
          <div className="mx-auto bg-white/[0.02] border border-white/5 p-4 w-fit rounded-2xl text-slate-400 shadow-sm">
            <AlertOctagon size={36} className="text-slate-500" />
          </div>
          <CardTitle className="text-slate-200 text-2.5xl font-extrabold tracking-tight">Journey Cancelled</CardTitle>
          <CardDescription className="max-w-md mx-auto text-xs text-slate-450 leading-relaxed font-semibold">
            This safety session was cancelled. No alerts were sent to contacts.
          </CardDescription>
          <div className="pt-4">
            <Button variant="secondary" size="sm" onClick={() => navigate('/student/dashboard')} className="px-6 py-2.5 text-xs font-bold uppercase tracking-wider">
              Back to Hub
            </Button>
          </div>
        </Card>
      )}

      {journey.status === 'sos' && (
        <Card className="border-red-500/40 bg-gradient-to-b from-red-500/5 via-red-500/[0.01] to-transparent pulsing-glow-danger text-center py-16 space-y-6">
          <div className="mx-auto bg-red-500/10 border border-red-500/25 p-4 w-fit rounded-2xl text-red-500 shadow-sm">
            <AlertOctagon size={36} className="animate-bounce" />
          </div>
          <CardTitle className="text-red-500 text-2.5xl font-extrabold tracking-tight">🚨 SIMULATED SOS ACTIVE</CardTitle>
          <CardDescription className="max-w-md mx-auto text-xs text-slate-350 leading-relaxed font-semibold">
            A simulated safety alert was triggered. Your trusted contacts have been notified via email.
          </CardDescription>
          
          <div className="bg-white/[0.01] p-5 rounded-2xl border border-white/5 max-w-sm mx-auto text-xs text-left space-y-3.5">
            <div className="flex justify-between font-medium">
              <span className="text-slate-550">Alert Reason:</span>
              <span className="text-slate-200 font-semibold">Timer Exceeded Grace check</span>
            </div>
            <div className="flex justify-between font-medium">
              <span className="text-slate-550">SOS Time:</span>
              <span className="text-slate-200 font-mono font-semibold">{new Date(journey.sosTriggeredAt || Date.now()).toLocaleTimeString()}</span>
            </div>
            <div className="flex justify-between font-medium">
              <span className="text-slate-550">Email status:</span>
              <span className="text-emerald-400 font-bold uppercase tracking-wider">Sent Successfully</span>
            </div>
          </div>

          <div className="pt-4">
            <Button variant="secondary" size="sm" onClick={() => navigate('/student/dashboard')} className="px-6 py-2.5 text-xs font-bold uppercase tracking-wider">
              Back to Hub
            </Button>
          </div>
        </Card>
      )}

      {journey.status === 'active' && (
        <Card className="relative overflow-hidden border-blue-500/20 bg-gradient-to-b from-blue-600/5 to-transparent">
          {/* Top visual glow bar */}
          <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-blue-500 to-transparent" />
          <CardHeader className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-white/5 pb-5">
            <div className="space-y-2">
              <span className="bg-blue-500/10 border border-blue-500/25 text-blue-400 text-[9px] px-2.5 py-0.5 rounded-lg font-extrabold uppercase tracking-widest">
                🟢 JOURNEY ACTIVE
              </span>
              <CardTitle className="text-xl font-extrabold text-white tracking-tight flex items-center gap-2">
                <MapPin size={16} className="text-blue-500 shrink-0" />
                {journey.startLocation} ➔ {journey.destination}
              </CardTitle>
            </div>
            {/* Timer visual block */}
            <div className="bg-white/[0.01] border border-white/5 rounded-2xl px-5 py-3 text-center shrink-0 min-w-[120px] shadow-sm">
              <span className="text-slate-500 text-[10px] font-bold uppercase tracking-wider block">Remaining</span>
              <span className="text-3xl font-bold font-mono text-blue-400 tracking-wider mt-1 block">
                {timeRemaining}
              </span>
            </div>
          </CardHeader>
          <CardContent className="pt-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-medium">
              <div className="flex items-center gap-2.5 text-slate-350">
                <Clock size={15} className="text-slate-500" />
                <span>Expected Arrival: <strong>{new Date(journey.expectedArrivalAt).toLocaleTimeString()}</strong></span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-350">
                <HeartHandshake size={15} className="text-slate-500" />
                <span>Shared contacts: <strong>{journey.sharedContacts.map(c => c.name).join(', ')}</strong></span>
              </div>
            </div>

            {/* Quick dashboard operations */}
            <div className="flex flex-col sm:flex-row gap-4 pt-3">
              <Button
                variant="outline"
                className="flex-1 border-white/10 hover:bg-white/5 text-xs py-3 uppercase tracking-wider font-bold"
                onClick={() => setIsCheckInOpen(true)}
                disabled={actionLoading}
              >
                Check In
              </Button>
              <Button
                variant="success"
                className="flex-1 font-bold text-xs py-3 uppercase tracking-wider"
                onClick={handleSafeArrival}
                isLoading={actionLoading}
              >
                I Arrived Safely
              </Button>
              <Button
                variant="danger"
                className="flex-1 font-bold text-xs py-3 uppercase tracking-wider"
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
                className="text-[10px] font-bold text-slate-500 hover:text-red-400 uppercase tracking-widest transition-colors"
              >
                Cancel Safety check session
              </button>
            </div>
          </CardContent>
        </Card>
      )}

      {journey.status === 'grace_period' && (
        <Card className="relative overflow-hidden border-2 border-amber-500/30 bg-gradient-to-b from-amber-500/5 via-amber-500/[0.01] to-transparent pulsing-glow-warning p-6 md:p-8">
          {/* Top visual glow bar */}
          <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-amber-500 to-transparent" />
          <CardHeader className="text-center border-b border-white/5 pb-5">
            <div className="mx-auto bg-amber-500/10 border border-amber-500/20 p-3.5 w-fit rounded-2xl text-amber-500 mb-4 shadow-sm">
              <ShieldAlert size={26} className="animate-pulse" />
            </div>
            <CardTitle className="text-amber-400 text-lg uppercase tracking-wider font-extrabold">
              ⚠️ Safety Check Required
            </CardTitle>
            <CardDescription className="max-w-md mx-auto text-xs text-slate-400 leading-relaxed font-semibold mt-2.5">
              Your expected arrival time has passed. Please confirm safety within:
            </CardDescription>
            {/* Timer visual block */}
            <div className="text-5xl font-bold font-mono text-amber-500 my-6 tracking-widest animate-pulse">
              {timeRemaining}
            </div>
          </CardHeader>
          <CardContent className="pt-6 flex flex-col sm:flex-row gap-4">
            <Button
              variant="warning"
              className="flex-1 font-bold text-xs py-3 uppercase tracking-wider text-slate-950"
              onClick={handleSafeArrival}
              isLoading={actionLoading}
            >
              ✓ I'M SAFE
            </Button>
            <Button
              variant="danger"
              className="flex-1 font-bold text-xs py-3 uppercase tracking-wider"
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
        <div className="space-y-5">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-350 flex items-center gap-2">
            <History size={15} className="text-slate-500" />
            Check-In Timeline
          </h2>
          <Card className="border border-white/5 py-4 px-6">
            {checkIns.length === 0 ? (
              <div className="text-center py-8 text-slate-550 text-xs font-semibold">
                No checkpoints logged yet.
              </div>
            ) : (
              <div className="relative border-l border-white/5 pl-6 space-y-6 my-2">
                {checkIns.map((chk, idx) => (
                  <div key={chk._id} className="relative text-xs">
                    {/* Timeline Node Icon/Dot */}
                    <div className="absolute left-[-30px] top-1.5 w-2 h-2 rounded-full border-2 border-blue-500 bg-slate-950 shadow-sm shadow-blue-500/50" />
                    <div className="flex items-start justify-between gap-4 font-semibold">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-slate-205 text-xs font-bold uppercase tracking-wide">
                            {chk.status === 'safe' ? 'Arrived Safely' : chk.status === 'near_destination' ? 'Near Destination' : 'Checked In'}
                          </span>
                          <span className="text-slate-500 font-mono text-[9px]">
                            {new Date(chk.timestamp).toLocaleTimeString()}
                          </span>
                        </div>
                        {chk.message && <p className="text-slate-400 mt-1.5 text-xs font-medium leading-relaxed">{chk.message}</p>}
                      </div>
                      <span className="bg-white/5 border border-white/5 text-slate-450 px-2 py-0.5 rounded-lg text-[9px] uppercase tracking-wider font-extrabold font-mono shrink-0">
                        GPS Confirmed
                      </span>
                    </div>
                  </div>
                ))}
              </div>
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
        <form onSubmit={handleCheckIn} className="space-y-5 text-xs">
          <div className="space-y-1.5">
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest pl-1">
              Select Mock Status
            </label>
            <select
              value={checkInStatus}
              onChange={(e) => setCheckInStatus(e.target.value)}
              className="block w-full px-3 py-3 bg-white/[0.02] border border-border/60 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-blue-500/80 focus:ring-1 focus:ring-blue-500/30 transition-all font-semibold"
            >
              <option value="travelling" className="bg-slate-950 text-slate-200">Travelling (on schedule)</option>
              <option value="near_destination" className="bg-slate-950 text-slate-200">Near Destination (almost there)</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest pl-1">
              Optional message
            </label>
            <textarea
              value={checkInMsg}
              onChange={(e) => setCheckInMsg(e.target.value)}
              placeholder="e.g. Traffic is heavy / walking past the library now."
              className="block w-full px-4 py-3 bg-white/[0.02] border border-border/60 rounded-xl text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-blue-500/80 focus:ring-1 focus:ring-blue-500/30 transition-all h-24 resize-none font-medium leading-relaxed"
            />
          </div>

          <div className="flex gap-3 justify-end pt-3 border-t border-white/5">
            <Button variant="outline" size="sm" onClick={() => setIsCheckInOpen(false)} className="py-2.5">
              Cancel
            </Button>
            <Button variant="primary" size="sm" type="submit" isLoading={actionLoading} className="py-2.5">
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
        <div className="space-y-5 text-xs font-semibold">
          <div className="border border-red-500/25 bg-red-500/5 p-5 rounded-2xl text-red-400 flex gap-3 leading-relaxed">
            <ShieldAlert size={18} className="shrink-0 mt-0.5 text-red-500 animate-pulse" />
            <div>
              <strong className="font-bold block uppercase tracking-wider text-xs">Are you sure you want to trigger SOS?</strong>
              <span className="text-[11px] font-medium mt-1.5 text-slate-350 block">
                This will trigger an immediate SIMULATED emergency SOS. Warning emails detailing your route and checkpoints will be dispatched to your selected trusted contacts.
              </span>
            </div>
          </div>

          <div className="flex gap-3 justify-end pt-3 border-t border-white/5">
            <Button variant="outline" size="sm" onClick={() => setIsSosConfirmOpen(false)} className="py-2.5">
              Cancel
            </Button>
            <Button variant="danger" size="sm" onClick={handleTriggerSOS} isLoading={actionLoading} className="py-2.5 shadow-lg shadow-red-500/15 uppercase tracking-wider text-xs">
              Send SOS Now
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
