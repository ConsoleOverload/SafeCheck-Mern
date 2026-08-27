import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../../services/api';
import { Button } from '../../components/ui/Button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/Card';
import { MapPin, Clock, ShieldAlert, ArrowLeft, Users, Check } from 'lucide-react';

export default function NewJourney() {
  const navigate = useNavigate();
  const [contacts, setContacts] = useState([]);
  const [isLoadingContacts, setIsLoadingContacts] = useState(true);
  
  const [startLocation, setStartLocation] = useState('');
  const [destination, setDestination] = useState('');
  const [expectedDuration, setExpectedDuration] = useState(30); // default 30 mins
  const [selectedContacts, setSelectedContacts] = useState([]);
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Fetch contacts list on load
  useEffect(() => {
    const fetchContacts = async () => {
      try {
        const response = await api.contacts.list();
        if (response.success) {
          setContacts(response.data);
          // Auto select first contact if only one exists
          if (response.data.length === 1) {
            setSelectedContacts([response.data[0]._id]);
          }
        }
      } catch (err) {
        setError('Failed to load trusted contacts. Please try again.');
      } finally {
        setIsLoadingContacts(false);
      }
    };
    fetchContacts();
  }, []);

  const handleContactToggle = (contactId) => {
    setSelectedContacts((prev) =>
      prev.includes(contactId)
        ? prev.filter((id) => id !== contactId)
        : [...prev, contactId]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (selectedContacts.length === 0) {
      setError('Please select at least one trusted contact to notify in case of SOS.');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await api.journeys.create({
        startLocation,
        destination,
        expectedDuration: Number(expectedDuration),
        sharedContacts: selectedContacts
      });

      if (response.success && response.data) {
        // Navigate straight to active journey tracking page
        navigate(`/student/journey/${response.data._id}`);
      }
    } catch (err) {
      setError(err.message || 'Failed to start journey. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoadingContacts) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-12 relative bg-grid-pattern min-h-[85vh]">
      {/* Return to Dashboard */}
      <Link to="/student/dashboard" className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-slate-350 transition-colors mb-6 uppercase tracking-wider">
        <ArrowLeft size={13} />
        Back to Hub
      </Link>

      <h1 className="text-2xl sm:text-3.5xl font-extrabold text-white tracking-tight mb-2">Configure Journey</h1>
      <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-8">Establish your route details and select emergency monitoring contacts.</p>

      {contacts.length === 0 ? (
        <Card className="text-center py-12 border-amber-500/15 bg-gradient-to-b from-amber-500/5 to-transparent">
          <CardContent className="space-y-5">
            <div className="mx-auto bg-amber-500/10 p-3.5 w-fit rounded-2xl text-amber-500 border border-amber-500/20 shadow-sm">
              <ShieldAlert size={22} />
            </div>
            <CardTitle className="text-amber-500 text-lg uppercase tracking-wider">Trusted Contact Required</CardTitle>
            <CardDescription className="max-w-md mx-auto text-xs text-slate-400 leading-relaxed font-semibold">
              You must register at least one trusted contact (e.g. parent, guardian) to receive notifications before launching a SafeCheck journey.
            </CardDescription>
            <div className="pt-3">
              <Button variant="primary" size="sm" onClick={() => navigate('/student/contacts')} className="px-5">
                <Users size={14} />
                Manage Contacts
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-8">
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs py-3.5 px-4 rounded-xl font-semibold">
              {error}
            </div>
          )}

          {/* Locations */}
          <Card className="space-y-5 border border-border/50">
            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest pl-1">
                Starting Location
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <MapPin size={14} className="text-blue-500" />
                </div>
                <input
                  type="text"
                  required
                  value={startLocation}
                  onChange={(e) => setStartLocation(e.target.value)}
                  placeholder="e.g. Campus Library"
                  className="block w-full pl-10 pr-4 py-3 bg-white/[0.02] border border-border/60 rounded-xl text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-blue-500/80 focus:ring-1 focus:ring-blue-500/30 transition-all font-medium"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest pl-1">
                Destination
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <MapPin size={14} className="text-indigo-400" />
                </div>
                <input
                  type="text"
                  required
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder="e.g. Student Residence Hall"
                  className="block w-full pl-10 pr-4 py-3 bg-white/[0.02] border border-border/60 rounded-xl text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-blue-500/80 focus:ring-1 focus:ring-blue-500/30 transition-all font-medium"
                />
              </div>
            </div>
          </Card>

          {/* Time & Duration options */}
          <Card className="space-y-5 border border-border/50">
            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest pl-1">
                Expected Travel Duration (Includes Demo Test Modes)
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <Clock size={14} className="text-slate-400" />
                </div>
                <select
                  value={expectedDuration}
                  onChange={(e) => setExpectedDuration(Number(e.target.value))}
                  className="block w-full pl-10 pr-4 py-3 bg-white/[0.02] border border-border/60 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-blue-500/80 focus:ring-1 focus:ring-blue-500/30 transition-all font-semibold"
                >
                  <option value={1} className="bg-slate-950 text-slate-200">1 Minute (Demo Mode)</option>
                  <option value={2} className="bg-slate-950 text-slate-200">2 Minutes (Demo Mode)</option>
                  <option value={5} className="bg-slate-950 text-slate-200">5 Minutes (Demo Mode)</option>
                  <option value={10} className="bg-slate-950 text-slate-200">10 Minutes (Demo Mode)</option>
                  <option value={30} className="bg-slate-950 text-slate-200">30 Minutes</option>
                  <option value={60} className="bg-slate-950 text-slate-200">1 Hour</option>
                  <option value={120} className="bg-slate-950 text-slate-200">2 Hours</option>
                </select>
              </div>
              <p className="text-[10px] text-slate-500 font-semibold">
                💡 Tip: Use a short 1 or 2 minute setting to easily test safety alarms and the 5-minute grace checks!
              </p>
            </div>
          </Card>

          {/* Trusted Contact Checklist */}
          <div className="space-y-3">
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest pl-1">
              Select Trusted Contacts to Notify
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {contacts.map((contact) => {
                const isSelected = selectedContacts.includes(contact._id);
                return (
                  <div
                    key={contact._id}
                    onClick={() => handleContactToggle(contact._id)}
                    className={`border rounded-2xl p-5 cursor-pointer flex items-center justify-between transition-all select-none duration-200 ${
                      isSelected
                        ? 'border-blue-500/50 bg-blue-500/5 text-white shadow-lg'
                        : 'border-border/60 bg-white/[0.01] text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="font-bold text-sm text-slate-202">{contact.name}</div>
                      <div className="text-[10px] text-slate-500 font-mono">{contact.email}</div>
                    </div>
                    <div className={`w-5 h-5 rounded-full border flex items-center justify-center transition-all ${
                      isSelected ? 'border-blue-500 bg-blue-600 text-white' : 'border-slate-800 bg-slate-950/20'
                    }`}>
                      {isSelected && <Check size={11} />}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <Button type="submit" className="w-full py-3.5 text-xs uppercase tracking-wider font-bold shadow-xl shadow-blue-500/10" isLoading={isSubmitting}>
            Start SafeCheck Journey
          </Button>
        </form>
      )}
    </div>
  );
}
