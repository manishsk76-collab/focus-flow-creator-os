import React, { useState, useEffect } from 'react';
import { Transaction, Project, Contact, TransactionType, PaymentStatus } from '../types';
import { X, DollarSign, Calendar, User, CreditCard } from 'lucide-react';

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  projects: Project[];
  contacts: Contact[];
  onSave: (tx: Transaction) => void;
}

export default function TransactionModal({
  isOpen,
  onClose,
  projects,
  contacts,
  onSave
}: TransactionModalProps) {
  const [type, setType] = useState<TransactionType>('Income Invoice');
  const [amount, setAmount] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>('Unpaid');
  const [projectId, setProjectId] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [recipientUpi, setRecipientUpi] = useState('');

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    setAmount('');
    setDueDate(today);
    setPaymentStatus('Unpaid');
    setProjectId('general_non_project');
    setRecipientName('');
    setRecipientUpi('');
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !dueDate) {
      alert('Amount and Due Date are required.');
      return;
    }

    onSave({
      id: `tx_${Date.now()}`,
      type,
      amount: parseFloat(amount),
      dueDate,
      paymentStatus,
      projectId: projectId || 'general_non_project',
      recipientName: recipientName || undefined,
      recipientUpi: recipientUpi || undefined
    });
  };

  return (
    <div id="tx-modal-overlay" className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 px-4 backdrop-blur-sm overflow-y-auto">
      <div id="tx-modal" className="w-full max-w-md bg-[#18181b] border border-neutral-800 rounded-2xl p-6 text-neutral-100 shadow-2xl relative my-8">
        <button 
          id="btn-close-tx-modal"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full bg-neutral-900 border border-neutral-800 hover:bg-neutral-800 text-neutral-400 transition"
        >
          <X size={18} />
        </button>

        <h2 id="tx-modal-title" className="text-xl font-bold tracking-tight text-white mb-6">
          Log Custom Transaction
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-1">
              Transaction Type
            </label>
            <select
              id="tx-select-type"
              value={type}
              onChange={e => setType(e.target.value as TransactionType)}
              className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500 transition"
            >
              <option value="Income Invoice">Income Invoice (Money Coming In)</option>
              <option value="Crew Expense Payout">Crew Expense Payout (Money Paid to Team)</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-1">
                Amount (INR)
              </label>
              <div className="relative">
                <input
                  id="tx-input-amount"
                  type="number"
                  required
                  placeholder="e.g. 15000"
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  className="w-full bg-neutral-900 border border-neutral-800 rounded-xl pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500 transition"
                />
                <div className="absolute left-3.5 top-3 text-sm font-semibold text-neutral-500">₹</div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-1">
                Due Date
              </label>
              <div className="relative">
                <input
                  id="tx-input-duedate"
                  type="date"
                  required
                  value={dueDate}
                  onChange={e => setDueDate(e.target.value)}
                  className="w-full bg-neutral-900 border border-neutral-800 rounded-xl pl-10 pr-3 py-3 text-sm text-white focus:outline-none focus:border-blue-500 transition"
                />
                <Calendar size={15} className="absolute left-3.5 top-3.5 text-neutral-500" />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-1">
              Associate with Project
            </label>
            <select
              id="tx-select-project"
              value={projectId}
              onChange={e => setProjectId(e.target.value)}
              className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500 transition"
            >
              <option value="general_non_project">-- General / No Specific Project --</option>
              {projects.map(p => (
                <option key={p.id} value={p.id}>{p.title}</option>
              ))}
            </select>
          </div>

          {/* If Crew Expense Payout, ask for name and UPI */}
          {type === 'Crew Expense Payout' ? (
            <div className="space-y-4 pt-2 border-t border-neutral-800">
              <div>
                <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-1">
                  Recipient Name / Freelancer Name
                </label>
                <div className="relative">
                  <input
                    id="tx-input-recipient"
                    type="text"
                    placeholder="e.g. Arjun Nair"
                    value={recipientName}
                    onChange={e => setRecipientName(e.target.value)}
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500 transition"
                  />
                  <User size={15} className="absolute left-3.5 top-3.5 text-neutral-500" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-1">
                  Recipient UPI ID
                </label>
                <div className="relative">
                  <input
                    id="tx-input-recipientupi"
                    type="text"
                    placeholder="e.g. arjun@okaxis"
                    value={recipientUpi}
                    onChange={e => setRecipientUpi(e.target.value)}
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500 transition"
                  />
                  <CreditCard size={15} className="absolute left-3.5 top-3.5 text-neutral-500" />
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4 pt-2 border-t border-neutral-800">
              <div>
                <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-1">
                  Client / Payee Name (Optional)
                </label>
                <div className="relative">
                  <input
                    id="tx-input-clientname"
                    type="text"
                    placeholder="e.g. Sparks Agency"
                    value={recipientName}
                    onChange={e => setRecipientName(e.target.value)}
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500 transition"
                  />
                  <User size={15} className="absolute left-3.5 top-3.5 text-neutral-500" />
                </div>
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-1">
              Initial Payment Status
            </label>
            <select
              id="tx-select-status"
              value={paymentStatus}
              onChange={e => setPaymentStatus(e.target.value as PaymentStatus)}
              className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500 transition"
            >
              <option value="Unpaid">Unpaid</option>
              <option value="Deposit Paid">Deposit Paid</option>
              <option value="Fully Paid">Fully Paid</option>
            </select>
          </div>

          {/* ACTIONS */}
          <div className="pt-4">
            <button
              id="btn-save-transaction"
              type="submit"
              className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-medium text-sm shadow-lg shadow-blue-500/20 transition"
            >
              Log Transaction
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
