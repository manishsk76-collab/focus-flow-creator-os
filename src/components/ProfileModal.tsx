import React, { useState, useEffect } from 'react';
import { CreatorProfile } from '../types';
import { ArrowLeft, X, User, Mail, Briefcase, CreditCard, Layers, Cloud, RefreshCw, LogOut, CheckCircle, AlertCircle, ShieldAlert, MessageSquare, FileSpreadsheet, Upload, Calendar } from 'lucide-react';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: CreatorProfile;
  onSave: (profile: CreatorProfile) => void;
  selectedLogo: 'default' | 'custom';
  onSelectLogo: (logo: 'default' | 'custom') => void;
  customLogoUrl: string;
  onCustomLogoUpload: (base64: string) => void;
  googleUser: any;
  syncStatus: 'idle' | 'syncing' | 'restoring' | 'success' | 'error';
  syncMessage: string;
  onGoogleSignIn: () => void;
  onGoogleSignOut: () => void;
  onBackupToDrive: () => void;
  onRestoreFromDrive: () => void;
  onOpenFeedback: () => void;
  onSyncToGoogleSheets: () => void;
  autoSyncCalendar: boolean;
  onChangeAutoSyncCalendar: (val: boolean) => void;
}

export default function ProfileModal({
  isOpen,
  onClose,
  profile,
  onSave,
  selectedLogo,
  onSelectLogo,
  customLogoUrl,
  onCustomLogoUpload,
  googleUser,
  syncStatus,
  syncMessage,
  onGoogleSignIn,
  onGoogleSignOut,
  onBackupToDrive,
  onRestoreFromDrive,
  onOpenFeedback,
  onSyncToGoogleSheets,
  autoSyncCalendar,
  onChangeAutoSyncCalendar
}: ProfileModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [upiId, setUpiId] = useState('');

  useEffect(() => {
    setName(profile.name);
    setEmail(profile.email);
    setBusinessName(profile.businessName);
    setUpiId(profile.upiId);
  }, [profile, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !upiId) {
      alert('Name and UPI ID are required.');
      return;
    }
    onSave({
      name,
      email,
      businessName,
      upiId
    });
  };

  return (
    <div id="profile-modal-overlay" className="fixed inset-0 z-50 flex justify-center items-start bg-black/80 px-4 py-6 backdrop-blur-sm overflow-y-auto">
      <div id="profile-modal" className="w-full max-w-md bg-[#18181b] border border-neutral-800 rounded-2xl p-5 sm:p-6 text-neutral-100 shadow-2xl relative my-auto">
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-neutral-800/80">
          <button 
            type="button"
            id="btn-back-profile-modal"
            onClick={onClose}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-neutral-900 border border-neutral-800 hover:bg-neutral-800 text-neutral-300 transition text-xs font-medium"
          >
            <ArrowLeft size={14} />
            <span>Back</span>
          </button>
          
          <h2 id="profile-modal-title" className="text-xs font-bold uppercase tracking-wider text-neutral-400">
            Profile Settings
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-1">
              Your Full Name
            </label>
            <div className="relative">
              <input
                id="profile-input-name"
                type="text"
                required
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
                id="profile-input-email"
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full bg-neutral-900 border border-neutral-800 rounded-xl pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500 transition"
              />
              <Mail size={15} className="absolute left-3.5 top-3.5 text-neutral-500" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-1">
              Business / Studio Name
            </label>
            <div className="relative">
              <input
                id="profile-input-business"
                type="text"
                required
                value={businessName}
                onChange={e => setBusinessName(e.target.value)}
                className="w-full bg-neutral-900 border border-neutral-800 rounded-xl pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500 transition"
              />
              <Briefcase size={15} className="absolute left-3.5 top-3.5 text-neutral-500" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-1">
              Your UPI ID (For Income Invoices)
            </label>
            <div className="relative">
              <input
                id="profile-input-upi"
                type="text"
                required
                placeholder="e.g. yourname@oksbi"
                value={upiId}
                onChange={e => setUpiId(e.target.value)}
                className="w-full bg-neutral-900 border border-neutral-800 rounded-xl pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500 transition"
              />
              <CreditCard size={15} className="absolute left-3.5 top-3.5 text-neutral-500" />
            </div>
            <p className="text-[11px] text-neutral-500 mt-1">
              This UPI handle is used to generate QR/clickable payment request strings for your End-Clients and Studio Bosses!
            </p>
          </div>

          {/* CHOOSE APP LOGO */}
          <div className="border-t border-neutral-800/80 pt-4 mt-2">
            <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">
              Select App Logo Style
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onSelectLogo('default')}
                className={`p-2 rounded-xl border flex flex-col items-center text-center transition min-h-[96px] justify-between ${
                  selectedLogo === 'default'
                    ? 'border-blue-500 bg-blue-500/10'
                    : 'border-neutral-800 bg-neutral-900/40 hover:bg-neutral-850'
                }`}
              >
                <div className="w-12 h-12 rounded-lg overflow-hidden border border-neutral-800 mb-1.5 flex items-center justify-center bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-inner shrink-0">
                  <Layers size={18} />
                </div>
                <div className="flex flex-col items-center">
                  <span className="text-[11px] font-bold text-white">Default Minimal</span>
                  <span className="text-[9px] text-neutral-500 mt-0.5">Vibrant Layers</span>
                </div>
              </button>

              <div className="relative group">
                <button
                  type="button"
                  onClick={() => {
                    onSelectLogo('custom');
                    if (!customLogoUrl) {
                      document.getElementById('custom-logo-upload-input')?.click();
                    }
                  }}
                  className={`w-full p-2 rounded-xl border flex flex-col items-center text-center transition min-h-[96px] justify-between ${
                    selectedLogo === 'custom'
                      ? 'border-blue-500 bg-blue-500/10'
                      : 'border-neutral-800 bg-neutral-900/40 hover:bg-neutral-850'
                  }`}
                >
                  <div className="w-12 h-12 rounded-lg overflow-hidden border border-neutral-800 flex items-center justify-center bg-neutral-950 text-white shadow-inner shrink-0 relative">
                    {customLogoUrl ? (
                      <img src={customLogoUrl} alt="Custom Logo Preview" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    ) : (
                      <Upload size={16} className="text-neutral-500 animate-pulse" />
                    )}
                  </div>
                  <div className="flex flex-col items-center">
                    <span className="text-[11px] font-bold text-white">Custom Logo</span>
                    <span className="text-[9px] text-neutral-500 mt-0.5">
                      {customLogoUrl ? 'Change image' : 'Upload from device'}
                    </span>
                  </div>
                </button>
                {customLogoUrl && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      document.getElementById('custom-logo-upload-input')?.click();
                    }}
                    className="absolute top-1.5 right-1.5 bg-neutral-950 hover:bg-neutral-900 text-[9px] font-semibold text-blue-400 hover:text-blue-300 border border-neutral-800 py-0.5 px-1.5 rounded-md transition-all shadow shadow-black"
                  >
                    Change
                  </button>
                )}
              </div>
            </div>

            <input
              type="file"
              id="custom-logo-upload-input"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  if (file.size > 1024 * 1024) {
                    alert('Please select an image smaller than 1MB to ensure smooth cloud backup synchronization.');
                    return;
                  }
                  const reader = new FileReader();
                  reader.onloadend = () => {
                    const base64String = reader.result as string;
                    onCustomLogoUpload(base64String);
                    onSelectLogo('custom');
                  };
                  reader.readAsDataURL(file);
                }
              }}
            />
          </div>

          {/* GOOGLE DRIVE SYNC & BACKUP */}
          <div className="border-t border-neutral-800/80 pt-4 mt-2">
            <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Cloud size={14} className="text-blue-500" />
              Cloud Sync & Google Drive Backup
            </label>

            {!googleUser ? (
              <div className="bg-neutral-950/60 border border-neutral-800 rounded-xl p-3.5 flex flex-col gap-3">
                <p className="text-[11px] text-neutral-400 leading-relaxed">
                  Connect your Google Account to automatically synchronize and store all your projects, client records, and financial ledger data securely to your Google Drive folder. Keep your workspace synced and never lose any data.
                </p>
                <button
                  type="button"
                  onClick={onGoogleSignIn}
                  className="flex items-center justify-center gap-2.5 w-full bg-white text-neutral-900 hover:bg-neutral-100 transition py-2 px-3 rounded-lg text-xs font-semibold shadow-md active:scale-[0.99]"
                >
                  <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="w-4 h-4">
                    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                  </svg>
                  <span>Sign in with Google Account</span>
                </button>
              </div>
            ) : (
              <div className="bg-neutral-950/60 border border-neutral-800 rounded-xl p-3.5 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {googleUser.photoURL ? (
                      <img src={googleUser.photoURL} alt={googleUser.displayName} className="w-7 h-7 rounded-full border border-neutral-800" referrerPolicy="no-referrer" />
                    ) : (
                      <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center text-xs font-bold text-white uppercase">
                        {googleUser.email ? googleUser.email[0] : 'G'}
                      </div>
                    )}
                    <div className="text-left">
                      <p className="text-[11px] font-bold text-white truncate max-w-[150px]">{googleUser.displayName || 'Google Account'}</p>
                      <p className="text-[9px] text-neutral-500 truncate max-w-[150px]">{googleUser.email}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onGoogleSignOut}
                    className="flex items-center gap-1.5 text-neutral-500 hover:text-red-400 transition text-[10px] font-medium"
                  >
                    <LogOut size={12} />
                    <span>Disconnect</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2 mt-1">
                  <button
                    type="button"
                    onClick={onBackupToDrive}
                    disabled={syncStatus === 'syncing' || syncStatus === 'restoring'}
                    className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg border border-neutral-800 bg-neutral-900 text-neutral-200 hover:bg-neutral-850 hover:text-white transition text-xs font-semibold disabled:opacity-50"
                  >
                    <RefreshCw size={12} className={`text-blue-400 ${syncStatus === 'syncing' ? 'animate-spin' : ''}`} />
                    <span>Backup to Cloud</span>
                  </button>

                  <button
                    type="button"
                    onClick={onRestoreFromDrive}
                    disabled={syncStatus === 'syncing' || syncStatus === 'restoring'}
                    className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg border border-neutral-800 bg-neutral-900 text-neutral-200 hover:bg-neutral-850 hover:text-white transition text-xs font-semibold disabled:opacity-50"
                  >
                    <RefreshCw size={12} className={`text-amber-400 ${syncStatus === 'restoring' ? 'animate-spin' : ''}`} />
                    <span>Restore from Cloud</span>
                  </button>
                </div>

                <button
                  type="button"
                  id="btn-profile-sync-sheets"
                  onClick={onSyncToGoogleSheets}
                  disabled={syncStatus === 'syncing' || syncStatus === 'restoring'}
                  className="flex items-center justify-center gap-1.5 w-full py-2 px-2.5 rounded-lg border border-emerald-900/60 bg-emerald-950/20 text-emerald-400 hover:bg-emerald-950/40 hover:text-emerald-300 transition text-xs font-semibold disabled:opacity-50 mt-1"
                >
                  <FileSpreadsheet size={13} className={syncStatus === 'syncing' ? 'animate-spin' : ''} />
                  <span>Sync to Google Sheets</span>
                </button>

                {/* Status indicator */}
                {syncStatus !== 'idle' && (
                  <div className={`p-2 rounded-lg border text-[10px] leading-relaxed flex items-start gap-1.5 ${
                    syncStatus === 'success' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' :
                    syncStatus === 'error' ? 'bg-rose-500/10 border-rose-500/20 text-rose-400' :
                    'bg-blue-500/10 border-blue-500/20 text-blue-400'
                  }`}>
                    {syncStatus === 'success' && <CheckCircle size={12} className="shrink-0 mt-0.5" />}
                    {syncStatus === 'error' && <AlertCircle size={12} className="shrink-0 mt-0.5" />}
                    {(syncStatus === 'syncing' || syncStatus === 'restoring') && <RefreshCw size={12} className="shrink-0 animate-spin mt-0.5" />}
                    <span>{syncMessage}</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* GOOGLE CALENDAR SYNC */}
          <div className="border-t border-neutral-800/80 pt-4 mt-2">
            <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Calendar size={14} className="text-blue-400" />
              Google Calendar Settings
            </label>
            <div className="bg-neutral-950/60 border border-neutral-800 rounded-xl p-3 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="text-left">
                  <span className="block text-[11px] font-bold text-white">Auto-Sync to Google Calendar</span>
                  <span className="block text-[9px] text-neutral-500 mt-0.5">Automatically add and update your shoot dates in your Google Calendar events.</span>
                </div>
                <label className="relative inline-flex items-center cursor-pointer shrink-0" id="label-toggle-auto-sync-calendar">
                  <input
                    type="checkbox"
                    id="toggle-auto-sync-calendar"
                    checked={autoSyncCalendar}
                    onChange={(e) => onChangeAutoSyncCalendar(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-neutral-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-neutral-400 after:border-neutral-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600 peer-checked:after:bg-white peer-checked:after:border-white"></div>
                </label>
              </div>

              {autoSyncCalendar && (
                <div className="pt-2.5 border-t border-neutral-800/80 flex items-center justify-between gap-2">
                  <span className="text-[9px] text-neutral-400">Need to sync existing bookings to your calendar?</span>
                  <button
                    type="button"
                    onClick={() => onChangeAutoSyncCalendar(true)}
                    className="flex items-center gap-1 py-1 px-2.5 rounded border border-neutral-700 bg-neutral-900 hover:bg-neutral-850 text-white transition text-[9px] font-semibold shrink-0"
                  >
                    <RefreshCw size={10} className="text-blue-400" />
                    <span>Sync Now</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* SUPPORT & FEEDBACK CHANNEL */}
          <div className="border-t border-neutral-800/80 pt-4 mt-2">
            <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <MessageSquare size={14} className="text-amber-500" />
              Support & Improvements
            </label>
            <div className="bg-neutral-950/60 border border-neutral-800 rounded-xl p-3 flex items-center justify-between gap-3">
              <div className="text-left">
                <span className="block text-[11px] font-bold text-white">Found a Bug or Want a Feature?</span>
                <span className="block text-[9px] text-neutral-500 mt-0.5">Submit diagnostic logs and workspace feedback directly.</span>
              </div>
              <button
                type="button"
                id="btn-open-feedback-from-profile"
                onClick={onOpenFeedback}
                className="flex items-center gap-1.5 py-1.5 px-2.5 rounded-lg border border-neutral-700 bg-neutral-900 hover:bg-neutral-850 text-white transition text-[10px] font-semibold shrink-0"
              >
                <MessageSquare size={11} className="text-amber-400" />
                <span>Submit Feedback</span>
              </button>
            </div>
          </div>

          {/* ACTIONS */}
          <div className="pt-4 space-y-2">
            <button
              id="btn-save-profile"
              type="submit"
              className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm shadow-lg shadow-blue-500/20 transition"
            >
              Save Profile Setup
            </button>
            <button
              id="btn-cancel-profile"
              type="button"
              onClick={onClose}
              className="w-full py-2 px-4 rounded-xl bg-neutral-900 border border-neutral-800 hover:bg-neutral-800 text-neutral-400 font-medium text-xs transition"
            >
              Back to Workspace
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
