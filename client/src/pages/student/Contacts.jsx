import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { Button } from '../../components/ui/Button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/Card';
import { Dialog } from '../../components/ui/Dialog';
import { Users, UserPlus, ArrowLeft, Mail, Award, Trash2, Edit2, ShieldAlert } from 'lucide-react';

export default function Contacts() {
  const [contacts, setContacts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Modal states
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  
  // Form fields
  const [currentContactId, setCurrentContactId] = useState(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [relationship, setRelationship] = useState('Parent');
  
  const [actionLoading, setActionLoading] = useState(false);

  const fetchContacts = async () => {
    try {
      const response = await api.contacts.list();
      if (response.success) {
        setContacts(response.data);
      }
    } catch (err) {
      setError(err.message || 'Failed to retrieve trusted contacts.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchContacts();
  }, []);

  const openAddModal = () => {
    setName('');
    setEmail('');
    setRelationship('Parent');
    setError('');
    setIsAddOpen(true);
  };

  const openEditModal = (contact) => {
    setCurrentContactId(contact._id);
    setName(contact.name);
    setEmail(contact.email);
    setRelationship(contact.relationship);
    setError('');
    setIsEditOpen(true);
  };

  const handleAddContact = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    setError('');

    try {
      const response = await api.contacts.create({ name, email, relationship });
      if (response.success) {
        setIsAddOpen(false);
        fetchContacts();
      }
    } catch (err) {
      setError(err.message || 'Failed to add contact.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleEditContact = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    setError('');

    try {
      const response = await api.contacts.update(currentContactId, { name, email, relationship });
      if (response.success) {
        setIsEditOpen(false);
        fetchContacts();
      }
    } catch (err) {
      setError(err.message || 'Failed to update contact.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteContact = async (id) => {
    if (!window.confirm('Are you sure you want to remove this trusted contact?')) return;
    try {
      const response = await api.contacts.delete(id);
      if (response.success) {
        fetchContacts();
      }
    } catch (err) {
      alert(err.message || 'Failed to delete contact.');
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
      <div className="flex items-center justify-between pb-6 border-b border-white/5">
        <Link to="/student/dashboard" className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-slate-350 transition-colors uppercase tracking-wider">
          <ArrowLeft size={13} />
          Back to Hub
        </Link>
        <Button variant="primary" size="sm" onClick={openAddModal} className="py-2 px-4 text-xs font-bold uppercase tracking-wider">
          <UserPlus size={14} />
          Add Contact
        </Button>
      </div>

      <div>
        <h1 className="text-2xl sm:text-3.5xl font-extrabold text-white tracking-tight">Trusted Contacts</h1>
        <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider mt-1.5 font-sans">Manage parent or guardian profiles that receive simulated SOS notifications.</p>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs py-3.5 px-4 rounded-xl font-semibold">
          {error}
        </div>
      )}

      {/* Contacts Cards Grid */}
      {contacts.length === 0 ? (
        <Card className="text-center py-16 border border-white/5 bg-gradient-to-b from-white/5 via-white/[0.01] to-transparent">
          <CardContent className="space-y-5">
            <div className="mx-auto bg-white/[0.02] border border-white/5 p-4.5 w-fit rounded-2xl text-slate-400 shadow-sm">
              <Users size={32} className="text-slate-500" />
            </div>
            <CardTitle className="text-lg">No Trusted Contacts</CardTitle>
            <CardDescription className="max-w-md mx-auto text-xs text-slate-450 leading-relaxed font-semibold">
              Add contact details of someone you trust (e.g. parent, friend, campus marshal) to notify in emergencies.
            </CardDescription>
            <div className="pt-3">
              <Button variant="primary" size="sm" onClick={openAddModal} className="px-5">
                <UserPlus size={14} />
                Add Your First Contact
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {contacts.map((contact) => (
            <Card key={contact._id} hoverEffect={true} className="flex flex-col justify-between p-6">
              <CardContent className="space-y-4">
                <div className="flex items-start justify-between">
                  <div className="space-y-1.5">
                    <h3 className="text-base font-bold text-slate-200">{contact.name}</h3>
                    <span className="inline-block bg-white/5 text-slate-400 border border-white/5 text-[9px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-lg">
                      {contact.relationship}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => openEditModal(contact)}
                      className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-all duration-200 border border-transparent hover:border-white/5 shadow-sm"
                      title="Edit Contact"
                    >
                      <Edit2 size={13} />
                    </button>
                    <button
                      onClick={() => handleDeleteContact(contact._id)}
                      className="p-2 rounded-xl text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-all duration-200 border border-transparent hover:border-red-500/10 shadow-sm"
                      title="Delete Contact"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 text-xs text-slate-350 bg-white/[0.01] p-3 rounded-xl border border-white/5">
                  <Mail size={14} className="text-slate-500 shrink-0" />
                  <span className="truncate font-medium font-mono text-[11px]">{contact.email}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Modal Dialog: Add Contact */}
      <Dialog
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        title="Add Trusted Contact"
      >
        <form onSubmit={handleAddContact} className="space-y-5 text-xs">
          <div className="space-y-1.5">
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest pl-1">
              Contact Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Jane Doe"
              className="block w-full px-4 py-3 bg-white/[0.02] border border-border/60 rounded-xl text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-blue-500/80 focus:ring-1 focus:ring-blue-500/30 transition-all font-medium"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest pl-1">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="jane.doe@example.com"
              className="block w-full px-4 py-3 bg-white/[0.02] border border-border/60 rounded-xl text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-blue-500/80 focus:ring-1 focus:ring-blue-500/30 transition-all font-medium"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest pl-1">
              Relationship
            </label>
            <select
              value={relationship}
              onChange={(e) => setRelationship(e.target.value)}
              className="block w-full px-3 py-3 bg-white/[0.02] border border-border/60 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-blue-500/80 focus:ring-1 focus:ring-blue-500/30 transition-all font-semibold"
            >
              <option value="Parent" className="bg-slate-950 text-slate-200">Parent</option>
              <option value="Guardian" className="bg-slate-950 text-slate-200">Guardian</option>
              <option value="Sibling" className="bg-slate-950 text-slate-200">Sibling</option>
              <option value="Friend" className="bg-slate-950 text-slate-200">Friend</option>
              <option value="Campus Marshal" className="bg-slate-950 text-slate-200">Campus Marshal</option>
            </select>
          </div>

          <div className="flex gap-3 justify-end pt-3 border-t border-white/5">
            <Button variant="outline" size="sm" onClick={() => setIsAddOpen(false)} className="py-2.5">
              Cancel
            </Button>
            <Button variant="primary" size="sm" type="submit" isLoading={actionLoading} className="py-2.5">
              Add Contact
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Modal Dialog: Edit Contact */}
      <Dialog
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        title="Edit Trusted Contact"
      >
        <form onSubmit={handleEditContact} className="space-y-5 text-xs">
          <div className="space-y-1.5">
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest pl-1">
              Contact Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Jane Doe"
              className="block w-full px-4 py-3 bg-white/[0.02] border border-border/60 rounded-xl text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-blue-500/80 focus:ring-1 focus:ring-blue-500/30 transition-all font-medium"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest pl-1">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="jane.doe@example.com"
              className="block w-full px-4 py-3 bg-white/[0.02] border border-border/60 rounded-xl text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-blue-500/80 focus:ring-1 focus:ring-blue-500/30 transition-all font-medium"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest pl-1">
              Relationship
            </label>
            <select
              value={relationship}
              onChange={(e) => setRelationship(e.target.value)}
              className="block w-full px-3 py-3 bg-white/[0.02] border border-border/60 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-blue-500/80 focus:ring-1 focus:ring-blue-500/30 transition-all font-semibold"
            >
              <option value="Parent" className="bg-slate-950 text-slate-200">Parent</option>
              <option value="Guardian" className="bg-slate-950 text-slate-200">Guardian</option>
              <option value="Sibling" className="bg-slate-950 text-slate-200">Sibling</option>
              <option value="Friend" className="bg-slate-950 text-slate-200">Friend</option>
              <option value="Campus Marshal" className="bg-slate-950 text-slate-200">Campus Marshal</option>
            </select>
          </div>

          <div className="flex gap-3 justify-end pt-3 border-t border-white/5">
            <Button variant="outline" size="sm" onClick={() => setIsEditOpen(false)} className="py-2.5">
              Cancel
            </Button>
            <Button variant="primary" size="sm" type="submit" isLoading={actionLoading} className="py-2.5">
              Save Changes
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
