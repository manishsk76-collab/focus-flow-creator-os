import { initializeApp } from 'firebase/app';
import { getAuth, signInWithPopup, GoogleAuthProvider, onAuthStateChanged, User } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);


// Provider configuration
export const provider = new GoogleAuthProvider();
provider.addScope('https://www.googleapis.com/auth/drive');
provider.addScope('https://www.googleapis.com/auth/drive.file');
provider.addScope('https://www.googleapis.com/auth/drive.readonly');
provider.addScope('https://www.googleapis.com/auth/spreadsheets');
provider.addScope('https://www.googleapis.com/auth/spreadsheets.readonly');
provider.addScope('https://www.googleapis.com/auth/userinfo.profile');
provider.addScope('https://www.googleapis.com/auth/userinfo.email');
provider.addScope('https://www.googleapis.com/auth/documents');
provider.addScope('https://www.googleapis.com/auth/calendar');

let cachedAccessToken: string | null = null;
let isSigningIn = false;

// Initialize auth state listener
export const initAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
) => {
  return onAuthStateChanged(auth, async (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        if (onAuthSuccess) onAuthSuccess(user, cachedAccessToken);
      } else {
        // Since we can't easily retrieve token on page reload from standard Firebase listener without re-authenticating,
        // we'll allow users to manual-sync or restore token using cached credential.
        if (onAuthFailure) onAuthFailure();
      }
    } else {
      cachedAccessToken = null;
      if (onAuthFailure) onAuthFailure();
    }
  });
};

// Sign in with Google
export const googleSignIn = async (): Promise<{ user: User; accessToken: string } | null> => {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Failed to retrieve Google Access Token');
    }
    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } catch (error: any) {
    console.error('Google Sign-In Error:', error);
    throw error;
  } finally {
    isSigningIn = false;
  }
};

// Log out
export const googleSignOut = async () => {
  await auth.signOut();
  cachedAccessToken = null;
};

// Backup structure interface
export interface BackupData {
  profile: any;
  contacts: any[];
  projects: any[];
  transactions: any[];
  selectedLogo: string;
  customLogoUrl?: string;
  backupTime: string;
}

// Search for the existing backup file
async function findBackupFile(accessToken: string): Promise<string | null> {
  const query = encodeURIComponent("name = 'focus_flow_backup.json' and trashed = false");
  const url = `https://www.googleapis.com/drive/v3/files?q=${query}&fields=files(id,name)`;
  
  const response = await fetch(url, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to search Drive: ${response.statusText}`);
  }

  const data = await response.json();
  if (data.files && data.files.length > 0) {
    return data.files[0].id;
  }
  return null;
}

// Create metadata for a new backup file
async function createBackupFile(accessToken: string): Promise<string> {
  const url = 'https://www.googleapis.com/drive/v3/files';
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      name: 'focus_flow_backup.json',
      mimeType: 'application/json',
    }),
  });

  if (!response.ok) {
    throw new Error(`Failed to create file metadata: ${response.statusText}`);
  }

  const data = await response.json();
  return data.id;
}

// Upload/Update file content in Google Drive
export const backupToDrive = async (accessToken: string, backupData: BackupData): Promise<string> => {
  let fileId = await findBackupFile(accessToken);
  if (!fileId) {
    fileId = await createBackupFile(accessToken);
  }

  const uploadUrl = `https://www.googleapis.com/upload/drive/v3/files/${fileId}?uploadType=media`;
  const response = await fetch(uploadUrl, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(backupData),
  });

  if (!response.ok) {
    throw new Error(`Failed to backup content: ${response.statusText}`);
  }

  return fileId;
};

// Download/Restore backup from Google Drive
export const restoreFromDrive = async (accessToken: string): Promise<BackupData | null> => {
  const fileId = await findBackupFile(accessToken);
  if (!fileId) {
    return null;
  }

  const downloadUrl = `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`;
  const response = await fetch(downloadUrl, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to download backup: ${response.statusText}`);
  }

  return await response.json();
};

// Search for the existing Focus Flow spreadsheet
async function findSpreadsheet(accessToken: string): Promise<string | null> {
  const query = encodeURIComponent("name = 'Focus Flow Workspace Spreadsheet' and mimeType = 'application/vnd.google-apps.spreadsheet' and trashed = false");
  const url = `https://www.googleapis.com/drive/v3/files?q=${query}&fields=files(id,name)`;

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to search Sheets: ${response.statusText}`);
  }

  const data = await response.json();
  if (data.files && data.files.length > 0) {
    return data.files[0].id;
  }
  return null;
}

// Create a new spreadsheet with the appropriate sheets
async function createSpreadsheet(accessToken: string): Promise<string> {
  const url = 'https://sheets.googleapis.com/v4/spreadsheets';
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      properties: {
        title: 'Focus Flow Workspace Spreadsheet',
      },
      sheets: [
        { properties: { title: 'Profile' } },
        { properties: { title: 'Ecosystem' } },
        { properties: { title: 'Shoot Schedule' } },
        { properties: { title: 'Finance Ledger' } },
      ],
    }),
  });

  if (!response.ok) {
    throw new Error(`Failed to create spreadsheet: ${response.statusText}`);
  }

  const data = await response.json();
  return data.spreadsheetId;
}

// Sync all local data to the Google Sheets spreadsheet
export const syncToGoogleSheets = async (
  accessToken: string,
  profile: any,
  contacts: any[],
  projects: any[],
  transactions: any[]
): Promise<string> => {
  let spreadsheetId = await findSpreadsheet(accessToken);
  if (!spreadsheetId) {
    spreadsheetId = await createSpreadsheet(accessToken);
  }

  // Define values for each tab
  const profileValues = [
    ['Profile Attribute', 'Workspace Value'],
    ['Creator Name', profile.name || 'N/A'],
    ['Business Name', profile.businessName || 'N/A'],
    ['Email', profile.email || 'N/A'],
    ['UPI ID', profile.upiId || 'N/A'],
    ['Last Synced On', new Date().toLocaleString()],
  ];

  const ecosystemValues = [
    ['Contact ID', 'Name', 'Ecosystem Type', 'Email', 'Phone', 'Notes'],
    ...contacts.map((c) => [
      c.id,
      c.name || 'N/A',
      c.type || 'N/A',
      c.email || 'N/A',
      c.phone || 'N/A',
      c.notes || '',
    ]),
  ];

  const scheduleValues = [
    [
      'Project ID',
      'Title',
      'Date (YYYY-MM-DD)',
      'Session Slot',
      'Location',
      'Status',
      'My Role',
      'Linked Contact Name',
      'Budget / Day Rate (₹)',
    ],
    ...projects.map((p) => {
      const linkedContact =
        p.role === 'I am Lead'
          ? contacts.find((c) => c.id === p.clientId)?.name || 'N/A'
          : contacts.find((c) => c.id === p.studioBossId)?.name || 'N/A';
      const financialAmt = p.role === 'I am Lead' ? p.totalBudget || 0 : p.dayRate || 0;
      return [
        p.id,
        p.title || 'N/A',
        p.date || 'N/A',
        p.slot || 'N/A',
        p.location || 'N/A',
        p.status || 'N/A',
        p.role || 'N/A',
        linkedContact,
        financialAmt,
      ];
    }),
  ];

  const financeValues = [
    [
      'Transaction ID',
      'Type',
      'Amount (₹)',
      'Due Date (YYYY-MM-DD)',
      'Payment Status',
      'Linked Project Title',
      'Recipient Name',
      'Recipient UPI',
    ],
    ...transactions.map((t) => {
      const linkedProj = projects.find((p) => p.id === t.projectId)?.title || 'N/A';
      return [
        t.id,
        t.type || 'N/A',
        t.amount || 0,
        t.dueDate || 'N/A',
        t.paymentStatus || 'N/A',
        linkedProj,
        t.recipientName || 'N/A',
        t.recipientUpi || 'N/A',
      ];
    }),
  ];

  const batchUpdateUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values:batchUpdate`;
  const response = await fetch(batchUpdateUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      valueInputOption: 'USER_ENTERED',
      data: [
        { range: 'Profile!A1:B10', values: profileValues },
        { range: 'Ecosystem!A1:F100', values: ecosystemValues },
        { range: 'Shoot Schedule!A1:I100', values: scheduleValues },
        { range: 'Finance Ledger!A1:H100', values: financeValues },
      ],
    }),
  });

  if (!response.ok) {
    throw new Error(`Failed to update spreadsheet cells: ${response.statusText}`);
  }

  return `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`;
};

// Create a professional Production Brief Google Doc for a given Project
export const createProjectDoc = async (
  accessToken: string,
  project: any,
  contacts: any[],
  transactions: any[]
): Promise<string> => {
  // 1. Create a blank Google Doc
  const createUrl = 'https://docs.googleapis.com/v1/documents';
  const createRes = await fetch(createUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      title: `${project.date || 'Shoot'} - ${project.title || 'Brief'} - Production Brief`,
    }),
  });

  if (!createRes.ok) {
    throw new Error(`Failed to create Google Doc: ${createRes.statusText}`);
  }

  const docData = await createRes.json();
  const documentId = docData.documentId;

  // 2. Format detailed text for the Production Brief
  const linkedContactObj =
    project.role === 'I am Lead'
      ? contacts.find((c) => c.id === project.clientId)
      : contacts.find((c) => c.id === project.studioBossId);

  const contactDetails = linkedContactObj
    ? `${linkedContactObj.name} (${linkedContactObj.email || 'No email'} | ${linkedContactObj.phone || 'No phone'})`
    : 'None Linked';

  const financialLabel = project.role === 'I am Lead' ? 'Total Project Budget' : 'My Day Rate';
  const financialValue = project.role === 'I am Lead' ? project.totalBudget || 0 : project.dayRate || 0;

  // Filter transactions linked to this project
  const linkedTxs = transactions.filter((t) => t.projectId === project.id);
  const txsSection =
    linkedTxs.length > 0
      ? linkedTxs
          .map(
            (t) =>
              `- ${t.type}: ₹${t.amount} | Due: ${t.dueDate} | Status: ${t.paymentStatus}${
                t.recipientUpi ? ` (UPI: ${t.recipientUpi})` : ''
              }`
          )
          .join('\n')
      : 'No invoices or crew expense payouts recorded for this project.';

  const briefText = `========================================================================
                      FOCUS FLOW - SHOOT & PRODUCTION BRIEF
========================================================================

1. CORE EVENT / SHOOT INFO
----------------------------------
Title:       ${project.title || 'Untitled Shoot'}
Date:        ${project.date || 'N/A'}
Session Slot: ${project.slot || 'N/A'}
Location:    ${project.location || 'N/A'}
Status:      ${project.status || 'N/A'}
My Role:     ${project.role || 'N/A'}

2. CLIENT & ECOSYSTEM DETAILS
----------------------------------
Type:        ${project.role === 'I am Lead' ? 'End-Client' : 'Studio Boss'}
Contact:     ${contactDetails}

3. FINANCIALS & TRANSACTIONS
----------------------------------
${financialLabel}: ₹${financialValue}

Linked Invoices & Payouts:
${txsSection}

4. LOGISTICAL REMINDERS & NOTES
----------------------------------
- Ensure all equipment is packed, charged, and formatted.
- Verify location logistics at least 24 hours prior to date.
- UPI transfers can be initiated directly using linked credentials.

Document generated via Focus Flow Workspace on ${new Date().toLocaleString()}.
========================================================================
`;

  // 3. Write text into document using batchUpdate
  const updateUrl = `https://docs.googleapis.com/v1/documents/${documentId}:batchUpdate`;
  const updateRes = await fetch(updateUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      requests: [
        {
          insertText: {
            endOfSegmentLocation: {}, // Write to the start/end of document body
            text: briefText,
          },
        },
      ],
    }),
  });

  if (!updateRes.ok) {
    throw new Error(`Failed to populate Google Doc contents: ${updateRes.statusText}`);
  }

  return `https://docs.google.com/document/d/${documentId}/edit`;
};

// Sync a list of projects/events to the user's primary Google Calendar
export const syncEventsToCalendar = async (
  accessToken: string,
  projects: any[]
): Promise<void> => {
  // 1. Fetch current events from the primary calendar to check for existing ones.
  const listUrl = `https://www.googleapis.com/calendar/v3/calendars/primary/events?maxResults=250`;
  const listRes = await fetch(listUrl, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!listRes.ok) {
    throw new Error(`Failed to retrieve calendar events: ${listRes.statusText}`);
  }

  const listData = await listRes.json();
  const existingEvents = listData.items || [];

  // 2. Loop through each project and create or update the event
  for (const project of projects) {
    // Generate start and end times based on slot
    const dateStr = project.date || new Date().toISOString().split('T')[0];
    let startTimeStr = '09:00:00';
    let endTimeStr = '13:00:00';

    if (project.slot === 'Evening') {
      startTimeStr = '16:00:00';
      endTimeStr = '20:00:00';
    } else if (project.slot === 'Full Day') {
      startTimeStr = '09:00:00';
      endTimeStr = '18:00:00';
    }

    // Standard ISO string format
    const startDateTime = `${dateStr}T${startTimeStr}`;
    const endDateTime = `${dateStr}T${endTimeStr}`;

    const descriptionText = `Focus Flow ID: ${project.id}\nRole: ${project.role}\nStatus: ${project.status}\nLocation: ${project.location || 'N/A'}\nSession Slot: ${project.slot}`;

    const eventPayload = {
      summary: `🎬 ${project.title || 'Untitled Shoot'}`,
      location: project.location || '',
      description: descriptionText,
      start: {
        dateTime: startDateTime,
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
      },
      end: {
        dateTime: endDateTime,
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
      },
    };

    // Find if there is an existing event containing this Project ID in the description
    const matchedEvent = existingEvents.find((evt: any) => 
      evt.description && evt.description.includes(`Focus Flow ID: ${project.id}`)
    );

    if (matchedEvent) {
      // Update existing event
      const updateUrl = `https://www.googleapis.com/calendar/v3/calendars/primary/events/${matchedEvent.id}`;
      const updateRes = await fetch(updateUrl, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(eventPayload),
      });

      if (!updateRes.ok) {
        console.error(`Failed to update calendar event for project ${project.id}:`, updateRes.statusText);
      }
    } else {
      // Create new event
      const createUrl = `https://www.googleapis.com/calendar/v3/calendars/primary/events`;
      const createRes = await fetch(createUrl, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(eventPayload),
      });

      if (!createRes.ok) {
        console.error(`Failed to create calendar event for project ${project.id}:`, createRes.statusText);
      }
    }
  }
};
