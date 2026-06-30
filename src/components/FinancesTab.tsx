import React, { useState } from 'react';
import { Transaction, Project, Contact, CreatorProfile } from '../types';
import { ArrowUpRight, ArrowDownLeft, Plus, CreditCard, Check, ShieldAlert, Calendar, AlertCircle, RefreshCw, QrCode, Copy, CheckCircle2 } from 'lucide-react';

interface FinancesTabProps {
  transactions: Transaction[];
  projects: Project[];
  contacts: Contact[];
  profile: CreatorProfile;
  onAddTransaction: () => void;
  onUpdateStatus: (id: string, status: any) => void;
}

export default function FinancesTab({
  transactions,
  projects,
  contacts,
  profile,
  onAddTransaction,
  onUpdateStatus
}: FinancesTabProps) {
  // Segment state: 'invoices' (Money coming in) or 'payouts' (Money going to crew)
  const [activeSubTab, setActiveSubTab] = useState<'invoices' | 'payouts'>('invoices');
  
  // QR modal visualization helper
  const [activeUpiModal, setActiveUpiModal] = useState<Transaction | null>(null);
  const [copiedText, setCopiedText] = useState(false);

  const getProjectTitle = (projId: string) => {
    return projects.find(p => p.id === projId)?.title || 'General Event';
  };

  const getContactForUpi = (name?: string) => {
    if (!name) return null;
    return contacts.find(c => name.includes(c.name) || c.name.includes(name));
  };

  // List filter
  const invoices = transactions.filter(t => t.type === 'Income Invoice');
  const payouts = transactions.filter(t => t.type === 'Crew Expense Payout');

  // Sum calculations
  const totalInvoiced = invoices.reduce((sum, t) => sum + t.amount, 0);
  const totalCollected = invoices.filter(t => t.paymentStatus === 'Fully Paid').reduce((sum, t) => sum + t.amount, 0);
  const totalOwedToYou = invoices.filter(t => t.paymentStatus !== 'Fully Paid').reduce((sum, t) => sum + t.amount, 0);

  const totalCrewExpenses = payouts.reduce((sum, t) => sum + t.amount, 0);
  const totalExpensesPaid = payouts.filter(t => t.paymentStatus === 'Fully Paid').reduce((sum, t) => sum + t.amount, 0);
  const totalExpensesOwed = payouts.filter(t => t.paymentStatus !== 'Fully Paid').reduce((sum, t) => sum + t.amount, 0);

  // Generate UPI payment string
  const generateUpiString = (tx: Transaction) => {
    let payeeUpi = tx.recipientUpi || '';
    let payeeName = tx.recipientName || '';
    
    if (tx.type === 'Income Invoice') {
      // Invoices come TO Kabir Mehta, so recipient of funds is Kabir Mehta (Creator Profile)
      payeeUpi = profile.upiId;
      payeeName = profile.businessName || profile.name;
    } else {
      // Payouts go FROM Kabir to crew, so recipient is the hired crew
      if (!payeeUpi) {
        // Try to lookup contact to find customized UPI, or generate standard one
        const cMatch = getContactForUpi(tx.recipientName);
        if (cMatch) {
          payeeUpi = `${cMatch.name.toLowerCase().replace(/\s+/g, '')}@okaxis`;
          payeeName = cMatch.name;
        } else {
          payeeUpi = 'crewpayment@okaxis';
          payeeName = tx.recipientName || 'Hired Crew';
        }
      }
    }

    const encodedName = encodeURIComponent(payeeName);
    return `upi://pay?pa=${payeeUpi}&pn=${encodedName}&am=${tx.amount}&cu=INR&tn=${encodeURIComponent(getProjectTitle(tx.projectId))}`;
  };

  const handleUpiClick = (tx: Transaction) => {
    const upiString = generateUpiString(tx);
    // On mobile platforms, this opens standard UPI apps like GPay/Paytm immediately!
    window.location.href = upiString;
    // Also, trigger QR visualization modal so desktop/iframe viewers have a brilliant interactive preview fallback!
    setActiveUpiModal(tx);
  };

  const handleCopyUpiStr = (str: string) => {
    navigator.clipboard.writeText(str);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  const currentList = activeSubTab === 'invoices' ? invoices : payouts;

  return (
    <div id="finances-tab-container" className="space-y-6 animate-fade-in pb-12">
      
      {/* 1. FINANCIAL SUMMARY BAR */}
      <div id="financial-ledger-summary" className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 shadow-lg space-y-4">
        <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-wider">Financial Overview</h3>
        
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-neutral-950 p-3 rounded-xl border border-neutral-850">
            <span className="text-[9px] text-neutral-400 font-medium uppercase tracking-wider block">Total Invoiced</span>
            <span className="text-base font-bold text-white block mt-1">₹{totalInvoiced.toLocaleString('en-IN')}</span>
          </div>
          <div className="bg-neutral-950 p-3 rounded-xl border border-neutral-850">
            <span className="text-[9px] text-emerald-400 font-medium uppercase tracking-wider block">Collected</span>
            <span className="text-base font-bold text-emerald-400 block mt-1">₹{totalCollected.toLocaleString('en-IN')}</span>
          </div>
          <div className="bg-neutral-950 p-3 rounded-xl border border-neutral-850">
            <span className="text-[9px] text-amber-500 font-medium uppercase tracking-wider block">Outstanding</span>
            <span className="text-base font-bold text-amber-400 block mt-1">₹{totalOwedToYou.toLocaleString('en-IN')}</span>
          </div>
        </div>

        <div className="border-t border-neutral-800/80 pt-3 flex items-center justify-between text-xs text-neutral-400">
          <div className="flex items-center gap-2">
            <ArrowDownLeft size={14} className="text-red-400" />
            <span>Crew Expenses: <span className="text-white font-bold">₹{totalCrewExpenses.toLocaleString('en-IN')}</span></span>
          </div>
          <div className="flex items-center gap-1 bg-red-950/20 py-0.5 px-2 rounded-md border border-red-900/20">
            <span className="text-[10px] text-red-400 font-bold">₹{totalExpensesOwed.toLocaleString('en-IN')} pending payouts</span>
          </div>
        </div>
      </div>

      {/* 2. SUB-TABS: INVOICES vs CREW PAYOUTS */}
      <div id="finance-sub-tabs" className="grid grid-cols-2 gap-3 p-1.5 bg-neutral-900/90 rounded-xl border border-neutral-800">
        <button
          id="btn-subtab-invoices"
          onClick={() => setActiveSubTab('invoices')}
          className={`py-2 px-4 text-xs font-bold uppercase rounded-lg text-center transition flex items-center justify-center gap-2 ${
            activeSubTab === 'invoices'
              ? 'bg-[#1e293b] text-blue-400 border border-blue-900/40'
              : 'text-neutral-400 hover:text-neutral-200'
          }`}
        >
          <ArrowUpRight size={14} />
          <span>Invoices to Collect</span>
        </button>
        <button
          id="btn-subtab-payouts"
          onClick={() => setActiveSubTab('payouts')}
          className={`py-2 px-4 text-xs font-bold uppercase rounded-lg text-center transition flex items-center justify-center gap-2 ${
            activeSubTab === 'payouts'
              ? 'bg-[#27272a] text-amber-400 border border-amber-600/30'
              : 'text-neutral-400 hover:text-neutral-200'
          }`}
        >
          <ArrowDownLeft size={14} />
          <span>Crew Payouts</span>
        </button>
      </div>

      {/* 3. TRANSACTION LIST VIEW */}
      <div id="transactions-list-section" className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h4 className="text-xs font-bold text-neutral-400 uppercase tracking-wider">
            {activeSubTab === 'invoices' ? 'Receivable Income Invoices' : 'Payable Crew Expenses'}
          </h4>
          <button
            id="btn-add-transaction"
            onClick={onAddTransaction}
            className="text-[10px] bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 font-bold text-neutral-300 py-1 px-2.5 rounded-lg flex items-center gap-1 transition"
          >
            <Plus size={12} />
            <span>Custom Transaction</span>
          </button>
        </div>

        {currentList.length === 0 ? (
          <div className="p-8 text-center border border-dashed border-neutral-800 rounded-2xl bg-neutral-900/10">
            <CreditCard className="mx-auto text-neutral-600 mb-2" size={24} />
            <p className="text-xs text-neutral-400 italic">No transactions recorded under this filter.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {currentList.map(tx => {
              const isPaid = tx.paymentStatus === 'Fully Paid';
              const isDeposit = tx.paymentStatus === 'Deposit Paid';
              const projectTitle = getProjectTitle(tx.projectId);
              const upiStr = generateUpiString(tx);

              // Extract correct UPI ID and Name to display
              let payeeUpiStr = tx.recipientUpi || '';
              let payeeNameStr = tx.recipientName || '';
              if (tx.type === 'Income Invoice') {
                payeeUpiStr = profile.upiId;
                payeeNameStr = profile.businessName || profile.name;
              } else if (!payeeUpiStr) {
                const cMatch = getContactForUpi(tx.recipientName);
                payeeUpiStr = cMatch ? `${cMatch.name.toLowerCase().replace(/\s+/g, '')}@okaxis` : 'crewpayment@okaxis';
                payeeNameStr = tx.recipientName || 'Hired Crew';
              }

              return (
                <div
                  id={`transaction-card-${tx.id}`}
                  key={tx.id}
                  className="bg-neutral-900 border border-neutral-800/80 rounded-2xl p-4 transition hover:border-neutral-700/80 flex flex-col justify-between"
                >
                  <div className="flex justify-between items-start gap-3">
                    <div className="space-y-1">
                      <span className="text-[9px] font-bold text-neutral-400 bg-neutral-950 border border-neutral-850 px-2 py-0.5 rounded-md uppercase">
                        {tx.type === 'Income Invoice' ? 'Incoming Income' : 'Expense Outgo'}
                      </span>
                      <h5 className="font-bold text-white text-sm pt-1">
                        {projectTitle}
                      </h5>
                      <p className="text-[11px] text-neutral-400">
                        {tx.type === 'Income Invoice' ? 'From Client/Agency' : `To: ${tx.recipientName}`}
                      </p>
                    </div>

                    <div className="text-right">
                      <span className="text-base font-extrabold text-white block">
                        ₹{tx.amount.toLocaleString('en-IN')}
                      </span>
                      <span className="text-[9px] text-neutral-500 block mt-0.5">
                        Due {tx.dueDate}
                      </span>
                    </div>
                  </div>

                  {/* BOTTOM ACTION RAIL FOR STATUS RECONCILIATION & UPI PAYMENT */}
                  <div className="border-t border-neutral-800/60 pt-3.5 mt-3.5 flex flex-wrap items-center justify-between gap-3">
                    {/* Reconcile Buttons */}
                    <div className="flex gap-1.5 items-center bg-neutral-950 p-1 rounded-xl border border-neutral-850">
                      <button
                        onClick={() => onUpdateStatus(tx.id, 'Unpaid')}
                        className={`text-[9px] font-bold py-1 px-2 rounded-lg transition ${
                          tx.paymentStatus === 'Unpaid' 
                            ? 'bg-red-950/60 text-red-400 border border-red-900/30' 
                            : 'text-neutral-500 hover:text-neutral-400'
                        }`}
                      >
                        UNPAID
                      </button>
                      
                      {tx.type === 'Income Invoice' && (
                        <button
                          onClick={() => onUpdateStatus(tx.id, 'Deposit Paid')}
                          className={`text-[9px] font-bold py-1 px-2 rounded-lg transition ${
                            tx.paymentStatus === 'Deposit Paid' 
                              ? 'bg-blue-950/60 text-blue-400 border border-blue-900/30' 
                              : 'text-neutral-500 hover:text-neutral-400'
                          }`}
                        >
                          DEPOSIT
                        </button>
                      )}

                      <button
                        onClick={() => onUpdateStatus(tx.id, 'Fully Paid')}
                        className={`text-[9px] font-bold py-1 px-2 rounded-lg transition ${
                          tx.paymentStatus === 'Fully Paid' 
                            ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-900/30' 
                            : 'text-neutral-500 hover:text-neutral-400'
                        }`}
                      >
                        PAID
                      </button>
                    </div>

                    {/* Pay via UPI Action Button */}
                    {!isPaid && (
                      <button
                        id={`btn-upi-pay-${tx.id}`}
                        onClick={() => handleUpiClick(tx)}
                        className={`py-1.5 px-3 rounded-xl font-bold text-[10px] uppercase tracking-wider flex items-center gap-1.5 transition ${
                          tx.type === 'Income Invoice'
                            ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-md shadow-blue-600/10'
                            : 'bg-amber-500 hover:bg-amber-400 text-neutral-950 shadow-md shadow-amber-500/10'
                        }`}
                      >
                        <CreditCard size={11} />
                        <span>{tx.type === 'Income Invoice' ? 'Collect via UPI' : 'Pay via UPI/GPay'}</span>
                      </button>
                    )}

                    {isPaid && (
                      <div className="flex items-center gap-1 text-[10px] text-emerald-400 font-semibold bg-emerald-950/30 px-2 py-1 rounded-lg border border-emerald-900/40">
                        <Check size={12} />
                        <span>SETTLED</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* QRFallback / Clickable Link Modal for Iframe Preview/Desktop Context */}
      {activeUpiModal && (
        <div id="upi-qr-modal-overlay" className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 px-4 backdrop-blur-sm">
          <div id="upi-qr-modal" className="w-full max-w-sm bg-[#18181b] border border-neutral-800 rounded-2xl p-6 text-center shadow-2xl relative">
            <button
              id="btn-close-upi-modal"
              onClick={() => setActiveUpiModal(null)}
              className="absolute top-4 right-4 p-1 rounded-full bg-neutral-900 hover:bg-neutral-800 text-neutral-400 hover:text-white transition"
            >
              Close
            </button>

            <h3 className="text-base font-bold text-white mb-2">UPI Transaction Details</h3>
            <p className="text-xs text-neutral-400 mb-4">
              For {getProjectTitle(activeUpiModal.projectId)}
            </p>

            {/* Simulated High-Contrast QR Code for Indian Payments */}
            <div className="mx-auto w-40 h-40 bg-white p-3 rounded-xl flex flex-col items-center justify-center border border-neutral-800 shadow-inner relative group mb-4">
              {/* Modern Grid Representation of QR Code */}
              <div className="grid grid-cols-5 gap-1.5 w-full h-full opacity-90">
                {[...Array(25)].map((_, i) => (
                  <div
                    key={i}
                    className={`rounded-sm ${
                      (i % 3 === 0 || i % 7 === 0 || i < 5 || i > 20 || i % 5 === 0) && i !== 12
                        ? 'bg-neutral-950'
                        : 'bg-neutral-100'
                    }`}
                  />
                ))}
              </div>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="bg-neutral-950 text-white font-black text-[9px] py-1 px-1.5 rounded-md tracking-tighter border border-neutral-800 shadow">
                  BHIM UPI
                </span>
              </div>
            </div>

            {/* Payment fields summary */}
            <div className="bg-neutral-950 p-3.5 rounded-xl border border-neutral-850 text-xs text-left space-y-2 mb-4">
              <div className="flex justify-between">
                <span className="text-neutral-500">Receiver name:</span>
                <span className="font-bold text-white">
                  {activeUpiModal.type === 'Income Invoice' ? (profile.businessName || profile.name) : activeUpiModal.recipientName}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500">Receiver UPI ID:</span>
                <span className="font-bold text-blue-400 select-all">
                  {activeUpiModal.type === 'Income Invoice' ? profile.upiId : (activeUpiModal.recipientUpi || `${activeUpiModal.recipientName?.toLowerCase().replace(/\s+/g, '')}@okaxis`)}
                </span>
              </div>
              <div className="flex justify-between border-t border-neutral-800/80 pt-2 mt-1">
                <span className="text-neutral-400 font-bold">Amount:</span>
                <span className="font-extrabold text-emerald-400">₹{activeUpiModal.amount.toLocaleString('en-IN')}</span>
              </div>
            </div>

            {/* Direct Copy UPI Intent string button */}
            <div className="flex gap-2">
              <button
                onClick={() => handleCopyUpiStr(generateUpiString(activeUpiModal))}
                className="flex-1 py-2.5 px-3 bg-neutral-900 border border-neutral-800 hover:bg-neutral-800 text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition"
              >
                {copiedText ? (
                  <>
                    <CheckCircle2 size={13} className="text-emerald-400" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy size={13} />
                    <span>Copy UPI URL</span>
                  </>
                )}
              </button>

              <a
                href={generateUpiString(activeUpiModal)}
                className="flex-1 py-2.5 px-3 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition"
              >
                <span>Launch UPI App</span>
              </a>
            </div>
            
            <p className="text-[10px] text-neutral-500 mt-3.5 leading-snug">
              On mobile devices, tapping 'Launch UPI App' will open GPay, PhonePe, Paytm, or BHIM instantly with the preset fields prefilled!
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
