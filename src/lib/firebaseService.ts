import { 
  doc, 
  setDoc, 
  deleteDoc, 
  collection, 
  onSnapshot, 
  getDocs, 
  getDocFromServer, 
  writeBatch 
} from 'firebase/firestore';
import { db, auth } from './googleSync';
import { CreatorProfile, Contact, Project, Transaction } from '../types';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Check Firestore connection status
export async function testConnection() {
  const testPath = 'test/connection';
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn("Please check your Firebase configuration; client appears offline.");
    } else {
      // Ignore normal permission errors during verification ping since "test" is blocked by default rules
      console.log("Firestore connection test completed (default rules block test path, as expected).");
    }
  }
}

// ---------------------------------------------------------
// Profile Info Operations
// ---------------------------------------------------------
export async function saveProfileToFirestore(userId: string, profile: CreatorProfile): Promise<void> {
  const path = `users/${userId}/profile/info`;
  try {
    await setDoc(doc(db, 'users', userId, 'profile', 'info'), {
      name: profile.name || '',
      email: profile.email || '',
      businessName: profile.businessName || '',
      upiId: profile.upiId || ''
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// ---------------------------------------------------------
// Contacts Operations
// ---------------------------------------------------------
export async function saveContactToFirestore(userId: string, contact: Contact): Promise<void> {
  const path = `users/${userId}/contacts/${contact.id}`;
  try {
    await setDoc(doc(db, 'users', userId, 'contacts', contact.id), {
      id: contact.id,
      name: contact.name || '',
      email: contact.email || '',
      phone: contact.phone || '',
      type: contact.type,
      notes: contact.notes || ''
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteContactFromFirestore(userId: string, contactId: string): Promise<void> {
  const path = `users/${userId}/contacts/${contactId}`;
  try {
    await deleteDoc(doc(db, 'users', userId, 'contacts', contactId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ---------------------------------------------------------
// Projects Operations
// ---------------------------------------------------------
export async function saveProjectToFirestore(userId: string, project: Project): Promise<void> {
  const path = `users/${userId}/projects/${project.id}`;
  try {
    const payload: any = {
      id: project.id,
      title: project.title,
      date: project.date,
      slot: project.slot,
      location: project.location || '',
      status: project.status,
      role: project.role
    };

    if (project.clientId !== undefined) payload.clientId = project.clientId;
    if (project.crewIds !== undefined) payload.crewIds = project.crewIds;
    if (project.totalBudget !== undefined) payload.totalBudget = Number(project.totalBudget);
    if (project.studioBossId !== undefined) payload.studioBossId = project.studioBossId;
    if (project.dayRate !== undefined) payload.dayRate = Number(project.dayRate);

    await setDoc(doc(db, 'users', userId, 'projects', project.id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteProjectFromFirestore(userId: string, projectId: string): Promise<void> {
  const path = `users/${userId}/projects/${projectId}`;
  try {
    await deleteDoc(doc(db, 'users', userId, 'projects', projectId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ---------------------------------------------------------
// Transactions Operations
// ---------------------------------------------------------
export async function saveTransactionToFirestore(userId: string, tx: Transaction): Promise<void> {
  const path = `users/${userId}/transactions/${tx.id}`;
  try {
    const payload: any = {
      id: tx.id,
      type: tx.type,
      amount: Number(tx.amount),
      dueDate: tx.dueDate,
      paymentStatus: tx.paymentStatus,
      projectId: tx.projectId
    };

    if (tx.recipientName !== undefined) payload.recipientName = tx.recipientName;
    if (tx.recipientUpi !== undefined) payload.recipientUpi = tx.recipientUpi;

    await setDoc(doc(db, 'users', userId, 'transactions', tx.id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteTransactionFromFirestore(userId: string, transactionId: string): Promise<void> {
  const path = `users/${userId}/transactions/${transactionId}`;
  try {
    await deleteDoc(doc(db, 'users', userId, 'transactions', transactionId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ---------------------------------------------------------
// Real-time Subscription and Multi-Collection Fetch
// ---------------------------------------------------------
export function subscribeToUserData(
  userId: string,
  callbacks: {
    onProfile: (profile: CreatorProfile | null) => void;
    onContacts: (contacts: Contact[]) => void;
    onProjects: (projects: Project[]) => void;
    onTransactions: (transactions: Transaction[]) => void;
  }
) {
  const unsubscribes: (() => void)[] = [];

  // 1. Subscribe to profile
  const profileRef = doc(db, 'users', userId, 'profile', 'info');
  const unsubProfile = onSnapshot(profileRef, (snapshot) => {
    if (snapshot.exists()) {
      callbacks.onProfile(snapshot.data() as CreatorProfile);
    } else {
      callbacks.onProfile(null);
    }
  }, (error) => {
    handleFirestoreError(error, OperationType.GET, `users/${userId}/profile/info`);
  });
  unsubscribes.push(unsubProfile);

  // 2. Subscribe to contacts
  const contactsCol = collection(db, 'users', userId, 'contacts');
  const unsubContacts = onSnapshot(contactsCol, (snapshot) => {
    const contacts: Contact[] = [];
    snapshot.forEach((docSnap) => {
      contacts.push(docSnap.data() as Contact);
    });
    callbacks.onContacts(contacts);
  }, (error) => {
    handleFirestoreError(error, OperationType.GET, `users/${userId}/contacts`);
  });
  unsubscribes.push(unsubContacts);

  // 3. Subscribe to projects
  const projectsCol = collection(db, 'users', userId, 'projects');
  const unsubProjects = onSnapshot(projectsCol, (snapshot) => {
    const projects: Project[] = [];
    snapshot.forEach((docSnap) => {
      projects.push(docSnap.data() as Project);
    });
    // Sort projects newest to oldest or keep default
    callbacks.onProjects(projects);
  }, (error) => {
    handleFirestoreError(error, OperationType.GET, `users/${userId}/projects`);
  });
  unsubscribes.push(unsubProjects);

  // 4. Subscribe to transactions
  const transactionsCol = collection(db, 'users', userId, 'transactions');
  const unsubTransactions = onSnapshot(transactionsCol, (snapshot) => {
    const transactions: Transaction[] = [];
    snapshot.forEach((docSnap) => {
      transactions.push(docSnap.data() as Transaction);
    });
    callbacks.onTransactions(transactions);
  }, (error) => {
    handleFirestoreError(error, OperationType.GET, `users/${userId}/transactions`);
  });
  unsubscribes.push(unsubTransactions);

  return () => {
    unsubscribes.forEach((unsub) => unsub());
  };
}

// ---------------------------------------------------------
// Bulk Sync / Migration (Local State -> Firestore)
// ---------------------------------------------------------
export async function syncLocalDataToFirestore(
  userId: string,
  localData: {
    profile: CreatorProfile;
    contacts: Contact[];
    projects: Project[];
    transactions: Transaction[];
  }
): Promise<void> {
  // We'll write to Firestore.
  // Using sequential writes or batched writes for reliability.
  
  // 1. Profile
  await saveProfileToFirestore(userId, localData.profile);

  // 2. Contacts
  for (const contact of localData.contacts) {
    await saveContactToFirestore(userId, contact);
  }

  // 3. Projects
  for (const project of localData.projects) {
    await saveProjectToFirestore(userId, project);
  }

  // 4. Transactions
  for (const tx of localData.transactions) {
    await saveTransactionToFirestore(userId, tx);
  }
}

// Check if user has ANY cloud data yet
export async function checkHasCloudData(userId: string): Promise<boolean> {
  try {
    const contactsSnap = await getDocs(collection(db, 'users', userId, 'contacts'));
    if (!contactsSnap.empty) return true;

    const projectsSnap = await getDocs(collection(db, 'users', userId, 'projects'));
    if (!projectsSnap.empty) return true;

    return false;
  } catch (error) {
    // If it's empty/blocked or fails, return false
    return false;
  }
}
