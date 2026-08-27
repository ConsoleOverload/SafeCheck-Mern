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
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      {/* Return to Dashboard */}
      <div className="flex items-center justify-between">
        <Link to="/student/dashboard" className="inline-flex items-center gap-1.5 text-xs text-slate-455 hover:text-slate-205 transition-colors">
          <ArrowLeft size={14} />
          Back to Dashboard
        </Link>
        <Button variant="primary" size="sm" onClick={openAddModal}>
          <UserPlus size={16} />
          Add Contact
        </Button>
      </div>

      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-100">Trusted Contacts</h1>
        <p className="text-sm text-slate-450 mt-1">Manage parent or guardian emails that receive simulated SOS notifications.</p>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/25 text-red-400 text-sm p-4 rounded-lg">
          {error}
        </div>
      )}

      {/* Contacts Cards Grid */}
      {contacts.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent className="space-y-4">
            <div className="mx-auto bg-slate-900 border border-slate-800 p-4 w-fit rounded-full text-slate-400">
              <Users size={32} />
            </div>
            <CardTitle>No Trusted Contacts</CardTitle>
            <CardDescription className="max-w-md mx-auto">
              Add contact details of someone you trust (e.g. parent, friend, campus marshal) to notify in emergencies.
            </CardDescription>
            <div className="pt-2">
              <Button variant="primary" size="md" onClick={openAddModal}>
                <UserPlus size={16} />
                Add Your First Contact
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {contacts.map((contact) => (
            <Card key={contact._id} hoverEffect={true} className="flex flex-col justify-between">
              <CardContent className="space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-base font-bold text-slate-100">{contact.name}</h3>
                    <span className="inline-block bg-slate-850 text-slate-400 border border-slate-800 text-xxs px-2 py-0.5 rounded font-medium mt-1">
                      {contact.relationship}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => openEditModal(contact)}
                      className="p-1.5 rounded-lg text-slate-450 hover:text-slate-205 hover:bg-slate-850 transition-colors"
                      title="Edit Contact"
                    >
                      <Edit2 size={14} />
                    </button>
                    <button
                      onClick={() => handleDeleteContact(contact._id)}
                      className="p-1.5 rounded-lg text-slate-455 hover:text-red-400 hover:bg-slate-850 transition-colors"
                      title="Delete Contact"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-350 bg-slate-950/40 p-2.5 rounded-lg border border-slate-850">
                  <Mail size={14} className="text-slate-450 shrink-0" />
                  <span className="truncate">{contact.email}</span>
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
        <form onSubmit={handleAddContact} className="space-y-4 text-xs sm:text-sm">
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Contact Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Jane Doe"
              className="block w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="jane.doe@example.com"
              className="block w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Relationship
            </label>
            <select
              value={relationship}
              onChange={(e) => setRelationship(e.target.value)}
              className="block w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
            >
              <option value="Parent">Parent</option>
              <option value="Guardian">Guardian</option>
              <option value="Sibling">Sibling</option>
              <option value="Friend">Friend</option>
              <option value="Campus Marshal">Campus Marshal</option>
            </select>
          </div>

          <div className="flex gap-3 justify-end pt-2">
            <Button variant="outline" size="sm" onClick={() => setIsAddOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" type="submit" isLoading={actionLoading}>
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
        <form onSubmit={handleEditContact} className="space-y-4 text-xs sm:text-sm">
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Contact Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Jane Doe"
              className="block w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="jane.doe@example.com"
              className="block w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Relationship
            </label>
            <select
              value={relationship}
              onChange={(e) => setRelationship(e.target.value)}
              className="block w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
            >
              <option value="Parent">Parent</option>
              <option value="Guardian">Guardian</option>
              <option value="Sibling">Sibling</option>
              <option value="Friend">Friend</option>
              <option value="Campus Marshal">Campus Marshal</option>
            </select>
          </div>

          <div className="flex gap-3 justify-end pt-2">
            <Button variant="outline" size="sm" onClick={() => setIsEditOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" type="submit" isLoading={actionLoading}>
              Save Changes
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
