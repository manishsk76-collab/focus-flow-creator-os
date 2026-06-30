import React, { useState, useEffect } from 'react';
import { Contact, ContactType } from '../types';
import { X, User, Phone, Mail, FileText } from 'lucide-react';

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  contact?: Contact | null;
  onSave: (contact: Contact) => void;
  onDelete?: (id: string) => void;
}

export default function ContactModal({
  isOpen,
  onClose,
  contact,
  onSave,
  onDelete
}: ContactModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [type, setType] = useState<ContactType>('End-Client');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (contact) {
      setName(contact.name);
      setEmail(contact.email);
      setPhone(contact.phone);
      setType(contact.type);
      setNotes(contact.notes);
    } else {
      setName('');
      setEmail('');
      setPhone('');
      setType('End-Client');
      setNotes('');
    }
  }, [contact, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) {
      alert('Contact Name is required.');
      return;
    }

    onSave({
      id: contact?.id || `cont_${Date.now()}`,
      name,
      email,
      phone,
      type,
      notes
    });
  };

  return (
    <div id="contact-modal-overlay" className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4 backdrop-blur-sm overflow-y-auto">
      <div id="contact-modal" className="w-full max-w-md bg-[#18181b] border border-neutral-800 rounded-2xl p-6 text-neutral-100 shadow-2xl relative my-8">
        <button 
          id="btn-close-contact-modal"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full bg-neutral-900 border border-neutral-800 hover:bg-neutral-800 text-neutral-400 transition"
        >
          <X size={18} />
        </button>

        <h2 id="contact-modal-title" className="text-xl font-bold tracking-tight text-white mb-6">
          {contact ? 'Edit Contact' : 'Add New Contact'}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-1">
              Contact Name
            </label>
            <div className="relative">
              <input
                id="contact-input-name"
                type="text"
                required
                placeholder="e.g. Meera Shah, Sparks Studio"
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full bg-neutral-900 border border-neutral-800 rounded-xl pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500 transition"
              />
              <User size={15} className="absolute left-3.5 top-3.5 text-neutral-500" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-1">
              Email Address
            </label>
            <div className="relative">
              <input
                id="contact-input-email"
                type="email"
                placeholder="e.g. name@domain.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full bg-neutral-900 border border-neutral-800 rounded-xl pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500 transition"
              />
              <Mail size={15} className="absolute left-3.5 top-3.5 text-neutral-500" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-1">
              Phone Number
            </label>
            <div className="relative">
              <input
                id="contact-input-phone"
                type="text"
                placeholder="e.g. +91 98765 43210"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                className="w-full bg-neutral-900 border border-neutral-800 rounded-xl pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500 transition"
              />
              <Phone size={15} className="absolute left-3.5 top-3.5 text-neutral-500" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-1">
              Contact Type
            </label>
            <select
              id="contact-select-type"
              value={type}
              onChange={e => setType(e.target.value as ContactType)}
              className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500 transition"
            >
              <option value="End-Client">End-Client (Direct client / Couple)</option>
              <option value="Studio Boss">Studio Boss (Agency you freelance for)</option>
              <option value="Hired Crew/Freelancer">Hired Crew / Freelancer (Peers you hire)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-1">
              Professional Notes / Speciality / Day Rate Info
            </label>
            <div className="relative">
              <textarea
                id="contact-input-notes"
                placeholder="e.g. Excellent candid drone shooter, owns DJI Inspire, charging ₹15k/day."
                value={notes}
                onChange={e => setNotes(e.target.value)}
                rows={3}
                className="w-full bg-neutral-900 border border-neutral-800 rounded-xl pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500 transition resize-none"
              />
              <FileText size={15} className="absolute left-3.5 top-3.5 text-neutral-500" />
            </div>
          </div>

          {/* ACTIONS */}
          <div className="pt-4 flex gap-3">
            {contact && onDelete && (
              <button
                id="btn-delete-contact"
                type="button"
                onClick={() => {
                  if (confirm('Are you sure you want to delete this contact?')) {
                    onDelete(contact.id);
                  }
                }}
                className="py-3 px-4 rounded-xl bg-red-950/40 border border-red-900 text-red-400 hover:bg-red-900 hover:text-white transition text-sm font-medium"
              >
                Delete
              </button>
            )}
            
            <button
              id="btn-save-contact"
              type="submit"
              className="flex-1 py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-medium text-sm shadow-lg shadow-blue-500/20 transition flex items-center justify-center"
            >
              <span>{contact ? 'Save Changes' : 'Add Contact'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
