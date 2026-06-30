import React, { useState, useEffect } from 'react';
import { Project, Contact, ProjectRole, ShootStatus, SessionSlot } from '../types';
import { X, Calendar, MapPin, DollarSign, Users, Briefcase, Plus, FileText, RefreshCw, ArrowUpRight } from 'lucide-react';

interface ProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  project?: Project | null;
  contacts: Contact[];
  onSave: (project: Project, createTransaction: boolean) => void;
  onDelete?: (id: string) => void;
  onGenerateDoc?: (project: Project) => void;
  isGeneratingDoc?: boolean;
  generatedDocUrl?: string | null;
}

export default function ProjectModal({
  isOpen,
  onClose,
  project,
  contacts,
  onSave,
  onDelete,
  onGenerateDoc,
  isGeneratingDoc = false,
  generatedDocUrl = null
}: ProjectModalProps) {
  const [role, setRole] = useState<ProjectRole>('I am Lead');
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [slot, setSlot] = useState<SessionSlot>('Full Day');
  const [location, setLocation] = useState('');
  const [status, setStatus] = useState<ShootStatus>('Inquiry');
  
  // Lead fields
  const [clientId, setClientId] = useState('');
  const [selectedCrew, setSelectedCrew] = useState<string[]>([]);
  const [totalBudget, setTotalBudget] = useState<string>('');

  // Associate fields
  const [studioBossId, setStudioBossId] = useState('');
  const [dayRate, setDayRate] = useState<string>('');
  
  // Custom helper state
  const [autoGenTx, setAutoGenTx] = useState(true);

  useEffect(() => {
    if (project) {
      setRole(project.role);
      setTitle(project.title);
      setDate(project.date);
      setSlot(project.slot);
      setLocation(project.location);
      setStatus(project.status);
      
      if (project.role === 'I am Lead') {
        setClientId(project.clientId || '');
        setSelectedCrew(project.crewIds || []);
        setTotalBudget(project.totalBudget ? project.totalBudget.toString() : '');
        setStudioBossId('');
        setDayRate('');
      } else {
        setStudioBossId(project.studioBossId || '');
        setDayRate(project.dayRate ? project.dayRate.toString() : '');
        setClientId('');
        setSelectedCrew([]);
        setTotalBudget('');
      }
      setAutoGenTx(false); // don't auto-regenerate unless user wants to
    } else {
      // Default to today
      const today = new Date().toISOString().split('T')[0];
      setRole('I am Lead');
      setTitle('');
      setDate(today);
      setSlot('Full Day');
      setLocation('');
      setStatus('Inquiry');
      setClientId('');
      setSelectedCrew([]);
      setTotalBudget('');
      setStudioBossId('');
      setDayRate('');
      setAutoGenTx(true);
    }
  }, [project, isOpen]);

  if (!isOpen) return null;

  const clients = contacts.filter(c => c.type === 'End-Client');
  const bosses = contacts.filter(c => c.type === 'Studio Boss');
  const crews = contacts.filter(c => c.type === 'Hired Crew/Freelancer');

  const handleCrewToggle = (crewId: string) => {
    if (selectedCrew.includes(crewId)) {
      setSelectedCrew(selectedCrew.filter(id => id !== crewId));
    } else {
      setSelectedCrew([...selectedCrew, crewId]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !date || !location) {
      alert('Please fill out Title, Date, and Location.');
      return;
    }

    const updatedProject: Project = {
      id: project?.id || `proj_${Date.now()}`,
      title,
      date,
      slot,
      location,
      status,
      role,
      ...(role === 'I am Lead' ? {
        clientId: clientId || undefined,
        crewIds: selectedCrew,
        totalBudget: totalBudget ? parseFloat(totalBudget) : undefined
      } : {
        studioBossId: studioBossId || undefined,
        dayRate: dayRate ? parseFloat(dayRate) : undefined
      })
    };

    onSave(updatedProject, autoGenTx);
  };

  return (
    <div id="project-modal-overlay" className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4 backdrop-blur-sm overflow-y-auto">
      <div id="project-modal" className="w-full max-w-lg bg-[#18181b] border border-neutral-800 rounded-2xl p-6 text-neutral-100 shadow-2xl relative my-8 max-h-[90vh] overflow-y-auto scrollbar-thin scrollbar-thumb-zinc-700">
        <button 
          id="btn-close-project-modal"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full bg-neutral-900 border border-neutral-800 hover:bg-neutral-800 text-neutral-400 transition"
        >
          <X size={18} />
        </button>

        <h2 id="project-modal-title" className="text-xl font-bold tracking-tight text-white mb-6">
          {project ? 'Edit Project' : 'Create New Project'}
        </h2>

        {/* 1. ROLE SELECTION */}
        <div id="role-selector-container" className="mb-6 p-4 bg-neutral-900/60 rounded-xl border border-neutral-800/80">
          <label className="block text-xs font-medium text-neutral-400 uppercase tracking-wider mb-2.5">
            What is your role for this project?
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              id="role-lead-btn"
              type="button"
              onClick={() => setRole('I am Lead')}
              className={`py-3 px-4 rounded-xl font-medium text-sm flex flex-col items-center justify-center gap-1 transition ${
                role === 'I am Lead'
                  ? 'bg-blue-600 text-white border-2 border-blue-500 shadow-lg shadow-blue-500/20'
                  : 'bg-neutral-950 text-neutral-400 border border-neutral-800 hover:bg-neutral-800/50'
              }`}
            >
              <Briefcase size={18} className={role === 'I am Lead' ? 'text-blue-200' : 'text-neutral-500'} />
              <span>I am Lead</span>
              <span className="text-[10px] opacity-80 font-normal">Direct client booking</span>
            </button>
            <button
              id="role-associate-btn"
              type="button"
              onClick={() => setRole('I am Associate')}
              className={`py-3 px-4 rounded-xl font-medium text-sm flex flex-col items-center justify-center gap-1 transition ${
                role === 'I am Associate'
                  ? 'bg-amber-500 text-neutral-950 border-2 border-amber-400 shadow-lg shadow-amber-500/20'
                  : 'bg-neutral-950 text-neutral-400 border border-neutral-800 hover:bg-neutral-800/50'
              }`}
            >
              <Users size={18} className={role === 'I am Associate' ? 'text-amber-950' : 'text-neutral-500'} />
              <span>I am Associate</span>
              <span className="text-[10px] opacity-80 font-normal">Freelance for another studio</span>
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* General Fields */}
          <div>
            <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-1">
              Project / Event Title
            </label>
            <input
              id="project-input-title"
              type="text"
              required
              placeholder="e.g. Sneha & Rohan Wedding, Nike Campaign"
              value={title}
              onChange={e => setTitle(e.target.value)}
              className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500 transition"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-1">
                Date
              </label>
              <div className="relative">
                <input
                  id="project-input-date"
                  type="date"
                  required
                  value={date}
                  onChange={e => setDate(e.target.value)}
                  className="w-full bg-neutral-900 border border-neutral-800 rounded-xl pl-10 pr-3 py-3 text-sm text-white focus:outline-none focus:border-blue-500 transition"
                />
                <Calendar size={15} className="absolute left-3.5 top-3.5 text-neutral-500" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-1">
                Session Slot
              </label>
              <select
                id="project-select-slot"
                value={slot}
                onChange={e => setSlot(e.target.value as SessionSlot)}
                className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500 transition"
              >
                <option value="Full Day">Full Day</option>
                <option value="Day">Day</option>
                <option value="Evening">Evening</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-1">
              Shoot Location
            </label>
            <div className="relative">
              <input
                id="project-input-location"
                type="text"
                required
                placeholder="e.g. Grand Hyatt, Mumbai"
                value={location}
                onChange={e => setLocation(e.target.value)}
                className="w-full bg-neutral-900 border border-neutral-800 rounded-xl pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500 transition"
              />
              <MapPin size={15} className="absolute left-3.5 top-3.5 text-neutral-500" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-1">
                Shoot Status
              </label>
              <select
                id="project-select-status"
                value={status}
                onChange={e => setStatus(e.target.value as ShootStatus)}
                className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500 transition"
              >
                <option value="Inquiry">Inquiry</option>
                <option value="Confirmed">Confirmed</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>

            {/* Financial Input Depending on Role */}
            {role === 'I am Lead' ? (
              <div>
                <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-1">
                  Total Budget (INR)
                </label>
                <div className="relative">
                  <input
                    id="project-input-budget"
                    type="number"
                    placeholder="e.g. 150000"
                    value={totalBudget}
                    onChange={e => setTotalBudget(e.target.value)}
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500 transition"
                  />
                  <div className="absolute left-3.5 top-3 text-sm font-semibold text-neutral-500">₹</div>
                </div>
              </div>
            ) : (
              <div>
                <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-1">
                  Agreed Day Rate (INR)
                </label>
                <div className="relative">
                  <input
                    id="project-input-dayrate"
                    type="number"
                    placeholder="e.g. 20000"
                    value={dayRate}
                    onChange={e => setDayRate(e.target.value)}
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500 transition"
                  />
                  <div className="absolute left-3.5 top-3 text-sm font-semibold text-neutral-500">₹</div>
                </div>
              </div>
            )}
          </div>

          {/* DYNAMIC FORM RULES */}
          {role === 'I am Lead' ? (
            <div id="lead-fields-container" className="space-y-4 pt-2 border-t border-neutral-800">
              {/* Client Selection */}
              <div>
                <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-1">
                  End-Client Contact
                </label>
                <select
                  id="project-select-client"
                  value={clientId}
                  onChange={e => setClientId(e.target.value)}
                  className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500 transition"
                >
                  <option value="">-- Select Client --</option>
                  {clients.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
                <p className="text-[11px] text-neutral-500 mt-1">
                  Add contacts in the CRM tab to link them here.
                </p>
              </div>

              {/* Hired Crew (Multiple list) */}
              <div>
                <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-1">
                  Hired Crew (Freelancers)
                </label>
                {crews.length === 0 ? (
                  <p className="text-sm text-neutral-500 italic p-3 bg-neutral-900/40 rounded-xl border border-neutral-800/50">
                    No crew contacts found. Add them in the CRM tab.
                  </p>
                ) : (
                  <div className="space-y-2 max-h-32 overflow-y-auto p-3 bg-neutral-900/40 rounded-xl border border-neutral-800/50">
                    {crews.map(crew => {
                      const isSelected = selectedCrew.includes(crew.id);
                      return (
                        <label
                          key={crew.id}
                          className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer transition ${
                            isSelected ? 'bg-blue-950/40 text-blue-300' : 'hover:bg-neutral-800/40 text-neutral-300'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => handleCrewToggle(crew.id)}
                            className="rounded border-neutral-700 bg-neutral-900 text-blue-600 focus:ring-blue-500"
                          />
                          <div className="text-xs">
                            <span className="font-medium block">{crew.name}</span>
                            <span className="text-[10px] text-neutral-500">{crew.notes || 'Hired crew'}</span>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div id="associate-fields-container" className="space-y-4 pt-2 border-t border-neutral-800">
              {/* Studio Boss Selection */}
              <div>
                <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-1">
                  Studio Boss (Agency)
                </label>
                <select
                  id="project-select-boss"
                  value={studioBossId}
                  onChange={e => setStudioBossId(e.target.value)}
                  className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500 transition"
                >
                  <option value="">-- Select Studio Boss --</option>
                  {bosses.map(b => (
                    <option key={b.id} value={b.id}>{b.name}</option>
                  ))}
                </select>
                <p className="text-[11px] text-neutral-500 mt-1">
                  The studio manager or lead shooter who hired you.
                </p>
              </div>
            </div>
          )}

          {/* AUTO-GENERATE TRANSACTIONS OPTION */}
          {!project && (
            <div className="p-3.5 bg-neutral-950 border border-neutral-800 rounded-xl flex items-start gap-3">
              <input
                id="checkbox-autogen"
                type="checkbox"
                checked={autoGenTx}
                onChange={e => setAutoGenTx(e.target.checked)}
                className="mt-1 rounded border-neutral-700 bg-neutral-900 text-blue-600 focus:ring-blue-500"
              />
              <div className="text-xs">
                <span className="font-semibold text-white block">Auto-generate invoices & payments</span>
                <span className="text-neutral-400 leading-relaxed">
                  Automatically create pending invoices for client payments and expense payouts for your crew in the Finances tab.
                </span>
              </div>
            </div>
          )}

          {/* GOOGLE DOCS BRIEF GENERATION */}
          {project && onGenerateDoc && (
            <div className="p-3.5 bg-neutral-950 border border-neutral-800 rounded-xl flex flex-col gap-2.5">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400 mt-0.5">
                  <FileText size={16} />
                </div>
                <div className="text-xs">
                  <span className="font-semibold text-white block">Google Docs Production Brief</span>
                  <span className="text-neutral-400 leading-relaxed">
                    Create a detailed, beautifully organized production and logistics brief for this shoot in your Google Docs folder.
                  </span>
                </div>
              </div>
              
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => onGenerateDoc(project)}
                  disabled={isGeneratingDoc}
                  className="flex-1 py-2 px-3 rounded-lg border border-neutral-800 bg-neutral-900 text-neutral-200 hover:bg-neutral-850 hover:text-white transition text-[11px] font-semibold flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  <RefreshCw size={12} className={isGeneratingDoc ? 'animate-spin' : ''} />
                  <span>{isGeneratingDoc ? 'Generating Brief...' : 'Create Production Brief'}</span>
                </button>

                {generatedDocUrl && (
                  <a
                    href={generatedDocUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-2 px-3.5 rounded-lg bg-blue-650 hover:bg-blue-600 text-white transition text-[11px] font-semibold flex items-center justify-center gap-1 shadow-lg shadow-blue-500/10 animate-pulse"
                  >
                    <span>Open Brief</span>
                    <ArrowUpRight size={12} />
                  </a>
                )}
              </div>
            </div>
          )}

          {/* ACTIONS */}
          <div className="pt-4 flex gap-3">
            {project && onDelete && (
              <button
                id="btn-delete-project"
                type="button"
                onClick={() => {
                  if (confirm('Are you sure you want to delete this project?')) {
                    onDelete(project.id);
                  }
                }}
                className="py-3 px-4 rounded-xl bg-red-950/40 border border-red-900 text-red-400 hover:bg-red-900 hover:text-white transition text-sm font-medium"
              >
                Delete
              </button>
            )}
            
            <button
              id="btn-save-project"
              type="submit"
              className="flex-1 py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-medium text-sm shadow-lg shadow-blue-500/20 transition flex items-center justify-center gap-2"
            >
              <span>{project ? 'Save Changes' : 'Create Project'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
