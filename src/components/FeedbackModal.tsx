import React, { useState, useEffect } from 'react';
import { X, MessageSquare, AlertTriangle, Lightbulb, Check, Clipboard, Trash2, Calendar, FileText, Send, Paperclip } from 'lucide-react';

interface FeedbackItem {
  id: string;
  category: 'bug' | 'feature' | 'improvement' | 'other';
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  stepsToReproduce?: string;
  expectedBehavior?: string;
  email?: string;
  attachmentName?: string;
  submittedAt: string;
  status: 'Pending' | 'Investigating' | 'In Progress' | 'Resolved';
}

interface FeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  userEmail?: string;
}

export default function FeedbackModal({ isOpen, onClose, userEmail = '' }: FeedbackModalProps) {
  const [feedbacks, setFeedbacks] = useState<FeedbackItem[]>([]);
  const [category, setCategory] = useState<'bug' | 'feature' | 'improvement' | 'other'>('bug');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [severity, setSeverity] = useState<'low' | 'medium' | 'high' | 'critical'>('medium');
  const [stepsToReproduce, setStepsToReproduce] = useState('');
  const [expectedBehavior, setExpectedBehavior] = useState('');
  const [email, setEmail] = useState('');
  const [attachmentName, setAttachmentName] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const [activeTab, setActiveTab] = useState<'submit' | 'history'>('submit');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  // Load existing feedbacks on mount
  useEffect(() => {
    const stored = localStorage.getItem('ff_feedbacks');
    if (stored) {
      try {
        setFeedbacks(JSON.parse(stored));
      } catch (err) {
        console.error('Error loading feedbacks:', err);
      }
    }
  }, []);

  // Update email input when userEmail changes
  useEffect(() => {
    if (userEmail) {
      setEmail(userEmail);
    }
  }, [userEmail, isOpen]);

  if (!isOpen) return null;

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setAttachmentName(e.dataTransfer.files[0].name);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setAttachmentName(e.target.files[0].name);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      alert('Please fill out all required fields.');
      return;
    }

    setIsSubmitting(true);

    setTimeout(() => {
      const newFeedback: FeedbackItem = {
        id: 'FB-' + Math.random().toString(36).substr(2, 9).toUpperCase(),
        category,
        title,
        description,
        severity,
        stepsToReproduce: category === 'bug' ? stepsToReproduce : undefined,
        expectedBehavior: category === 'bug' ? expectedBehavior : undefined,
        email: email || undefined,
        attachmentName: attachmentName || undefined,
        submittedAt: new Date().toISOString(),
        status: 'Pending',
      };

      const updated = [newFeedback, ...feedbacks];
      setFeedbacks(updated);
      localStorage.setItem('ff_feedbacks', JSON.stringify(updated));

      setIsSubmitting(false);
      setShowSuccess(true);
      
      // Reset form
      setTitle('');
      setDescription('');
      setStepsToReproduce('');
      setExpectedBehavior('');
      setAttachmentName('');
      
      setTimeout(() => {
        setShowSuccess(false);
        setActiveTab('history');
      }, 1500);
    }, 800);
  };

  const handleDeleteFeedback = (id: string) => {
    const confirmDelete = window.confirm('Are you sure you want to delete this feedback log?');
    if (!confirmDelete) return;

    const updated = feedbacks.filter(fb => fb.id !== id);
    setFeedbacks(updated);
    localStorage.setItem('ff_feedbacks', JSON.stringify(updated));
  };

  const getCategoryBadge = (cat: string) => {
    switch (cat) {
      case 'bug':
        return (
          <span className="inline-flex items-center gap-1 py-0.5 px-2 rounded-full text-[10px] font-bold uppercase tracking-wider bg-red-500/15 text-red-400 border border-red-500/25">
            <AlertTriangle size={10} /> Bug Report
          </span>
        );
      case 'feature':
        return (
          <span className="inline-flex items-center gap-1 py-0.5 px-2 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blue-500/15 text-blue-400 border border-blue-500/25">
            <Lightbulb size={10} /> Feature Request
          </span>
        );
      case 'improvement':
        return (
          <span className="inline-flex items-center gap-1 py-0.5 px-2 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
            <Check size={10} /> Improvement
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 py-0.5 px-2 rounded-full text-[10px] font-bold uppercase tracking-wider bg-neutral-500/15 text-neutral-400 border border-neutral-500/25">
            <MessageSquare size={10} /> Other Support
          </span>
        );
    }
  };

  const getSeverityBadge = (sev: string) => {
    switch (sev) {
      case 'critical':
        return <span className="text-[10px] font-bold text-red-500">🔴 Critical</span>;
      case 'high':
        return <span className="text-[10px] font-bold text-amber-500">🟠 High</span>;
      case 'medium':
        return <span className="text-[10px] font-bold text-blue-400">🔵 Medium</span>;
      default:
        return <span className="text-[10px] font-bold text-neutral-400">🟢 Low</span>;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Resolved':
        return <span className="bg-emerald-500/15 border border-emerald-500/20 text-emerald-400 text-[10px] font-medium py-0.5 px-2 rounded-full">Resolved</span>;
      case 'In Progress':
        return <span className="bg-blue-500/15 border border-blue-500/20 text-blue-400 text-[10px] font-medium py-0.5 px-2 rounded-full animate-pulse">In Progress</span>;
      case 'Investigating':
        return <span className="bg-amber-500/15 border border-amber-500/20 text-amber-400 text-[10px] font-medium py-0.5 px-2 rounded-full">Investigating</span>;
      default:
        return <span className="bg-neutral-850 border border-neutral-700 text-neutral-400 text-[10px] font-medium py-0.5 px-2 rounded-full">Submitted</span>;
    }
  };

  return (
    <div id="feedback-modal-overlay" className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 px-4 backdrop-blur-md overflow-y-auto">
      <div id="feedback-modal" className="w-full max-w-xl bg-[#121214] border border-neutral-800 rounded-2xl text-neutral-100 shadow-2xl relative my-8 flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-6 border-b border-neutral-800/80 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-gradient-to-br from-blue-500/10 to-indigo-500/10 border border-blue-500/20 text-blue-400">
              <MessageSquare size={18} />
            </div>
            <div>
              <h2 id="feedback-modal-title" className="text-lg font-bold tracking-tight text-white">
                Feedback & Support Portal
              </h2>
              <p className="text-[11px] text-neutral-400 mt-0.5">Submit bug reports, feature requests, or workspace suggestions</p>
            </div>
          </div>
          <button 
            id="btn-close-feedback-modal"
            onClick={onClose}
            className="p-1.5 rounded-full bg-neutral-900 border border-neutral-800 hover:bg-neutral-850 text-neutral-400 hover:text-white transition"
          >
            <X size={18} />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="px-6 pt-3 flex border-b border-neutral-850">
          <button
            id="tab-feedback-submit"
            type="button"
            onClick={() => setActiveTab('submit')}
            className={`pb-3 text-xs font-semibold px-4 relative transition duration-150 ${
              activeTab === 'submit' ? 'text-blue-400' : 'text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <span>Submit Feedback</span>
            {activeTab === 'submit' && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500 rounded-t-full" />
            )}
          </button>
          <button
            id="tab-feedback-history"
            type="button"
            onClick={() => setActiveTab('history')}
            className={`pb-3 text-xs font-semibold px-4 relative transition duration-150 flex items-center gap-1.5 ${
              activeTab === 'history' ? 'text-blue-400' : 'text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <span>My Submitted Logs</span>
            {feedbacks.length > 0 && (
              <span className="py-0.5 px-1.5 rounded-full bg-neutral-800 border border-neutral-700 text-neutral-300 text-[9px] font-bold">
                {feedbacks.length}
              </span>
            )}
            {activeTab === 'history' && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500 rounded-t-full" />
            )}
          </button>
        </div>

        {/* Modal Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'submit' ? (
            showSuccess ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mb-4">
                  <Check size={24} className="animate-bounce" />
                </div>
                <h3 className="text-sm font-bold text-white">Feedback Logged Successfully!</h3>
                <p className="text-xs text-neutral-400 mt-1 max-w-sm">
                  Thank you for helping us make Focus Flow better. Your report has been cataloged in local storage.
                </p>
              </div>
            ) : (
              <form id="feedback-submit-form" onSubmit={handleSubmit} className="space-y-4">
                {/* Category Selection */}
                <div>
                  <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">
                    Feedback Category
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { id: 'bug', label: 'Bug Report', icon: AlertTriangle, color: 'text-red-400 border-red-500/10 bg-red-500/5' },
                      { id: 'feature', label: 'Feature Request', icon: Lightbulb, color: 'text-blue-400 border-blue-500/10 bg-blue-500/5' },
                      { id: 'improvement', label: 'Improvement', icon: Check, color: 'text-emerald-400 border-emerald-500/10 bg-emerald-500/5' },
                      { id: 'other', label: 'Other Support', icon: MessageSquare, color: 'text-neutral-400 border-neutral-500/10 bg-neutral-500/5' }
                    ].map(item => {
                      const Icon = item.icon;
                      const isSelected = category === item.id;
                      return (
                        <button
                          key={item.id}
                          id={`feedback-cat-${item.id}`}
                          type="button"
                          onClick={() => setCategory(item.id as any)}
                          className={`p-2.5 rounded-xl border flex flex-col items-center text-center gap-1.5 transition ${
                            isSelected
                              ? 'border-blue-500 bg-blue-500/10 text-blue-400'
                              : 'border-neutral-800 bg-neutral-900/50 text-neutral-400 hover:bg-neutral-850'
                          }`}
                        >
                          <Icon size={16} />
                          <span className="text-[10px] font-bold">{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Severity/Priority (Conditional to Bug/Feature) */}
                <div>
                  <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-1.5">
                    {category === 'bug' ? 'Severity Impact' : 'Suggested Priority'}
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { id: 'low', label: '🟢 Low', desc: 'Cosmetic / Minor' },
                      { id: 'medium', label: '🔵 Medium', desc: 'Standard usage' },
                      { id: 'high', label: '🟠 High', desc: 'Blocks workflows' },
                      { id: 'critical', label: '🔴 Critical', desc: 'Crashes / Data Loss' }
                    ].map(item => (
                      <button
                        key={item.id}
                        id={`feedback-sev-${item.id}`}
                        type="button"
                        onClick={() => setSeverity(item.id as any)}
                        className={`p-2 rounded-xl border flex flex-col items-center justify-center text-center transition ${
                          severity === item.id
                            ? 'border-blue-500 bg-blue-500/10'
                            : 'border-neutral-800 bg-neutral-900/50 hover:bg-neutral-850'
                        }`}
                      >
                        <span className="text-[11px] font-semibold text-neutral-200">{item.label}</span>
                        <span className="text-[8px] text-neutral-500 mt-0.5">{item.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Title */}
                <div>
                  <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-1">
                    Subject / Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="feedback-input-title"
                    type="text"
                    required
                    placeholder={category === 'bug' ? 'e.g. UPI Invoice creation crashes when UPI ID is empty' : 'e.g. Add Google Calendar automatic scheduling'}
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-blue-500 transition"
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-1">
                    Detailed Description <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    id="feedback-input-desc"
                    required
                    rows={3}
                    placeholder="Provide as much context, details, and ideas as possible to help us investigate or scope..."
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-blue-500 transition resize-none"
                  />
                </div>

                {/* Conditional fields for Bugs */}
                {category === 'bug' && (
                  <div className="grid grid-cols-2 gap-3 p-3 bg-neutral-950/60 border border-neutral-850 rounded-xl">
                    <div>
                      <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1 flex items-center gap-1">
                        <Clipboard size={11} className="text-neutral-500" />
                        Steps to reproduce
                      </label>
                      <textarea
                        id="feedback-input-steps"
                        rows={3}
                        placeholder="1. Go to Ledger&#10;2. Click New Transaction&#10;3. Leave receiver name blank"
                        value={stepsToReproduce}
                        onChange={e => setStepsToReproduce(e.target.value)}
                        className="w-full bg-neutral-900 border border-neutral-800 rounded-lg p-2 text-[11px] text-white focus:outline-none focus:border-blue-500 transition resize-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1 flex items-center gap-1">
                        <FileText size={11} className="text-neutral-500" />
                        Expected Behavior
                      </label>
                      <textarea
                        id="feedback-input-expected"
                        rows={3}
                        placeholder="The invoice should save successfully with a default 'Unassigned Recipient' label."
                        value={expectedBehavior}
                        onChange={e => setExpectedBehavior(e.target.value)}
                        className="w-full bg-neutral-900 border border-neutral-800 rounded-lg p-2 text-[11px] text-white focus:outline-none focus:border-blue-500 transition resize-none"
                      />
                    </div>
                  </div>
                )}

                {/* Attachment simulation (Drag & Drop) */}
                <div>
                  <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-1">
                    Attach Screenshot or Logs
                  </label>
                  <div
                    id="feedback-drag-zone"
                    onDragEnter={handleDrag}
                    onDragOver={handleDrag}
                    onDragLeave={handleDrag}
                    onDrop={handleDrop}
                    className={`border border-dashed rounded-xl p-4 flex flex-col items-center justify-center gap-1.5 cursor-pointer transition ${
                      dragActive
                        ? 'border-blue-500 bg-blue-500/5'
                        : attachmentName
                        ? 'border-emerald-500/40 bg-emerald-500/5'
                        : 'border-neutral-800 hover:border-neutral-700 bg-neutral-900/30'
                    }`}
                  >
                    <input
                      id="feedback-file-upload"
                      type="file"
                      className="hidden"
                      onChange={handleFileChange}
                      accept="image/*,.log,.txt,.json"
                    />
                    <label htmlFor="feedback-file-upload" className="w-full text-center cursor-pointer">
                      <Paperclip size={16} className={`mx-auto ${attachmentName ? 'text-emerald-400' : 'text-neutral-500'}`} />
                      <p className="text-[11px] font-bold text-neutral-300 mt-1">
                        {attachmentName ? 'Selected File:' : 'Drag & drop your screenshot or browse'}
                      </p>
                      <p className={`text-[9px] mt-0.5 ${attachmentName ? 'text-emerald-400' : 'text-neutral-500'}`}>
                        {attachmentName ? attachmentName : 'Supports images, text logs, or JSON configurations up to 5MB'}
                      </p>
                    </label>
                  </div>
                </div>

                {/* Email Address (optional confirmation contact) */}
                <div>
                  <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-1">
                    Your Contact Email (For updates)
                  </label>
                  <input
                    id="feedback-input-contact-email"
                    type="email"
                    placeholder="e.g. manish.sk76@gmail.com"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-blue-500 transition"
                  />
                </div>

                {/* Submit button */}
                <div className="pt-2">
                  <button
                    id="btn-submit-feedback"
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs shadow-lg shadow-blue-500/20 transition flex items-center justify-center gap-2 active:scale-[0.99] disabled:opacity-50"
                  >
                    <Send size={13} className={isSubmitting ? 'animate-pulse' : ''} />
                    <span>{isSubmitting ? 'Transmitting Report...' : 'Transmit Feedback Report'}</span>
                  </button>
                </div>
              </form>
            )
          ) : (
            /* History Tab */
            <div className="space-y-4">
              {feedbacks.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center text-neutral-500">
                  <MessageSquare size={32} className="opacity-20 mb-2" />
                  <p className="text-xs font-medium">No feedback items logged yet.</p>
                  <p className="text-[10px] mt-0.5">Your submitted reports and feature suggestions will appear here.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {feedbacks.map(fb => (
                    <div
                      key={fb.id}
                      id={`feedback-log-${fb.id}`}
                      className="p-4 bg-neutral-950/60 border border-neutral-850 rounded-xl relative flex flex-col gap-2.5 hover:border-neutral-800 transition"
                    >
                      {/* Top Header */}
                      <div className="flex items-start justify-between">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[9px] font-mono font-bold text-neutral-500">{fb.id}</span>
                          {getCategoryBadge(fb.category)}
                          {getSeverityBadge(fb.severity)}
                        </div>
                        <div className="flex items-center gap-2">
                          {getStatusBadge(fb.status)}
                          <button
                            id={`btn-delete-feedback-${fb.id}`}
                            type="button"
                            onClick={() => handleDeleteFeedback(fb.id)}
                            className="p-1 rounded bg-neutral-900 border border-neutral-800 hover:bg-red-500/10 hover:border-red-500/20 text-neutral-400 hover:text-red-400 transition"
                            title="Delete this record"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>

                      {/* Content */}
                      <div>
                        <h4 className="text-xs font-bold text-white leading-snug">{fb.title}</h4>
                        <p className="text-[11px] text-neutral-400 mt-1 leading-relaxed whitespace-pre-wrap">{fb.description}</p>
                      </div>

                      {/* Conditional blocks */}
                      {(fb.stepsToReproduce || fb.expectedBehavior) && (
                        <div className="grid grid-cols-2 gap-2.5 p-2 bg-neutral-900/60 border border-neutral-850 rounded-lg text-[10px]">
                          {fb.stepsToReproduce && (
                            <div>
                              <span className="font-bold text-neutral-400 block mb-0.5">Steps:</span>
                              <span className="text-neutral-500 whitespace-pre-wrap">{fb.stepsToReproduce}</span>
                            </div>
                          )}
                          {fb.expectedBehavior && (
                            <div>
                              <span className="font-bold text-neutral-400 block mb-0.5">Expected:</span>
                              <span className="text-neutral-500 whitespace-pre-wrap">{fb.expectedBehavior}</span>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Attachment file */}
                      {fb.attachmentName && (
                        <div className="flex items-center gap-1.5 text-[9px] text-emerald-400 bg-emerald-500/5 border border-emerald-500/10 rounded px-2 py-1 max-w-fit">
                          <Paperclip size={10} />
                          <span>Attached: {fb.attachmentName}</span>
                        </div>
                      )}

                      {/* Footer Info */}
                      <div className="flex items-center justify-between text-[9px] text-neutral-500 border-t border-neutral-900/80 pt-2 mt-1">
                        <div className="flex items-center gap-1">
                          <Calendar size={10} />
                          <span>{new Date(fb.submittedAt).toLocaleDateString()} at {new Date(fb.submittedAt).toLocaleTimeString()}</span>
                        </div>
                        {fb.email && (
                          <div className="flex items-center gap-1 truncate max-w-[150px]">
                            <span>Contact: {fb.email}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-neutral-950 border-t border-neutral-850 rounded-b-2xl flex items-center justify-between text-[10px] text-neutral-500">
          <span>Client-Side Sync Status: <span className="text-emerald-400">Offline-Persistent</span></span>
          <span>Version 1.2.0</span>
        </div>
      </div>
    </div>
  );
}
