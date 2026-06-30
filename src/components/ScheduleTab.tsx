import React, { useState } from 'react';
import { Project, Contact } from '../types';
import { ChevronLeft, ChevronRight, Calendar, MapPin, Users, Briefcase, ExternalLink } from 'lucide-react';

interface ScheduleTabProps {
  projects: Project[];
  contacts: Contact[];
  onEditProject: (project: Project) => void;
}

export default function ScheduleTab({
  projects,
  contacts,
  onEditProject
}: ScheduleTabProps) {
  // Set current view to July 2026 as default because most mock data is in July 2026!
  // This is a brilliant premium design choice so that the app instantly displays relevant data on startup.
  const [currentDate, setCurrentDate] = useState(new Date(2026, 6, 1)); // July 2026
  const [selectedDateStr, setSelectedDateStr] = useState('2026-07-04'); // Selected date Anya & Dev wedding

  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth(); // 0-indexed

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  // Helper to format date as YYYY-MM-DD
  const formatDateString = (year: number, month: number, day: number) => {
    const mm = (month + 1).toString().padStart(2, '0');
    const dd = day.toString().padStart(2, '0');
    return `${year}-${mm}-${dd}`;
  };

  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (year: number, month: number) => {
    return new Date(year, month, 1).getDay(); // 0 = Sunday, 1 = Monday etc
  };

  const daysInMonth = getDaysInMonth(currentYear, currentMonth);
  const firstDayIndex = getFirstDayOfMonth(currentYear, currentMonth);

  const prevMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth + 1, 1));
  };

  // Check which days have projects
  const getProjectsForDate = (dateStr: string) => {
    return projects.filter(p => p.date === dateStr);
  };

  const getContactName = (id?: string) => {
    return contacts.find(c => c.id === id)?.name || 'Unknown';
  };

  // Generate calendar grid
  const calendarCells = [];
  // Empty cells for padding
  for (let i = 0; i < firstDayIndex; i++) {
    calendarCells.push(null);
  }
  // Month days
  for (let day = 1; day <= daysInMonth; day++) {
    calendarCells.push(day);
  }

  // Projects on currently selected date
  const selectedDayProjects = getProjectsForDate(selectedDateStr);

  // All upcoming projects sorted by date
  const allUpcomingProjectsSorted = [...projects]
    .filter(p => p.status !== 'Completed' && p.status !== 'Cancelled')
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  return (
    <div id="schedule-tab-container" className="space-y-6 animate-fade-in pb-12">
      
      {/* CALENDAR CONTROLS & GRID */}
      <div id="calendar-widget" className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 pb-4 border-b border-neutral-800/60">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex gap-1 bg-neutral-950 p-1 rounded-xl border border-neutral-800">
              <button
                id="calendar-prev-month"
                type="button"
                onClick={prevMonth}
                className="p-1.5 rounded-lg hover:bg-neutral-850 text-neutral-400 hover:text-white transition"
                title="Previous Month"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                id="calendar-next-month"
                type="button"
                onClick={nextMonth}
                className="p-1.5 rounded-lg hover:bg-neutral-850 text-neutral-400 hover:text-white transition"
                title="Next Month"
              >
                <ChevronRight size={16} />
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              {/* Month select */}
              <select
                id="select-calendar-month"
                value={currentMonth}
                onChange={(e) => {
                  const m = parseInt(e.target.value, 10);
                  setCurrentDate(new Date(currentYear, m, 1));
                }}
                className="bg-neutral-950 border border-neutral-800 text-white rounded-xl text-xs font-bold py-1.5 px-3 focus:outline-none focus:border-blue-500 hover:bg-neutral-850 cursor-pointer transition"
              >
                {monthNames.map((name, index) => (
                  <option key={index} value={index}>{name}</option>
                ))}
              </select>
              
              {/* Year select */}
              <select
                id="select-calendar-year"
                value={currentYear}
                onChange={(e) => {
                  const y = parseInt(e.target.value, 10);
                  setCurrentDate(new Date(y, currentMonth, 1));
                }}
                className="bg-neutral-950 border border-neutral-800 text-white rounded-xl text-xs font-bold py-1.5 px-3 focus:outline-none focus:border-blue-500 hover:bg-neutral-850 cursor-pointer transition"
              >
                {Array.from({ length: 21 }, (_, i) => 2020 + i).map((yr) => (
                  <option key={yr} value={yr}>{yr}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="w-full sm:w-auto">
            <a
              href="https://calendar.google.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-1.5 px-4 py-2 bg-blue-950/40 hover:bg-blue-900/40 border border-blue-800/40 rounded-xl transition duration-150 text-blue-400 font-bold text-xs w-full sm:w-auto"
              id="btn-open-google-calendar"
              title="Open Google Calendar"
            >
              <Calendar size={13} />
              <span>Google Calendar</span>
              <ExternalLink size={11} className="opacity-70" />
            </a>
          </div>
        </div>

        {/* Calendar days of week */}
        <div className="grid grid-cols-7 gap-1 text-center mb-1">
          {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(day => (
            <span key={day} className="text-[10px] text-neutral-500 font-bold uppercase py-1">
              {day}
            </span>
          ))}
        </div>

        {/* Days grid */}
        <div className="grid grid-cols-7 gap-1.5">
          {calendarCells.map((day, idx) => {
            if (day === null) {
              return <div key={`empty-${idx}`} className="aspect-square opacity-0" />;
            }

            const cellDateStr = formatDateString(currentYear, currentMonth, day);
            const isSelected = selectedDateStr === cellDateStr;
            const dayProjects = getProjectsForDate(cellDateStr);
            const hasLead = dayProjects.some(p => p.role === 'I am Lead');
            const hasAssociate = dayProjects.some(p => p.role === 'I am Associate');

            return (
              <button
                key={`day-${day}`}
                id={`calendar-day-${cellDateStr}`}
                onClick={() => setSelectedDateStr(cellDateStr)}
                className={`aspect-square rounded-xl flex flex-col items-center justify-between p-1 text-xs relative transition duration-150 ${
                  isSelected
                    ? 'bg-blue-600 text-white font-bold border-2 border-blue-400 shadow-md shadow-blue-600/20'
                    : 'bg-neutral-950 text-neutral-300 hover:bg-neutral-800 border border-neutral-900'
                }`}
              >
                <span className="mt-0.5">{day}</span>
                
                {/* Indicators for projects */}
                <div className="flex gap-0.5 mb-1 justify-center w-full">
                  {hasLead && (
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-400" title="Lead Project" />
                  )}
                  {hasAssociate && (
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400" title="Associate Project" />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* SELECTED DATE PROJECTS */}
      <div id="selected-day-projects-section" className="space-y-3">
        <h4 className="text-xs font-bold text-neutral-400 uppercase tracking-wider px-1">
          Schedule for {selectedDateStr}
        </h4>

        {selectedDayProjects.length === 0 ? (
          <div className="p-5 text-center bg-neutral-900/30 border border-neutral-800 rounded-2xl">
            <p className="text-xs text-neutral-500 italic">No events booked on this day.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {selectedDayProjects.map(proj => {
              const statusColors: Record<string, string> = {
                'Inquiry': 'bg-zinc-800 text-zinc-300 border-zinc-700/60',
                'Confirmed': 'bg-blue-950/40 text-blue-300 border-blue-900/50',
                'Completed': 'bg-emerald-950/40 text-emerald-300 border-emerald-900/50',
                'Cancelled': 'bg-red-950/40 text-red-400 border-red-900/50'
              };

              return (
                <div
                  id={`schedule-proj-card-${proj.id}`}
                  key={proj.id}
                  onClick={() => onEditProject(proj)}
                  className="bg-neutral-900 hover:bg-neutral-850 border border-neutral-800 rounded-2xl p-4 transition cursor-pointer"
                >
                  <div className="flex justify-between items-start gap-4">
                    <div>
                      {/* ROLE BADGES */}
                      {proj.role === 'I am Lead' ? (
                        <div className="flex items-center gap-1.5 mb-2">
                          <span className="text-[9px] font-bold bg-blue-600 text-white px-2 py-0.5 rounded-md shadow-sm shadow-blue-600/10">
                            LEAD
                          </span>
                          <span className={`text-[9px] px-1.5 py-0.5 rounded-md border ${statusColors[proj.status] || ''}`}>
                            {proj.status.toUpperCase()}
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 mb-2">
                          <span className="text-[9px] font-bold bg-amber-500 text-neutral-950 px-2 py-0.5 rounded-md shadow-sm shadow-amber-500/10">
                            ASSOCIATE
                          </span>
                          <span className={`text-[9px] px-1.5 py-0.5 rounded-md border ${statusColors[proj.status] || ''}`}>
                            {proj.status.toUpperCase()}
                          </span>
                        </div>
                      )}

                      <h5 className="font-bold text-white text-base">
                        {proj.title}
                      </h5>

                      <div className="flex items-center gap-2 text-xs text-neutral-400 mt-2.5">
                        <span className="bg-neutral-950 py-1 px-2 rounded-lg text-white border border-neutral-850">{proj.slot}</span>
                        <span>•</span>
                        <span className="flex items-center gap-1"><MapPin size={12} className="text-neutral-500" />{proj.location}</span>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-base font-extrabold text-white">
                        ₹{proj.role === 'I am Lead' ? (proj.totalBudget || 0).toLocaleString('en-IN') : (proj.dayRate || 0).toLocaleString('en-IN')}
                      </span>
                      <p className="text-[9px] text-neutral-500 mt-0.5">
                        {proj.role === 'I am Lead' ? 'Client Budget' : 'Day Rate'}
                      </p>
                    </div>
                  </div>

                  {/* DYNAMIC METADATA BASED ON ROLE MANDATES */}
                  {proj.role === 'I am Lead' ? (
                    <div className="mt-4 pt-3 border-t border-neutral-800/80 space-y-1 text-xs text-neutral-400">
                      <div className="flex justify-between items-center bg-neutral-950 p-2 rounded-xl border border-neutral-850">
                        <span>End-Client:</span>
                        <span className="font-semibold text-white">{getContactName(proj.clientId)}</span>
                      </div>
                      
                      {/* Quick-view of Hired Crew names */}
                      <div className="mt-2.5">
                        <p className="text-[10px] text-neutral-500 font-bold uppercase tracking-wider mb-1.5">
                          Hired Crew ({proj.crewIds?.length || 0})
                        </p>
                        {proj.crewIds && proj.crewIds.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5">
                            {proj.crewIds.map(id => (
                              <span key={id} className="text-xs font-medium text-neutral-300 bg-neutral-950 border border-neutral-800 py-1 px-2.5 rounded-lg">
                                {getContactName(id)}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <p className="text-xs text-neutral-500 italic">No crew members linked.</p>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="mt-4 pt-3 border-t border-neutral-800/80 text-xs text-neutral-400 space-y-2">
                      <div className="flex justify-between items-center bg-neutral-950 p-2.5 rounded-xl border border-neutral-850">
                        <span className="text-neutral-400">Studio Boss (Hired by):</span>
                        <span className="font-bold text-amber-400">{getContactName(proj.studioBossId)}</span>
                      </div>
                      
                      <div className="flex justify-between items-center text-[11px] text-neutral-500 px-1">
                        <span>Your Agreed Day Rate:</span>
                        <span className="font-medium text-white">₹{(proj.dayRate || 0).toLocaleString('en-IN')}</span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ALL UPCOMING PROJECTS AS A SEPARATE TIMELINE SCROLL */}
      <div id="all-upcoming-timeline" className="space-y-3 mt-4">
        <h4 className="text-xs font-bold text-neutral-400 uppercase tracking-wider px-1">
          All Upcoming Bookings ({allUpcomingProjectsSorted.length})
        </h4>
        <div className="space-y-2 max-h-[400px] overflow-y-auto scrollbar-none">
          {allUpcomingProjectsSorted.map(proj => {
            const partnerName = proj.role === 'I am Lead' 
              ? getContactName(proj.clientId) 
              : getContactName(proj.studioBossId);
              
            return (
              <div
                key={`timeline-${proj.id}`}
                onClick={() => {
                  setSelectedDateStr(proj.date);
                  // also ensure month of date is viewed in calendar
                  const pDate = new Date(proj.date);
                  setCurrentDate(new Date(pDate.getFullYear(), pDate.getMonth(), 1));
                }}
                className="flex items-center justify-between p-3 bg-neutral-900 hover:bg-neutral-850 rounded-xl border border-neutral-850/80 cursor-pointer transition"
              >
                <div className="flex items-center gap-3">
                  <div className="text-center bg-neutral-950 p-2 rounded-lg min-w-12 border border-neutral-800">
                    <span className="text-[10px] block text-neutral-400 uppercase font-medium">
                      {new Date(proj.date).toLocaleString('default', { month: 'short' })}
                    </span>
                    <span className="text-sm font-bold text-white block -mt-1">
                      {new Date(proj.date).getDate()}
                    </span>
                  </div>
                  <div>
                    <h6 className="text-xs font-bold text-white leading-snug">{proj.title}</h6>
                    <div className="flex items-center gap-1.5 text-[10px] text-neutral-400 mt-1">
                      <span className={`py-0.5 px-1 rounded text-[8px] font-semibold ${
                        proj.role === 'I am Lead' ? 'bg-blue-950 text-blue-400' : 'bg-amber-950 text-amber-400'
                      }`}>
                        {proj.role === 'I am Lead' ? 'LEAD' : 'ASSOC'}
                      </span>
                      <span>•</span>
                      <span>{partnerName}</span>
                    </div>
                  </div>
                </div>
                <ChevronRight size={14} className="text-neutral-500" />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
