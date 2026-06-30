import React, { useState, useEffect, useRef } from 'react';
import { Bell, Clock, MapPin, Calendar, ExternalLink, X, Settings } from 'lucide-react';
import { Project } from '../types';

interface NotificationBellProps {
  projects: Project[];
  onProjectClick: (project: Project) => void;
}

export default function NotificationBell({ projects, onProjectClick }: NotificationBellProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [permission, setPermission] = useState<NotificationPermission>('default');
  const [notifiedIds, setNotifiedIds] = useState<string[]>(() => {
    const saved = localStorage.getItem('ff_notified_projects');
    return saved ? JSON.parse(saved) : [];
  });
  
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Update permission state
  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setPermission(Notification.permission);
    }
  }, []);

  // Filter projects starting within the next 24 hours or today
  const getProjectDateObj = (p: Project) => {
    const dateStr = p.date || new Date().toISOString().split('T')[0];
    let timeStr = '09:00:00';
    if (p.slot === 'Evening') {
      timeStr = '16:00:00';
    }
    return new Date(`${dateStr}T${timeStr}`);
  };

  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];

  const upcomingProjects = projects.filter(p => {
    if (p.status === 'Completed') return false;
    const pDate = getProjectDateObj(p);
    const diffMs = pDate.getTime() - now.getTime();
    const diffHours = diffMs / (1000 * 60 * 60);
    
    const isToday = p.date === todayStr;
    // Next 24 hours or scheduled for today
    return isToday || (diffHours >= 0 && diffHours <= 24);
  });

  // Trigger local browser notifications for newly detected upcoming projects
  useEffect(() => {
    if (upcomingProjects.length > 0 && typeof window !== 'undefined' && 'Notification' in window) {
      if (Notification.permission === 'granted') {
        const newNotified = [...notifiedIds];
        let changed = false;

        upcomingProjects.forEach(p => {
          if (!notifiedIds.includes(p.id)) {
            try {
              new Notification(`Upcoming Shoot: ${p.title}`, {
                body: `Scheduled for ${p.date} (${p.slot}) at ${p.location || 'No location set'}. Click to view details.`,
                tag: p.id,
              });
              newNotified.push(p.id);
              changed = true;
            } catch (err) {
              console.error('Error triggering browser notification:', err);
            }
          }
        });

        if (changed) {
          setNotifiedIds(newNotified);
          localStorage.setItem('ff_notified_projects', JSON.stringify(newNotified));
        }
      }
    }
  }, [upcomingProjects, notifiedIds]);

  // Handle outside click to close dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const requestNotificationPermission = async () => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      try {
        const result = await Notification.requestPermission();
        setPermission(result);
        if (result === 'granted' && upcomingProjects.length > 0) {
          // Trigger a welcome/first notification
          new Notification('Focus Flow Notifications Enabled', {
            body: `You will now receive alerts for shoots scheduled within 24 hours.`,
          });
        }
      } catch (err) {
        console.error('Failed to request notification permission:', err);
      }
    } else {
      alert('Your browser does not support local desktop notifications.');
    }
  };

  const getRelativeTimeText = (p: Project) => {
    const pDate = getProjectDateObj(p);
    const diffMs = pDate.getTime() - now.getTime();
    const diffHours = Math.round(diffMs / (1000 * 60 * 60));

    if (p.date === todayStr) {
      if (diffHours < 0) {
        return 'Happening today (in progress)';
      } else if (diffHours === 0) {
        return 'Starting now';
      } else {
        return `Starts in ${diffHours} hours (Today)`;
      }
    }

    if (diffHours < 0) {
      return 'Scheduled yesterday/earlier';
    }
    return `Starts in ${diffHours} hours`;
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bell Button */}
      <button
        id="btn-header-notifications"
        onClick={() => setIsOpen(!isOpen)}
        title="Upcoming Shoot Alerts"
        className="relative p-2 rounded-full border border-neutral-800 bg-neutral-900 text-neutral-400 hover:text-white hover:bg-neutral-850 transition duration-150 shrink-0 flex items-center justify-center"
      >
        <Bell size={16} className={upcomingProjects.length > 0 ? 'animate-bounce' : ''} />
        {upcomingProjects.length > 0 && (
          <span 
            id="notification-badge" 
            className="absolute -top-1 -right-1 w-4 h-4 bg-amber-500 text-neutral-950 font-bold text-[9px] rounded-full flex items-center justify-center animate-pulse"
          >
            {upcomingProjects.length}
          </span>
        )}
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div 
          id="notification-dropdown"
          className="absolute right-0 mt-2.5 w-80 bg-[#121214] border border-neutral-800 rounded-2xl shadow-2xl z-50 overflow-hidden text-neutral-200"
        >
          {/* Header */}
          <div className="p-4 bg-neutral-950 border-b border-neutral-850 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Clock size={13} className="text-amber-400" />
              <span className="text-xs font-bold text-white uppercase tracking-wider">Shoot Alerts (24h)</span>
            </div>
            
            {/* Permission Control */}
            {permission !== 'granted' && (
              <button
                id="btn-enable-desktop-notifications"
                onClick={requestNotificationPermission}
                className="text-[10px] font-semibold text-blue-400 hover:text-blue-300 transition flex items-center gap-1 bg-blue-500/10 border border-blue-500/20 px-2 py-0.5 rounded-full"
                title="Enable standard OS browser popups"
              >
                <span>Enable OS Alerts</span>
              </button>
            )}
          </div>

          {/* List of alerts */}
          <div className="max-h-72 overflow-y-auto divide-y divide-neutral-900">
            {upcomingProjects.length === 0 ? (
              <div className="p-6 text-center text-neutral-500 flex flex-col items-center justify-center gap-1.5">
                <Bell size={24} className="opacity-20" />
                <p className="text-xs font-medium">Clear Skies!</p>
                <p className="text-[10px] leading-relaxed">No upcoming shoots scheduled in the next 24 hours.</p>
              </div>
            ) : (
              upcomingProjects.map(proj => (
                <button
                  key={proj.id}
                  id={`btn-notification-item-${proj.id}`}
                  onClick={() => {
                    onProjectClick(proj);
                    setIsOpen(false);
                  }}
                  className="w-full text-left p-3.5 hover:bg-neutral-900/60 transition duration-150 flex gap-3 items-start"
                >
                  <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400 mt-0.5 shrink-0 border border-amber-500/20">
                    <Calendar size={13} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-xs font-bold text-white truncate block">{proj.title}</span>
                      <span className="text-[9px] font-bold py-0.5 px-1.5 bg-neutral-850 rounded border border-neutral-800 text-amber-400 uppercase tracking-wider">
                        {proj.slot}
                      </span>
                    </div>
                    
                    {/* Location */}
                    {proj.location && (
                      <span className="text-[10px] text-neutral-400 flex items-center gap-1 mt-1 truncate">
                        <MapPin size={10} className="text-neutral-500" />
                        <span className="truncate">{proj.location}</span>
                      </span>
                    )}

                    {/* Countdown/Relative Time */}
                    <span className="text-[10px] font-medium text-amber-500/90 block mt-1.5 flex items-center gap-1">
                      <Clock size={10} />
                      <span>{getRelativeTimeText(proj)}</span>
                    </span>
                  </div>
                </button>
              ))
            )}
          </div>

          {/* Footer */}
          <div className="p-3 bg-neutral-950 border-t border-neutral-850 text-center text-[10px] text-neutral-500">
            <span>Local Notification Center</span>
          </div>
        </div>
      )}
    </div>
  );
}
