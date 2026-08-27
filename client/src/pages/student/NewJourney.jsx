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
    <div className="max-w-2xl mx-auto px-4 py-8">
      {/* Return to Dashboard */}
      <Link to="/student/dashboard" className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200 transition-colors mb-6">
        <ArrowLeft size={14} />
        Back to Dashboard
      </Link>

      <h1 className="text-2xl sm:text-3xl font-bold text-slate-100 mb-2">Configure Journey</h1>
      <p className="text-sm text-slate-455 mb-8">Establish your route details and select emergency monitoring contacts.</p>

      {contacts.length === 0 ? (
        <Card className="text-center py-10 border-yellow-500/20 bg-yellow-500/5">
          <CardContent className="space-y-4">
            <div className="mx-auto bg-slate-900/60 p-3 w-fit rounded-full text-yellow-500 border border-yellow-500/10">
              <ShieldAlert size={28} />
            </div>
            <CardTitle className="text-yellow-500">Trusted Contact Required</CardTitle>
            <CardDescription className="max-w-md mx-auto">
              You must register at least one trusted contact (e.g. parent, guardian) to receive notifications before launching a SafeCheck journey.
            </CardDescription>
            <div className="pt-2">
              <Button variant="primary" size="md" onClick={() => navigate('/student/contacts')}>
                <Users size={16} />
                Manage Contacts
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="bg-red-500/10 border border-red-500/25 text-red-400 text-sm p-4 rounded-lg">
              {error}
            </div>
          )}

          {/* Locations */}
          <Card className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Starting Location
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <MapPin size={16} />
                </div>
                <input
                  type="text"
                  required
                  value={startLocation}
                  onChange={(e) => setStartLocation(e.target.value)}
                  placeholder="e.g. Campus Library"
                  className="block w-full pl-10 pr-3 py-2 bg-slate-950/60 border border-slate-800 rounded-lg text-sm text-slate-100 placeholder-slate-550 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Destination
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <MapPin size={16} />
                </div>
                <input
                  type="text"
                  required
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder="e.g. Student Residence Hall"
                  className="block w-full pl-10 pr-3 py-2 bg-slate-950/60 border border-slate-800 rounded-lg text-sm text-slate-100 placeholder-slate-550 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                />
              </div>
            </div>
          </Card>

          {/* Time & Duration options */}
          <Card className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Expected Travel Duration (Includes Demo Test Modes)
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <Clock size={16} />
                </div>
                <select
                  value={expectedDuration}
                  onChange={(e) => setExpectedDuration(Number(e.target.value))}
                  className="block w-full pl-10 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                >
                  <option value={1}>1 Minute (Demo Mode)</option>
                  <option value={2}>2 Minutes (Demo Mode)</option>
                  <option value={5}>5 Minutes (Demo Mode)</option>
                  <option value={10}>10 Minutes (Demo Mode)</option>
                  <option value={30}>30 Minutes</option>
                  <option value={60}>1 Hour</option>
                  <option value={120}>2 Hours</option>
                </select>
              </div>
              <p className="text-xxs text-slate-450 mt-2">
                💡 Tip: Use a short 1 or 2 minute setting to easily test safety alarms and the 5-minute grace checks!
              </p>
            </div>
          </Card>

          {/* Trusted Contact Checklist */}
          <div className="space-y-3">
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Select Trusted Contacts to Notify
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {contacts.map((contact) => {
                const isSelected = selectedContacts.includes(contact._id);
                return (
                  <div
                    key={contact._id}
                    onClick={() => handleContactToggle(contact._id)}
                    className={`border rounded-xl p-4 cursor-pointer flex items-center justify-between transition-all select-none ${
                      isSelected
                        ? 'border-blue-500 bg-blue-550/5 text-slate-105'
                        : 'border-slate-800 bg-slate-900/30 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <div>
                      <div className="font-semibold text-sm text-slate-205">{contact.name}</div>
                      <div className="text-xxs text-slate-450 mt-0.5">{contact.email}</div>
                    </div>
                    <div className={`w-5 h-5 rounded-full border flex items-center justify-center transition-all ${
                      isSelected ? 'border-blue-500 bg-blue-600 text-white' : 'border-slate-700 bg-slate-950/20'
                    }`}>
                      {isSelected && <Check size={12} />}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <Button type="submit" className="w-full font-semibold" isLoading={isSubmitting}>
            Start SafeCheck Journey
          </Button>
        </form>
      )}
    </div>
  );
}
