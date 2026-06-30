import React, { useState } from 'react';
import { Project, Contact, Transaction } from '../types';
import { Briefcase, Users, Plus, IndianRupee, Calendar, MapPin, ChevronRight, CheckCircle2, AlertCircle, ArrowUpRight } from 'lucide-react';

interface DashboardTabProps {
  projects: Project[];
  contacts: Contact[];
  transactions: Transaction[];
  onAddProject: (initialRole?: 'I am Lead' | 'I am Associate') => void;
  onEditProject: (project: Project) => void;
}

export default function DashboardTab({
  projects,
  contacts,
  transactions,
  onAddProject,
  onEditProject
}: DashboardTabProps) {
  // Toggle state: 'lead' or 'associate'
  const [activeSegment, setActiveSegment] = useState<'lead' | 'associate'>('lead');

  // Calculations for Lead (My Studio)
  const leadProjects = projects.filter(p => p.role === 'I am Lead');
  const upcomingLead = leadProjects.filter(p => p.status !== 'Completed' && p.status !== 'Cancelled');
  const leadTotalRevenue = leadProjects
    .filter(p => p.status !== 'Cancelled')
    .reduce((sum, p) => sum + (p.totalBudget || 0), 0);
  
  // Calculate pending payments from clients
  const leadPendingInvoices = transactions
    .filter(t => t.type === 'Income Invoice' && t.paymentStatus !== 'Fully Paid')
    .filter(t => {
      const proj = projects.find(p => p.id === t.projectId);
      return proj && proj.role === 'I am Lead';
    })
    .reduce((sum, t) => sum + t.amount, 0);

  // Calculations for Associate (Freelance Gigs)
  const associateProjects = projects.filter(p => p.role === 'I am Associate');
  const upcomingAssociate = associateProjects.filter(p => p.status !== 'Completed' && p.status !== 'Cancelled');
  
  // Day-rates owed to you (Associate projects where income is Unpaid or Deposit Paid)
  const associateOwedAmount = transactions
    .filter(t => t.type === 'Income Invoice' && t.paymentStatus !== 'Fully Paid')
    .filter(t => {
      const proj = projects.find(p => p.id === t.projectId);
      return proj && proj.role === 'I am Associate';
    })
    .reduce((sum, t) => sum + t.amount, 0);

  // Helper to get contact name
  const getContactName = (id?: string) => {
    return contacts.find(c => c.id === id)?.name || 'Unknown Contact';
  };

  // List of filtered projects for the current active view
  const currentViewProjects = activeSegment === 'lead' ? leadProjects : associateProjects;

  return (
    <div id="dashboard-tab-container" className="space-y-6 animate-fade-in pb-12">
      
      {/* 1. THE SPLIT OVERVIEW TABS */}
      <div id="split-overview-segment" className="grid grid-cols-2 gap-3 p-1.5 bg-neutral-900/80 rounded-2xl border border-neutral-800">
        <button
          id="segment-btn-lead"
          onClick={() => setActiveSegment('lead')}
          className={`py-3.5 px-4 rounded-xl transition flex flex-col items-center justify-center gap-1.5 ${
            activeSegment === 'lead'
              ? 'bg-[#1e293b] text-white shadow-md border-b-2 border-blue-500'
              : 'text-neutral-400 hover:text-neutral-200'
          }`}
        >
          <Briefcase size={20} className={activeSegment === 'lead' ? 'text-blue-400' : 'text-neutral-500'} />
          <span className="text-xs font-semibold uppercase tracking-wider">My Studio (Lead)</span>
        </button>

        <button
          id="segment-btn-associate"
          onClick={() => setActiveSegment('associate')}
          className={`py-3.5 px-4 rounded-xl transition flex flex-col items-center justify-center gap-1.5 ${
            activeSegment === 'associate'
              ? 'bg-[#27272a] text-white shadow-md border-b-2 border-amber-400'
              : 'text-neutral-400 hover:text-neutral-200'
          }`}
        >
          <Users size={20} className={activeSegment === 'associate' ? 'text-amber-400' : 'text-neutral-500'} />
          <span className="text-xs font-semibold uppercase tracking-wider">Freelance (Associate)</span>
        </button>
      </div>

      {/* 2. VALUE STATS CARDS */}
      <div id="dashboard-metrics-grid" className="grid grid-cols-2 gap-3">
        {activeSegment === 'lead' ? (
          <>
            <div id="lead-metric-rev" className="bg-neutral-900 border border-neutral-800/80 rounded-2xl p-4 flex flex-col justify-between">
              <span className="text-[10px] text-neutral-400 font-medium uppercase tracking-wider">Total Contract Rev</span>
              <div className="flex items-baseline gap-1 mt-2">
                <span className="text-xs text-blue-400 font-semibold">₹</span>
                <span className="text-xl font-bold text-white tracking-tight">{(leadTotalRevenue / 1000).toFixed(0)}k</span>
              </div>
              <span className="text-[9px] text-neutral-500 mt-1">All lead shoots budget</span>
            </div>

            <div id="lead-metric-pending" className="bg-neutral-900 border border-neutral-800/80 rounded-2xl p-4 flex flex-col justify-between">
              <span className="text-[10px] text-neutral-400 font-medium uppercase tracking-wider">Client Invoices Due</span>
              <div className="flex items-baseline gap-1 mt-2">
                <span className="text-xs text-red-400 font-semibold">₹</span>
                <span className="text-xl font-bold text-white tracking-tight">{(leadPendingInvoices / 1000).toFixed(0)}k</span>
              </div>
              <span className="text-[9px] text-amber-500 mt-1">{upcomingLead.length} upcoming shoots</span>
            </div>
          </>
        ) : (
          <>
            <div id="associate-metric-gigs" className="bg-neutral-900 border border-neutral-800/80 rounded-2xl p-4 flex flex-col justify-between">
              <span className="text-[10px] text-neutral-400 font-medium uppercase tracking-wider">Upcoming Gigs</span>
              <div className="flex items-baseline gap-1 mt-2">
                <span className="text-xl font-bold text-white tracking-tight">{upcomingAssociate.length}</span>
                <span className="text-[10px] text-neutral-400 ml-1">dates booked</span>
              </div>
              <span className="text-[9px] text-neutral-500 mt-1">Shooting for other studios</span>
            </div>

            <div id="associate-metric-owed" className="bg-neutral-900 border border-neutral-800/80 rounded-2xl p-4 flex flex-col justify-between">
              <span className="text-[10px] text-neutral-400 font-medium uppercase tracking-wider">Owed Day-Rates</span>
              <div className="flex items-baseline gap-1 mt-2">
                <span className="text-xs text-amber-400 font-semibold">₹</span>
                <span className="text-xl font-bold text-white tracking-tight">{(associateOwedAmount / 1000).toFixed(0)}k</span>
              </div>
              <span className="text-[9px] text-emerald-400 mt-1">Pending payments to collect</span>
            </div>
          </>
        )}
      </div>

      {/* 3. QUICK HERO PROMPT TO ADD PROJECT */}
      <div id="quick-action-strip" className="flex items-center justify-between p-4 bg-gradient-to-r from-neutral-900 to-neutral-950 border border-neutral-800/80 rounded-2xl">
        <div>
          <h3 className="text-sm font-semibold text-white">Create Event / Shoot</h3>
          <p className="text-[11px] text-neutral-400 mt-0.5">Quickly book a direct client or sub-gigs</p>
        </div>
        <button
          id="btn-add-project-dash"
          onClick={() => onAddProject(activeSegment === 'lead' ? 'I am Lead' : 'I am Associate')}
          className="py-2.5 px-4 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-xl shadow-lg shadow-blue-500/10 flex items-center gap-1.5 transition"
        >
          <Plus size={14} />
          <span>New Project</span>
        </button>
      </div>

      {/* 4. CURRENT VIEW LIST OF PROJECTS */}
      <div id="projects-list-section" className="space-y-3.5">
        <div className="flex items-center justify-between px-1">
          <h4 className="text-xs font-bold text-neutral-400 uppercase tracking-wider">
            {activeSegment === 'lead' ? 'My Studio Bookings' : 'Freelance Assignments'}
          </h4>
          <span className="text-[10px] text-neutral-500">{currentViewProjects.length} total</span>
        </div>

        {currentViewProjects.length === 0 ? (
          <div className="text-center py-12 px-4 border border-dashed border-neutral-800 rounded-2xl bg-neutral-900/20">
            <Calendar className="mx-auto text-neutral-600 mb-3" size={28} />
            <p className="text-xs text-neutral-400 font-medium">No projects in this pipeline yet</p>
            <p className="text-[10px] text-neutral-500 mt-1 max-w-[200px] mx-auto">
              Tap the "+ New Project" button above to add your first shoot.
            </p>
          </div>
        ) : (
          <div className="grid gap-3">
            {currentViewProjects.map(proj => {
              // Get client or boss name
              const partnerName = proj.role === 'I am Lead' 
                ? getContactName(proj.clientId) 
                : getContactName(proj.studioBossId);
              
              // Status Styling
              const statusColors: Record<string, string> = {
                'Inquiry': 'bg-zinc-800 text-zinc-300 border-zinc-700/60',
                'Confirmed': 'bg-blue-950/40 text-blue-300 border-blue-900/50',
                'Completed': 'bg-emerald-950/40 text-emerald-300 border-emerald-900/50',
                'Cancelled': 'bg-red-950/40 text-red-400 border-red-900/50'
              };

              return (
                <div
                  id={`proj-card-${proj.id}`}
                  key={proj.id}
                  onClick={() => onEditProject(proj)}
                  className="bg-neutral-900 hover:bg-neutral-800/90 border border-neutral-800/80 rounded-2xl p-4 transition duration-200 cursor-pointer flex flex-col justify-between group"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className={`text-[9px] px-1.5 py-0.5 rounded-md border font-semibold ${
                          proj.role === 'I am Lead' 
                            ? 'bg-blue-650/15 text-blue-400 border-blue-800/40' 
                            : 'bg-amber-500/10 text-amber-400 border-amber-600/30'
                        }`}>
                          {proj.role === 'I am Lead' ? 'LEAD' : 'ASSOCIATE'}
                        </span>
                        
                        <span className={`text-[9px] px-1.5 py-0.5 rounded-md border ${statusColors[proj.status] || ''}`}>
                          {proj.status.toUpperCase()}
                        </span>
                      </div>
                      <h5 className="font-bold text-white text-sm group-hover:text-blue-400 transition pr-2 mt-1">
                        {proj.title}
                      </h5>
                    </div>
                    
                    <div className="text-right flex flex-col items-end">
                      <span className="text-xs font-bold text-white">
                        ₹{proj.role === 'I am Lead' ? (proj.totalBudget || 0).toLocaleString('en-IN') : (proj.dayRate || 0).toLocaleString('en-IN')}
                      </span>
                      <span className="text-[9px] text-neutral-400 mt-0.5">
                        {proj.role === 'I am Lead' ? 'Client Budget' : 'Day Rate'}
                      </span>
                    </div>
                  </div>

                  <div className="border-t border-neutral-800/80 pt-3 mt-3 flex flex-wrap items-center justify-between text-[11px] text-neutral-400 gap-2">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1">
                        <Calendar size={12} className="text-neutral-500" />
                        <span>{proj.date}</span>
                        <span className="text-neutral-600">•</span>
                        <span className="text-neutral-500 text-[10px]">{proj.slot}</span>
                      </div>
                      
                      <div className="flex items-center gap-1">
                        <MapPin size={12} className="text-neutral-500" />
                        <span className="truncate max-w-[120px]">{proj.location}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 bg-neutral-950 py-1 px-2.5 rounded-lg border border-neutral-850">
                      <span className="text-[9px] text-neutral-500">
                        {proj.role === 'I am Lead' ? 'Client:' : 'Studio:'}
                      </span>
                      <span className="font-medium text-white text-[10px]">{partnerName}</span>
                    </div>
                  </div>

                  {/* Lead crew list overview */}
                  {proj.role === 'I am Lead' && proj.crewIds && proj.crewIds.length > 0 && (
                    <div className="mt-2.5 pt-2 border-t border-neutral-800/40 flex items-center gap-2">
                      <span className="text-[9px] text-neutral-500">Hired Crew ({proj.crewIds.length}):</span>
                      <div className="flex flex-wrap gap-1">
                        {proj.crewIds.map(id => (
                          <span key={id} className="text-[9px] bg-neutral-950 text-neutral-300 border border-neutral-800 py-0.5 px-1.5 rounded">
                            {getContactName(id).split(' ')[0]}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
