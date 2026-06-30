import React, { useState } from 'react';
import { Contact, Project, Transaction, ContactType } from '../types';
import { Plus, User, Mail, Phone, FileText, ChevronRight, Briefcase, Calendar, Check, AlertCircle, ArrowUpRight, ArrowDownLeft, X, Edit3 } from 'lucide-react';

interface CrmTabProps {
  contacts: Contact[];
  projects: Project[];
  transactions: Transaction[];
  onAddContact: () => void;
  onEditContact: (contact: Contact) => void;
  onAddProjectWithContact: (contact: Contact) => void;
}

export default function CrmTab({
  contacts,
  projects,
  transactions,
  onAddContact,
  onEditContact,
  onAddProjectWithContact
}: CrmTabProps) {
  // Segmented directory: 'End-Client', 'Studio Boss', 'Hired Crew/Freelancer'
  const [activeCategory, setActiveCategory] = useState<ContactType>('End-Client');
  const [selectedContactId, setSelectedContactId] = useState<string | null>('c1'); // pre-select Anya & Dev

  const filteredContacts = contacts.filter(c => c.type === activeCategory);
  const selectedContact = contacts.find(c => c.id === selectedContactId);

  // Calculate projects and transactions associated with selected contact
  const getContactHistory = (contact: Contact) => {
    let associatedProjects: Project[] = [];
    let associatedTransactions: Transaction[] = [];

    if (contact.type === 'End-Client') {
      associatedProjects = projects.filter(p => p.clientId === contact.id);
    } else if (contact.type === 'Studio Boss') {
      associatedProjects = projects.filter(p => p.studioBossId === contact.id);
    } else if (contact.type === 'Hired Crew/Freelancer') {
      associatedProjects = projects.filter(p => p.crewIds && p.crewIds.includes(contact.id));
    }

    const projIds = associatedProjects.map(p => p.id);
    
    if (contact.type === 'Hired Crew/Freelancer') {
      // Payouts specifically designated for this hired crew
      associatedTransactions = transactions.filter(t => t.type === 'Crew Expense Payout' && t.recipientName?.includes(contact.name));
    } else {
      // Invoices associated with these projects
      associatedTransactions = transactions.filter(t => projIds.includes(t.projectId));
    }

    return {
      associatedProjects,
      associatedTransactions
    };
  };

  const contactHistory = selectedContact ? getContactHistory(selectedContact) : { associatedProjects: [], associatedTransactions: [] };

  return (
    <div id="crm-tab-container" className="space-y-6 animate-fade-in pb-12">
      
      {/* HEADER SECTION WITH ADD CONTACT */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-neutral-400 uppercase tracking-wider px-1">CRM Directory</h3>
        <button
          id="btn-crm-add-contact"
          onClick={onAddContact}
          className="py-2 px-3.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-xl shadow-lg shadow-blue-500/10 flex items-center gap-1.5 transition"
        >
          <Plus size={13} />
          <span>Add Contact</span>
        </button>
      </div>

      {/* THREE DIRECTORY TABS */}
      <div id="crm-directory-tabs" className="grid grid-cols-3 gap-1.5 p-1 bg-neutral-900/90 rounded-xl border border-neutral-800">
        <button
          id="tab-clients"
          onClick={() => {
            setActiveCategory('End-Client');
            // Select first contact of new category
            const match = contacts.find(c => c.type === 'End-Client');
            setSelectedContactId(match ? match.id : null);
          }}
          className={`py-2 px-1 text-[11px] font-bold uppercase rounded-lg text-center transition ${
            activeCategory === 'End-Client'
              ? 'bg-blue-600/15 text-blue-400 border border-blue-900/40'
              : 'text-neutral-400 hover:text-neutral-200'
          }`}
        >
          Clients
        </button>
        <button
          id="tab-studios"
          onClick={() => {
            setActiveCategory('Studio Boss');
            const match = contacts.find(c => c.type === 'Studio Boss');
            setSelectedContactId(match ? match.id : null);
          }}
          className={`py-2 px-1 text-[11px] font-bold uppercase rounded-lg text-center transition ${
            activeCategory === 'Studio Boss'
              ? 'bg-amber-500/10 text-amber-400 border border-amber-600/30'
              : 'text-neutral-400 hover:text-neutral-200'
          }`}
        >
          Studios
        </button>
        <button
          id="tab-crew"
          onClick={() => {
            setActiveCategory('Hired Crew/Freelancer');
            const match = contacts.find(c => c.type === 'Hired Crew/Freelancer');
            setSelectedContactId(match ? match.id : null);
          }}
          className={`py-2 px-1 text-[11px] font-bold uppercase rounded-lg text-center transition ${
            activeCategory === 'Hired Crew/Freelancer'
              ? 'bg-purple-500/10 text-purple-400 border border-purple-600/30'
              : 'text-neutral-400 hover:text-neutral-200'
          }`}
        >
          Crew/Peers
        </button>
      </div>

      {/* SIDE-BY-SIDE / STACKED DIRECTORY VIEW */}
      <div id="crm-layout" className="grid grid-cols-1 md:grid-cols-5 gap-4">
        
        {/* CONTACTS LIST (2/5 columns on large screen, full width on mobile) */}
        <div className="md:col-span-2 space-y-2 max-h-[350px] md:max-h-[500px] overflow-y-auto scrollbar-none">
          {filteredContacts.length === 0 ? (
            <div className="p-8 text-center border border-dashed border-neutral-800 rounded-2xl bg-neutral-900/10">
              <User className="mx-auto text-neutral-600 mb-2" size={24} />
              <p className="text-xs text-neutral-400 italic">No contacts added yet</p>
            </div>
          ) : (
            filteredContacts.map(c => {
              const isSelected = selectedContactId === c.id;
              return (
                <div
                  id={`contact-item-${c.id}`}
                  key={c.id}
                  onClick={() => setSelectedContactId(c.id)}
                  className={`p-3.5 rounded-xl border cursor-pointer transition flex items-center justify-between ${
                    isSelected
                      ? 'bg-neutral-850 border-neutral-700/80 text-white font-semibold shadow-md shadow-black/10'
                      : 'bg-neutral-900 border-neutral-800/80 text-neutral-300 hover:bg-neutral-850/60'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div className={`p-1.5 rounded-lg text-xs ${
                      activeCategory === 'End-Client' ? 'bg-blue-950 text-blue-400' :
                      activeCategory === 'Studio Boss' ? 'bg-amber-950 text-amber-400' :
                      'bg-purple-950 text-purple-400'
                    }`}>
                      <User size={14} />
                    </div>
                    <div>
                      <span className="text-xs block font-bold leading-none mb-0.5">{c.name}</span>
                      <span className="text-[10px] text-neutral-500 block leading-tight truncate max-w-[120px]">{c.email || 'No email'}</span>
                    </div>
                  </div>
                  <ChevronRight size={14} className={isSelected ? 'text-white' : 'text-neutral-600'} />
                </div>
              );
            })
          )}
        </div>

        {/* DETAILS DRILLDOWN (3/5 columns) */}
        <div className="md:col-span-3">
          {selectedContact ? (
            <div id="contact-details-panel" className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 shadow-xl space-y-5">
              
              {/* Contact Main Info Card */}
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="text-lg font-extrabold text-white leading-none">{selectedContact.name}</h4>
                  <span className={`inline-block text-[9px] font-bold px-2 py-0.5 rounded-md mt-2 ${
                    selectedContact.type === 'End-Client' ? 'bg-blue-950/60 text-blue-300 border border-blue-900/50' :
                    selectedContact.type === 'Studio Boss' ? 'bg-amber-950/60 text-amber-300 border border-amber-900/50' :
                    'bg-purple-950/60 text-purple-300 border border-purple-900/50'
                  }`}>
                    {selectedContact.type === 'Hired Crew/Freelancer' ? 'HIRED CREW / FREELANCER' : selectedContact.type.toUpperCase()}
                  </span>
                </div>
                
                <div className="flex gap-1.5">
                  <button
                    id="btn-edit-contact"
                    onClick={() => onEditContact(selectedContact)}
                    className="p-2 rounded-xl bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 text-neutral-400 hover:text-white transition"
                    title="Edit Contact"
                  >
                    <Edit3 size={14} />
                  </button>
                  <button
                    id="btn-contact-quick-book"
                    onClick={() => onAddProjectWithContact(selectedContact)}
                    className="py-1.5 px-2.5 bg-blue-600/15 border border-blue-900 text-blue-400 hover:bg-blue-600 hover:text-white transition text-[10px] font-bold uppercase rounded-lg flex items-center gap-1"
                  >
                    <Plus size={10} />
                    <span>Book Shoot</span>
                  </button>
                </div>
              </div>

              {/* Quick Contact Details */}
              <div className="grid grid-cols-2 gap-3 bg-neutral-950 p-3 rounded-xl border border-neutral-850 text-xs">
                <div>
                  <span className="text-[10px] text-neutral-500 font-bold uppercase">Phone</span>
                  <p className="text-white font-medium mt-0.5">{selectedContact.phone || 'N/A'}</p>
                </div>
                <div>
                  <span className="text-[10px] text-neutral-500 font-bold uppercase">Email</span>
                  <p className="text-white font-medium mt-0.5 truncate">{selectedContact.email || 'N/A'}</p>
                </div>
              </div>

              {selectedContact.notes && (
                <div className="bg-neutral-950 p-3.5 rounded-xl border border-neutral-850">
                  <span className="text-[10px] text-neutral-500 font-bold uppercase tracking-wider block mb-1">Notes / Preferences</span>
                  <p className="text-xs text-neutral-300 leading-relaxed italic">"{selectedContact.notes}"</p>
                </div>
              )}

              {/* INTEGRATED HISTORIES */}
              <div className="border-t border-neutral-800 pt-4 space-y-4">
                
                {/* A. PROJECT HISTORY */}
                <div>
                  <h5 className="text-[10px] font-extrabold text-neutral-400 uppercase tracking-wider mb-2">
                    Project / Shoot History ({contactHistory.associatedProjects.length})
                  </h5>
                  
                  {contactHistory.associatedProjects.length === 0 ? (
                    <p className="text-xs text-neutral-500 italic px-1">No project records found linked to this contact.</p>
                  ) : (
                    <div className="space-y-2">
                      {contactHistory.associatedProjects.map(proj => (
                        <div key={proj.id} className="flex items-center justify-between p-2.5 bg-neutral-950 rounded-xl border border-neutral-850">
                          <div>
                            <span className="text-xs font-bold text-white block">{proj.title}</span>
                            <span className="text-[10px] text-neutral-500">{proj.date} • {proj.slot}</span>
                          </div>
                          <span className={`text-[9px] px-1.5 py-0.5 rounded-md border ${
                            proj.status === 'Completed' ? 'bg-emerald-950/20 text-emerald-400 border-emerald-900/20' :
                            proj.status === 'Confirmed' ? 'bg-blue-950/20 text-blue-400 border-blue-900/20' :
                            'bg-neutral-900 text-neutral-400 border-neutral-800'
                          }`}>
                            {proj.status.toUpperCase()}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* B. PAYMENT & INVOICE HISTORY */}
                <div>
                  <h5 className="text-[10px] font-extrabold text-neutral-400 uppercase tracking-wider mb-2">
                    Payment / Transaction History ({contactHistory.associatedTransactions.length})
                  </h5>
                  
                  {contactHistory.associatedTransactions.length === 0 ? (
                    <p className="text-xs text-neutral-500 italic px-1">No transaction records found.</p>
                  ) : (
                    <div className="space-y-2">
                      {contactHistory.associatedTransactions.map(tx => {
                        const isIncome = tx.type === 'Income Invoice';
                        return (
                          <div key={tx.id} className="flex items-center justify-between p-2.5 bg-neutral-950 rounded-xl border border-neutral-850">
                            <div className="flex items-center gap-2">
                              {isIncome ? (
                                <ArrowUpRight size={13} className="text-emerald-400" />
                              ) : (
                                <ArrowDownLeft size={13} className="text-red-400" />
                              )}
                              <div>
                                <span className="text-xs font-bold text-white block">
                                  ₹{tx.amount.toLocaleString('en-IN')}
                                </span>
                                <span className="text-[10px] text-neutral-500">
                                  {tx.type} • Due {tx.dueDate}
                                </span>
                              </div>
                            </div>
                            
                            <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md ${
                              tx.paymentStatus === 'Fully Paid' ? 'bg-emerald-950/40 text-emerald-400' :
                              tx.paymentStatus === 'Deposit Paid' ? 'bg-blue-950/40 text-blue-400' :
                              'bg-red-950/40 text-red-400'
                            }`}>
                              {tx.paymentStatus.toUpperCase()}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

              </div>

            </div>
          ) : (
            <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-10 text-center text-neutral-500 italic">
              Select a contact from the list to view their complete history profile.
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
