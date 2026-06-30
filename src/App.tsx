/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { CreatorProfile, Contact, Project, Transaction, PaymentStatus } from './types';
import {
  INITIAL_PROFILE,
  INITIAL_CONTACTS,
  INITIAL_PROJECTS,
  INITIAL_TRANSACTIONS
} from './data';

// Component Imports
import DashboardTab from './components/DashboardTab';
import ScheduleTab from './components/ScheduleTab';
import CrmTab from './components/CrmTab';
import FinancesTab from './components/FinancesTab';

// Modal Imports
import ProjectModal from './components/ProjectModal';
import ContactModal from './components/ContactModal';
import ProfileModal from './components/ProfileModal';
import TransactionModal from './components/TransactionModal';
import FeedbackModal from './components/FeedbackModal';
import NotificationBell from './components/NotificationBell';

// Google Sync Imports
import {
  initAuth,
  googleSignIn,
  googleSignOut,
  backupToDrive,
  restoreFromDrive,
  syncToGoogleSheets,
  createProjectDoc,
  syncEventsToCalendar
} from './lib/googleSync';

// Firebase Firestore Imports
import {
  saveProfileToFirestore,
  saveContactToFirestore,
  deleteContactFromFirestore,
  saveProjectToFirestore,
  deleteProjectFromFirestore,
  saveTransactionToFirestore,
  deleteTransactionFromFirestore,
  subscribeToUserData,
  syncLocalDataToFirestore,
  checkHasCloudData
} from './lib/firebaseService';


// Lucide Icons
import {
  LayoutDashboard,
  CalendarDays,
  Contact2,
  Wallet,
  Settings,
  Plus,
  Briefcase,
  Layers,
  UserCheck,
  Search,
  X,
  FileSpreadsheet
} from 'lucide-react';

export default function App() {
  // ----------------------------------------------------
  // 1. STATE INITIALIZATION (OFFLINE-FIRST LOCAL STORAGE)
  // ----------------------------------------------------
  const [profile, setProfile] = useState<CreatorProfile>(() => {
    const saved = localStorage.getItem('ff_profile');
    return saved ? JSON.parse(saved) : INITIAL_PROFILE;
  });

  const [contacts, setContacts] = useState<Contact[]>(() => {
    const saved = localStorage.getItem('ff_contacts');
    return saved ? JSON.parse(saved) : INITIAL_CONTACTS;
  });

  const [projects, setProjects] = useState<Project[]>(() => {
    const saved = localStorage.getItem('ff_projects');
    return saved ? JSON.parse(saved) : INITIAL_PROJECTS;
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('ff_transactions');
    return saved ? JSON.parse(saved) : INITIAL_TRANSACTIONS;
  });

  // Active Bottom Navigation Tab: 'dashboard' | 'schedule' | 'crm' | 'finances'
  const [activeTab, setActiveTab] = useState<'dashboard' | 'schedule' | 'crm' | 'finances'>('dashboard');

  // Interactive Brand Logo selection state (Default is the default)
  const [selectedLogo, setSelectedLogo] = useState<'default' | 'custom'>(() => {
    const saved = localStorage.getItem('ff_selected_logo');
    if (saved === 'custom') return 'custom';
    return 'default';
  });

  const [customLogoUrl, setCustomLogoUrl] = useState<string>(() => {
    return localStorage.getItem('ff_custom_logo_url') || '';
  });

  const [autoSyncCalendar, setAutoSyncCalendar] = useState<boolean>(() => {
    return localStorage.getItem('ff_auto_sync_calendar') !== 'false';
  });

  useEffect(() => {
    localStorage.setItem('ff_selected_logo', selectedLogo);
  }, [selectedLogo]);

  useEffect(() => {
    localStorage.setItem('ff_custom_logo_url', customLogoUrl);
  }, [customLogoUrl]);

  useEffect(() => {
    localStorage.setItem('ff_auto_sync_calendar', String(autoSyncCalendar));
  }, [autoSyncCalendar]);

  // Google Auth & Sync States
  const [googleUser, setGoogleUser] = useState<any>(null);
  const [googleAccessToken, setGoogleAccessToken] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'restoring' | 'success' | 'error'>('idle');
  const [syncMessage, setSyncMessage] = useState<string>('');

  useEffect(() => {
    // Listen for Google Auth changes (if session can be re-established)
    const unsubscribe = initAuth(
      (user, token) => {
        setGoogleUser(user);
        setGoogleAccessToken(token);
        setSyncStatus('success');
        setSyncMessage(`Connected as ${user.email}`);
      },
      () => {
        setGoogleUser(null);
        setGoogleAccessToken(null);
      }
    );
    return () => unsubscribe();
  }, []);

  // Real-time Firestore Sync Effect
  useEffect(() => {
    if (!googleUser) return;

    let isSubscribed = true;
    let unsubscribeFirestore: (() => void) | null = null;

    const setupFirestore = async () => {
      try {
        const hasCloudData = await checkHasCloudData(googleUser.uid);
        if (!hasCloudData) {
          console.log("No cloud data found. Triggering first-time local-to-cloud migration.");
          await syncLocalDataToFirestore(googleUser.uid, {
            profile,
            contacts,
            projects,
            transactions
          });
        }

        if (!isSubscribed) return;

        // Subscribe to real-time updates
        unsubscribeFirestore = subscribeToUserData(googleUser.uid, {
          onProfile: (cloudProfile) => {
            if (cloudProfile && isSubscribed) setProfile(cloudProfile);
          },
          onContacts: (cloudContacts) => {
            if (cloudContacts && isSubscribed) setContacts(cloudContacts);
          },
          onProjects: (cloudProjects) => {
            if (cloudProjects && isSubscribed) setProjects(cloudProjects);
          },
          onTransactions: (cloudTransactions) => {
            if (cloudTransactions && isSubscribed) setTransactions(cloudTransactions);
          }
        });
      } catch (err) {
        console.error("Error setting up Firestore synchronization:", err);
      }
    };

    setupFirestore();

    return () => {
      isSubscribed = false;
      if (unsubscribeFirestore) unsubscribeFirestore();
    };
  }, [googleUser]);

  const handleGoogleSignIn = async () => {
    setSyncStatus('syncing');
    setSyncMessage('Signing in with Google...');
    try {
      const result = await googleSignIn();
      if (result) {
        setGoogleUser(result.user);
        setGoogleAccessToken(result.accessToken);
        setSyncStatus('success');
        setSyncMessage(`Successfully connected as ${result.user.email}`);
      }
    } catch (err: any) {
      console.error(err);
      setSyncStatus('error');
      const errMsg = err.message || '';
      if (errMsg.includes('popup-closed-by-user')) {
        setSyncMessage('The sign-in popup was closed before completion. Please try again and complete the login.');
      } else if (errMsg.includes('popup-blocked')) {
        setSyncMessage('The sign-in popup was blocked by your browser. Please allow popups for this site and try again.');
      } else {
        setSyncMessage(errMsg || 'Google authentication failed.');
      }
    }
  };

  const handleGoogleSignOut = async () => {
    try {
      await googleSignOut();
      setGoogleUser(null);
      setGoogleAccessToken(null);
      setSyncStatus('idle');
      setSyncMessage('');
    } catch (err: any) {
      console.error(err);
    }
  };

  const handleBackupToDrive = async () => {
    if (!googleAccessToken) {
      setSyncStatus('error');
      setSyncMessage('Access token is missing. Please sign in again.');
      return;
    }
    setSyncStatus('syncing');
    setSyncMessage('Uploading backup to Google Drive...');
    try {
      const backupData = {
        profile,
        contacts,
        projects,
        transactions,
        selectedLogo,
        customLogoUrl,
        backupTime: new Date().toISOString()
      };
      await backupToDrive(googleAccessToken, backupData);
      setSyncStatus('success');
      setSyncMessage(`Backup saved successfully at ${new Date().toLocaleTimeString()}!`);
    } catch (err: any) {
      console.error(err);
      setSyncStatus('error');
      setSyncMessage(err.message || 'Failed to upload backup to Drive.');
    }
  };

  const handleRestoreFromDrive = async () => {
    if (!googleAccessToken) {
      setSyncStatus('error');
      setSyncMessage('Access token is missing. Please sign in again.');
      return;
    }

    const confirmRestore = window.confirm(
      'Are you sure you want to restore from Google Drive? This will overwrite ALL your current projects, clients, transactions, and settings on this device.'
    );
    if (!confirmRestore) return;

    setSyncStatus('restoring');
    setSyncMessage('Downloading backup file...');
    try {
      const restored = await restoreFromDrive(googleAccessToken);
      if (restored) {
        if (restored.profile) setProfile(restored.profile);
        if (restored.contacts) setContacts(restored.contacts);
        if (restored.projects) setProjects(restored.projects);
        if (restored.transactions) setTransactions(restored.transactions);
        if (restored.selectedLogo) setSelectedLogo(restored.selectedLogo as any);
        if (restored.customLogoUrl) setCustomLogoUrl(restored.customLogoUrl);
        
        if (googleUser) {
          await syncLocalDataToFirestore(googleUser.uid, {
            profile: restored.profile || profile,
            contacts: restored.contacts || contacts,
            projects: restored.projects || projects,
            transactions: restored.transactions || transactions
          }).catch(err => console.error("Error syncing restored data to Firestore:", err));
        }

        setSyncStatus('success');
        setSyncMessage('Workspace restored and synchronized successfully!');
      } else {
        setSyncStatus('error');
        setSyncMessage('No existing backup file found in Google Drive.');
      }
    } catch (err: any) {
      console.error(err);
      setSyncStatus('error');
      setSyncMessage(err.message || 'Failed to restore backup from Drive.');
    }
  };

  // Google Sheets & Docs States
  const [isGeneratingDoc, setIsGeneratingDoc] = useState(false);
  const [generatedDocUrl, setGeneratedDocUrl] = useState<string | null>(null);

  const handleSyncToGoogleSheets = async () => {
    let token = googleAccessToken;
    if (!token) {
      const confirmAuth = window.confirm(
        'Connect your Google Account to sync all your clients, bookings, and financial ledger data neatly into a Google Sheets Spreadsheet?'
      );
      if (!confirmAuth) return;

      setSyncStatus('syncing');
      setSyncMessage('Signing in with Google...');
      try {
        const result = await googleSignIn();
        if (result) {
          setGoogleUser(result.user);
          setGoogleAccessToken(result.accessToken);
          token = result.accessToken;
        } else {
          return;
        }
      } catch (err: any) {
        console.error(err);
        setSyncStatus('error');
        setSyncMessage(err.message || 'Google login failed.');
        return;
      }
    }

    setSyncStatus('syncing');
    setSyncMessage('Syncing data to Google Sheets...');
    try {
      const sheetUrl = await syncToGoogleSheets(
        token,
        profile,
        contacts,
        projects,
        transactions
      );
      setSyncStatus('success');
      setSyncMessage('Successfully synchronized workspace with Google Sheets!');

      const openSheet = window.confirm(
        'Workspace synced! Would you like to open your Google Sheets spreadsheet to view your categorized clients, schedule, and financial ledger data?'
      );
      if (openSheet) {
        window.open(sheetUrl, '_blank');
      }
    } catch (err: any) {
      console.error(err);
      setSyncStatus('error');
      setSyncMessage(err.message || 'Failed to sync to Google Sheets.');
    }
  };

  const handleGenerateProjectDoc = async (proj: Project) => {
    let token = googleAccessToken;
    if (!token) {
      const confirmAuth = window.confirm(
        'Connect your Google Account to generate a beautiful production and logistics brief in Google Docs for this shoot?'
      );
      if (!confirmAuth) return;

      setIsGeneratingDoc(true);
      try {
        const result = await googleSignIn();
        if (result) {
          setGoogleUser(result.user);
          setGoogleAccessToken(result.accessToken);
          token = result.accessToken;
        } else {
          setIsGeneratingDoc(false);
          return;
        }
      } catch (err: any) {
        console.error(err);
        setIsGeneratingDoc(false);
        alert('Google authentication failed: ' + err.message);
        return;
      }
    }

    setIsGeneratingDoc(true);
    setGeneratedDocUrl(null);
    try {
      const docUrl = await createProjectDoc(token, proj, contacts, transactions);
      setGeneratedDocUrl(docUrl);
      setIsGeneratingDoc(false);

      const openDoc = window.confirm(
        'Google Doc brief generated successfully! Would you like to open it now to view your shoot details neatly organized?'
      );
      if (openDoc) {
        window.open(docUrl, '_blank');
      }
    } catch (err: any) {
      console.error(err);
      setIsGeneratingDoc(false);
      alert('Failed to generate Google Doc: ' + err.message);
    }
  };

  const handleSyncAllProjectsToCalendar = async (customToken?: string) => {
    const token = customToken || googleAccessToken;
    if (!token) {
      // If not authenticated, try signing in with Google
      setSyncStatus('syncing');
      setSyncMessage('Signing in with Google to sync calendar...');
      try {
        const result = await googleSignIn();
        if (result) {
          setGoogleUser(result.user);
          setGoogleAccessToken(result.accessToken);
          setSyncStatus('syncing');
          setSyncMessage('Syncing bookings to Google Calendar...');
          await syncEventsToCalendar(result.accessToken, projects);
          setSyncStatus('success');
          setSyncMessage('Successfully synced all bookings to Google Calendar!');
        }
      } catch (err: any) {
        console.error(err);
        setSyncStatus('error');
        const errMsg = err.message || '';
        if (errMsg.includes('popup-closed-by-user')) {
          setSyncMessage('The sign-in popup was closed before completion. Please try again.');
        } else if (errMsg.includes('popup-blocked')) {
          setSyncMessage('The sign-in popup was blocked by your browser. Please allow popups.');
        } else {
          setSyncMessage(errMsg || 'Failed to sync with Google Calendar.');
        }
      }
      return;
    }

    setSyncStatus('syncing');
    setSyncMessage('Syncing all bookings to Google Calendar...');
    try {
      await syncEventsToCalendar(token, projects);
      setSyncStatus('success');
      setSyncMessage('Successfully synced all bookings to Google Calendar!');
    } catch (err: any) {
      console.error(err);
      setSyncStatus('error');
      setSyncMessage(err.message || 'Failed to sync with Google Calendar.');
    }
  };

  const handleToggleAutoSyncCalendar = async (enabled: boolean) => {
    setAutoSyncCalendar(enabled);
    if (enabled) {
      await handleSyncAllProjectsToCalendar();
    }
  };

  // Search query state
  const [searchQuery, setSearchQuery] = useState('');

  // Search calculation
  const filteredResults = React.useMemo(() => {
    if (!searchQuery.trim()) {
      return { projects: [], contacts: [] };
    }
    const query = searchQuery.toLowerCase().trim();

    const matchedProjects = projects.filter(proj =>
      proj.title.toLowerCase().includes(query) ||
      (proj.location && proj.location.toLowerCase().includes(query)) ||
      (proj.notes && proj.notes.toLowerCase().includes(query))
    );

    const matchedContacts = contacts.filter(c =>
      c.name.toLowerCase().includes(query) ||
      (c.email && c.email.toLowerCase().includes(query)) ||
      (c.phone && c.phone.toLowerCase().includes(query)) ||
      (c.notes && c.notes.toLowerCase().includes(query))
    );

    return {
      projects: matchedProjects.slice(0, 5),
      contacts: matchedContacts.slice(0, 5)
    };
  }, [searchQuery, projects, contacts]);

  const handleSelectProjectResult = (proj: Project) => {
    setSearchQuery('');
    handleTriggerEditProject(proj);
  };

  const handleSelectContactResult = (contact: Contact) => {
    setSearchQuery('');
    handleTriggerEditContact(contact);
  };

  // Modal Toggles & Editing states
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);

  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [editingContact, setEditingContact] = useState<Contact | null>(null);

  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isTxModalOpen, setIsTxModalOpen] = useState(false);
  const [isFeedbackModalOpen, setIsFeedbackModalOpen] = useState(false);

  // Synchronize state changes with localStorage
  useEffect(() => {
    localStorage.setItem('ff_profile', JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    localStorage.setItem('ff_contacts', JSON.stringify(contacts));
  }, [contacts]);

  useEffect(() => {
    localStorage.setItem('ff_projects', JSON.stringify(projects));
  }, [projects]);

  useEffect(() => {
    localStorage.setItem('ff_transactions', JSON.stringify(transactions));
  }, [transactions]);


  // ----------------------------------------------------
  // 2. STATE HANDLERS (SAVE / DELETE / TRANSACT)
  // ----------------------------------------------------
  
  // Project Save Handler with DYNAMIC TRANSACTIONS AUTOMATION
  const handleSaveProject = (updatedProj: Project, autoGenTx: boolean) => {
    const exists = projects.some(p => p.id === updatedProj.id);
    let generatedTxs: Transaction[] = [];
    
    if (exists) {
      // Edit mode
      setProjects(prev => prev.map(p => p.id === updatedProj.id ? updatedProj : p));
    } else {
      // Create mode
      setProjects(prev => [updatedProj, ...prev]);

      // Automatically generate income invoices & payouts if requested!
      if (autoGenTx) {
        const today = new Date().toISOString().split('T')[0];

        if (updatedProj.role === 'I am Lead') {
          // A. Generate Income Invoice for Creator
          if (updatedProj.totalBudget) {
            generatedTxs.push({
              id: `tx_gen_${Date.now()}_inc`,
              type: 'Income Invoice',
              amount: updatedProj.totalBudget,
              dueDate: updatedProj.date,
              paymentStatus: updatedProj.status === 'Completed' ? 'Fully Paid' : 'Unpaid',
              projectId: updatedProj.id,
              recipientName: profile.name,
              recipientUpi: profile.upiId
            });
          }

          // B. Generate Crew Payouts
          if (updatedProj.crewIds && updatedProj.crewIds.length > 0) {
            updatedProj.crewIds.forEach((crewId, idx) => {
              const crewContact = contacts.find(c => c.id === crewId);
              if (crewContact) {
                // Parse potential day rate info from notes, or default to standard ₹12,000
                let parsedAmount = 12000;
                const rateMatch = crewContact.notes.match(/₹\s*(\d+)/i) || crewContact.notes.match(/(\d+)\s*k/i);
                if (rateMatch) {
                  const val = parseInt(rateMatch[1]);
                  parsedAmount = val < 100 ? val * 1000 : val;
                }

                // Generate clean UPI ID based on crew name
                const generatedUpi = `${crewContact.name.toLowerCase().replace(/\s+/g, '')}@okaxis`;

                generatedTxs.push({
                  id: `tx_gen_${Date.now()}_crew_${idx}`,
                  type: 'Crew Expense Payout',
                  amount: parsedAmount,
                  dueDate: updatedProj.date,
                  paymentStatus: 'Unpaid',
                  projectId: updatedProj.id,
                  recipientName: crewContact.name,
                  recipientUpi: generatedUpi
                });
              }
            });
          }
        } else {
          // Associate role
          // Generate Income Invoice paid by Studio Boss to you
          if (updatedProj.dayRate) {
            const boss = contacts.find(c => c.id === updatedProj.studioBossId);
            generatedTxs.push({
              id: `tx_gen_${Date.now()}_assoc`,
              type: 'Income Invoice',
              amount: updatedProj.dayRate,
              dueDate: updatedProj.date,
              paymentStatus: updatedProj.status === 'Completed' ? 'Fully Paid' : 'Unpaid',
              projectId: updatedProj.id,
              recipientName: profile.name,
              recipientUpi: profile.upiId
            });
          }
        }

        if (generatedTxs.length > 0) {
          setTransactions(prev => [...generatedTxs, ...prev]);
        }
      }
    }

    // Automatically sync to Firestore if user is authenticated
    if (googleUser) {
      saveProjectToFirestore(googleUser.uid, updatedProj).catch(err => {
        console.error("Error saving project to Firestore:", err);
      });
      if (generatedTxs.length > 0) {
        generatedTxs.forEach(tx => {
          saveTransactionToFirestore(googleUser.uid, tx).catch(err => {
            console.error("Error saving auto-generated transaction to Firestore:", err);
          });
        });
      }
    }

    // Automatically sync to Google Calendar if Google account is connected and autoSyncCalendar is enabled
    if (googleAccessToken && autoSyncCalendar) {
      syncEventsToCalendar(googleAccessToken, [updatedProj]).catch(err => {
        console.error('Error syncing saved project to Google Calendar:', err);
      });
    }

    setIsProjectModalOpen(false);
    setEditingProject(null);
  };

  const handleDeleteProject = (id: string) => {
    const transactionsToDelete = transactions.filter(t => t.projectId === id);
    
    setProjects(prev => prev.filter(p => p.id !== id));
    // also delete orphan auto-generated transactions
    setTransactions(prev => prev.filter(t => t.projectId !== id));
    
    if (googleUser) {
      deleteProjectFromFirestore(googleUser.uid, id).catch(err => {
        console.error("Error deleting project from Firestore:", err);
      });
      transactionsToDelete.forEach(t => {
        deleteTransactionFromFirestore(googleUser.uid, t.id).catch(err => {
          console.error("Error deleting orphaned transaction from Firestore:", err);
        });
      });
    }

    setIsProjectModalOpen(false);
    setEditingProject(null);
  };

  const handleSaveContact = (updatedContact: Contact) => {
    const exists = contacts.some(c => c.id === updatedContact.id);
    if (exists) {
      setContacts(prev => prev.map(c => c.id === updatedContact.id ? updatedContact : c));
    } else {
      setContacts(prev => [...prev, updatedContact]);
    }
    
    if (googleUser) {
      saveContactToFirestore(googleUser.uid, updatedContact).catch(err => {
        console.error("Error saving contact to Firestore:", err);
      });
    }

    setIsContactModalOpen(false);
    setEditingContact(null);
  };

  const handleDeleteContact = (id: string) => {
    setContacts(prev => prev.filter(c => c.id !== id));
    
    if (googleUser) {
      deleteContactFromFirestore(googleUser.uid, id).catch(err => {
        console.error("Error deleting contact from Firestore:", err);
      });
    }

    setIsContactModalOpen(false);
    setEditingContact(null);
  };

  const handleSaveTransaction = (newTx: Transaction) => {
    setTransactions(prev => [newTx, ...prev]);
    
    if (googleUser) {
      saveTransactionToFirestore(googleUser.uid, newTx).catch(err => {
        console.error("Error saving transaction to Firestore:", err);
      });
    }

    setIsTxModalOpen(false);
  };

  const handleUpdateTransactionStatus = (id: string, newStatus: PaymentStatus) => {
    setTransactions(prev => prev.map(t => t.id === id ? { ...t, paymentStatus: newStatus } : t));
    
    if (googleUser) {
      const targetTx = transactions.find(t => t.id === id);
      if (targetTx) {
        saveTransactionToFirestore(googleUser.uid, { ...targetTx, paymentStatus: newStatus }).catch(err => {
          console.error("Error updating transaction status in Firestore:", err);
        });
      }
    }
  };


  // Quick links from other tabs
  const handleTriggerAddProject = (initialRole?: 'I am Lead' | 'I am Associate') => {
    setEditingProject(null);
    setIsProjectModalOpen(true);
  };

  const handleTriggerEditProject = (proj: Project) => {
    setEditingProject(proj);
    setIsProjectModalOpen(true);
  };

  const handleTriggerAddContact = () => {
    setEditingContact(null);
    setIsContactModalOpen(true);
  };

  const handleTriggerEditContact = (cont: Contact) => {
    setEditingContact(cont);
    setIsContactModalOpen(true);
  };

  // Click "Book Shoot" from CRM Contact drilldown
  const handleAddProjectWithContact = (contact: Contact) => {
    let initialProj: Partial<Project> = {
      title: `${contact.name} Event`,
      role: contact.type === 'End-Client' ? 'I am Lead' : contact.type === 'Studio Boss' ? 'I am Associate' : 'I am Lead'
    };

    if (contact.type === 'End-Client') {
      initialProj.clientId = contact.id;
    } else if (contact.type === 'Studio Boss') {
      initialProj.studioBossId = contact.id;
    } else if (contact.type === 'Hired Crew/Freelancer') {
      initialProj.crewIds = [contact.id];
    }

    setEditingProject(initialProj as Project);
    setIsProjectModalOpen(true);
  };

  return (
    <div id="app-root" className="min-h-screen bg-[#09090b] text-neutral-100 flex flex-col font-sans selection:bg-blue-650 selection:text-white pb-20">
      
      {/* PREMIUM HEADER CONTROLS */}
      <header id="app-header" className="sticky top-0 z-40 bg-[#09090b]/90 backdrop-blur-md border-b border-neutral-900/80 px-4 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="w-9 h-9 rounded-xl overflow-hidden border border-neutral-800/80 flex items-center justify-center bg-neutral-950 shadow-inner">
            {selectedLogo === 'custom' && customLogoUrl ? (
              <img src={customLogoUrl} alt="Custom Logo" className="w-full h-full object-cover animate-fade-in" referrerPolicy="no-referrer" />
            ) : (
              <div className="bg-gradient-to-br from-blue-600 to-indigo-600 w-full h-full flex items-center justify-center text-white">
                <Layers size={18} />
              </div>
            )}
          </div>
          <div className="hidden xs:block">
            <h1 id="brand-header" className="font-extrabold text-sm text-white tracking-tight leading-none">
              Focus Flow
            </h1>
            <p id="brand-sub" className="text-[10px] text-neutral-500 font-medium tracking-wide mt-0.5 uppercase">
              Creator OS
            </p>
          </div>
        </div>

        {/* SEARCH BAR IN HEADER */}
        <div className="relative flex-1 max-w-[200px] sm:max-w-xs mx-1 sm:mx-2">
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-2.5 pointer-events-none text-neutral-500">
              <Search size={14} />
            </span>
            <input
              type="text"
              id="global-search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search projects or clients..."
              className="w-full bg-neutral-900/90 text-[11px] text-white placeholder-neutral-500 pl-8 pr-7 py-1.5 rounded-lg border border-neutral-800/80 focus:outline-none focus:border-blue-500/80 focus:ring-1 focus:ring-blue-500/80 transition-all shadow-inner"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute inset-y-0 right-0 flex items-center pr-2 text-neutral-500 hover:text-white"
                id="btn-clear-search"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* FLOATING SEARCH RESULTS */}
          {searchQuery && (
            <div id="search-results-dropdown" className="absolute top-full right-0 mt-2 w-[280px] xs:w-[320px] bg-neutral-950 border border-neutral-800 rounded-xl shadow-2xl shadow-black/85 overflow-hidden z-50 max-h-[300px] overflow-y-auto backdrop-blur-md">
              {filteredResults.projects.length === 0 && filteredResults.contacts.length === 0 ? (
                <div className="p-4 text-center text-xs text-neutral-500">
                  No matches found for "{searchQuery}"
                </div>
              ) : (
                <div className="p-1.5 divide-y divide-neutral-900">
                  {filteredResults.projects.length > 0 && (
                    <div className="py-1">
                      <div className="px-2.5 py-1 text-[10px] font-bold text-neutral-500 tracking-wider uppercase">
                        Projects ({filteredResults.projects.length})
                      </div>
                      {filteredResults.projects.map(proj => (
                        <button
                          key={proj.id}
                          onClick={() => handleSelectProjectResult(proj)}
                          className="w-full text-left px-2.5 py-2 text-xs text-neutral-200 hover:bg-neutral-900 rounded-lg flex flex-col gap-0.5 transition duration-150"
                        >
                          <span className="font-semibold text-white truncate">{proj.title}</span>
                          <span className="text-[10px] text-neutral-400 flex items-center gap-1.5">
                            <span>{proj.date}</span>
                            <span>•</span>
                            <span className="text-blue-400 font-medium">{proj.role}</span>
                          </span>
                        </button>
                      ))}
                    </div>
                  )}

                  {filteredResults.contacts.length > 0 && (
                    <div className="py-1">
                      <div className="px-2.5 py-1 text-[10px] font-bold text-neutral-500 tracking-wider uppercase">
                        Clients & Crew ({filteredResults.contacts.length})
                      </div>
                      {filteredResults.contacts.map(c => (
                        <button
                          key={c.id}
                          onClick={() => handleSelectContactResult(c)}
                          className="w-full text-left px-2.5 py-2 text-xs text-neutral-200 hover:bg-neutral-900 rounded-lg flex flex-col gap-0.5 transition duration-150"
                        >
                          <span className="font-semibold text-white truncate">{c.name}</span>
                          <span className="text-[10px] text-neutral-400 flex items-center gap-1.5">
                            <span className="capitalize text-neutral-300">{c.type.replace('-', ' ')}</span>
                            {c.email && (
                              <>
                                <span>•</span>
                                <span className="truncate max-w-[120px]">{c.email}</span>
                              </>
                            )}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* UPCOMING SHOOT NOTIFICATION BELL */}
        <NotificationBell
          projects={projects}
          onProjectClick={handleTriggerEditProject}
        />

        {/* PROFILE CHIP BUTTON */}
        <button
          id="btn-header-profile"
          onClick={() => setIsProfileModalOpen(true)}
          className="flex items-center gap-2 p-1.5 pr-3 bg-neutral-900 hover:bg-neutral-850 border border-neutral-800 rounded-full transition duration-150 text-left shrink-0"
        >
          <div className="w-6 h-6 rounded-full bg-gradient-to-r from-blue-500 to-amber-400 text-neutral-950 font-bold text-xs flex items-center justify-center select-none uppercase">
            {profile.name ? profile.name.split(' ').filter(Boolean).map(n => n[0]).join('').slice(0, 2).toUpperCase() : '?'}
          </div>
          <div className="hidden sm:block">
            <p className="text-[10px] font-bold text-white leading-none">{profile.name}</p>
            <p className="text-[9px] text-neutral-500 mt-0.5 leading-none">{profile.upiId}</p>
          </div>
        </button>
      </header>

      {/* DYNAMIC SCROLL CONTAINER */}
      <main id="app-main-content" className="flex-1 max-w-lg w-full mx-auto px-4 pt-6 pb-24">
        
        {/* Render Active Tab */}
        {activeTab === 'dashboard' && (
          <DashboardTab
            projects={projects}
            contacts={contacts}
            transactions={transactions}
            onAddProject={handleTriggerAddProject}
            onEditProject={handleTriggerEditProject}
          />
        )}

        {activeTab === 'schedule' && (
          <ScheduleTab
            projects={projects}
            contacts={contacts}
            onEditProject={handleTriggerEditProject}
          />
        )}

        {activeTab === 'crm' && (
          <CrmTab
            contacts={contacts}
            projects={projects}
            transactions={transactions}
            onAddContact={handleTriggerAddContact}
            onEditContact={handleTriggerEditContact}
            onAddProjectWithContact={handleAddProjectWithContact}
          />
        )}

        {activeTab === 'finances' && (
          <FinancesTab
            transactions={transactions}
            projects={projects}
            contacts={contacts}
            profile={profile}
            onAddTransaction={() => setIsTxModalOpen(true)}
            onUpdateStatus={handleUpdateTransactionStatus}
          />
        )}

      </main>

      {/* STICKY BOTTOM NAVIGATION BAR */}
      <nav id="app-bottom-nav" className="fixed bottom-0 left-0 right-0 z-40 bg-[#09090b]/95 backdrop-blur-lg border-t border-neutral-900/90 py-1 px-2.5 max-w-lg mx-auto flex items-center justify-around shadow-2xl">
        <button
          id="nav-btn-dashboard"
          onClick={() => setActiveTab('dashboard')}
          className={`flex flex-col items-center justify-center py-2 px-3 rounded-xl transition ${
            activeTab === 'dashboard'
              ? 'text-blue-500 font-semibold'
              : 'text-neutral-500 hover:text-neutral-300'
          }`}
        >
          <LayoutDashboard size={20} className={activeTab === 'dashboard' ? 'stroke-[2.5px]' : 'stroke-[1.8px]'} />
          <span className="text-[9px] mt-1 tracking-wider uppercase">Dashboard</span>
        </button>

        <button
          id="nav-btn-schedule"
          onClick={() => setActiveTab('schedule')}
          className={`flex flex-col items-center justify-center py-2 px-3 rounded-xl transition ${
            activeTab === 'schedule'
              ? 'text-blue-500 font-semibold'
              : 'text-neutral-500 hover:text-neutral-300'
          }`}
        >
          <CalendarDays size={20} className={activeTab === 'schedule' ? 'stroke-[2.5px]' : 'stroke-[1.8px]'} />
          <span className="text-[9px] mt-1 tracking-wider uppercase">Schedule</span>
        </button>

        <button
          id="nav-btn-crm"
          onClick={() => setActiveTab('crm')}
          className={`flex flex-col items-center justify-center py-2 px-3 rounded-xl transition ${
            activeTab === 'crm'
              ? 'text-blue-500 font-semibold'
              : 'text-neutral-500 hover:text-neutral-300'
          }`}
        >
          <Contact2 size={20} className={activeTab === 'crm' ? 'stroke-[2.5px]' : 'stroke-[1.8px]'} />
          <span className="text-[9px] mt-1 tracking-wider uppercase">Ecosystem</span>
        </button>

        <button
          id="nav-btn-finances"
          onClick={() => setActiveTab('finances')}
          className={`flex flex-col items-center justify-center py-2 px-3 rounded-xl transition ${
            activeTab === 'finances'
              ? 'text-blue-500 font-semibold'
              : 'text-neutral-500 hover:text-neutral-300'
          }`}
        >
          <Wallet size={20} className={activeTab === 'finances' ? 'stroke-[2.5px]' : 'stroke-[1.8px]'} />
          <span className="text-[9px] mt-1 tracking-wider uppercase">Finances</span>
        </button>
      </nav>

      {/* ----------------------------------------------------
          3. ALL APPLICATION MODALS
         ---------------------------------------------------- */}
      
      {/* Project Creation/Editing */}
      <ProjectModal
        isOpen={isProjectModalOpen}
        onClose={() => {
          setIsProjectModalOpen(false);
          setEditingProject(null);
          setGeneratedDocUrl(null);
        }}
        project={editingProject}
        contacts={contacts}
        onSave={handleSaveProject}
        onDelete={handleDeleteProject}
        onGenerateDoc={handleGenerateProjectDoc}
        isGeneratingDoc={isGeneratingDoc}
        generatedDocUrl={generatedDocUrl}
      />

      {/* Contact Creation/Editing */}
      <ContactModal
        isOpen={isContactModalOpen}
        onClose={() => {
          setIsContactModalOpen(false);
          setEditingContact(null);
        }}
        contact={editingContact}
        onSave={handleSaveContact}
        onDelete={handleDeleteContact}
      />

      {/* Profile Settings */}
      <ProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        profile={profile}
        onSave={(updatedProfile) => {
          setProfile(updatedProfile);
          if (googleUser) {
            saveProfileToFirestore(googleUser.uid, updatedProfile).catch(err => {
              console.error("Error saving profile to Firestore:", err);
            });
          }
          setIsProfileModalOpen(false);
        }}
        selectedLogo={selectedLogo}
        onSelectLogo={setSelectedLogo}
        customLogoUrl={customLogoUrl}
        onCustomLogoUpload={setCustomLogoUrl}
        googleUser={googleUser}
        syncStatus={syncStatus}
        syncMessage={syncMessage}
        onGoogleSignIn={handleGoogleSignIn}
        onGoogleSignOut={handleGoogleSignOut}
        onBackupToDrive={handleBackupToDrive}
        onRestoreFromDrive={handleRestoreFromDrive}
        onOpenFeedback={() => setIsFeedbackModalOpen(true)}
        onSyncToGoogleSheets={handleSyncToGoogleSheets}
        autoSyncCalendar={autoSyncCalendar}
        onChangeAutoSyncCalendar={handleToggleAutoSyncCalendar}
      />

      {/* Feedback & Support Modal */}
      <FeedbackModal
        isOpen={isFeedbackModalOpen}
        onClose={() => setIsFeedbackModalOpen(false)}
        userEmail={profile.email}
      />

      {/* Manual Transactions */}
      <TransactionModal
        isOpen={isTxModalOpen}
        onClose={() => setIsTxModalOpen(false)}
        projects={projects}
        contacts={contacts}
        onSave={handleSaveTransaction}
      />

    </div>
  );
}

