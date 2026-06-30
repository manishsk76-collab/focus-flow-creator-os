/**
 * Focus Flow - TypeScript Data Models
 */

export type ContactType = 'End-Client' | 'Studio Boss' | 'Hired Crew/Freelancer';
export type SessionSlot = 'Day' | 'Evening' | 'Full Day';
export type ShootStatus = 'Inquiry' | 'Confirmed' | 'Completed' | 'Cancelled';
export type ProjectRole = 'I am Lead' | 'I am Associate';
export type PaymentStatus = 'Unpaid' | 'Deposit Paid' | 'Fully Paid';
export type TransactionType = 'Income Invoice' | 'Crew Expense Payout';

export interface CreatorProfile {
  name: string;
  email: string;
  businessName: string;
  upiId: string;
}

export interface Contact {
  id: string;
  name: string;
  email: string;
  phone: string;
  type: ContactType;
  notes: string;
}

export interface Project {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  slot: SessionSlot;
  location: string;
  status: ShootStatus;
  role: ProjectRole;
  
  // Role-specific fields
  // Lead role
  clientId?: string; // Links to End-Client contact
  crewIds?: string[]; // Links to multiple Hired Crew contacts
  totalBudget?: number; // Total budget charged to the client
  
  // Associate role
  studioBossId?: string; // Links to Studio Boss contact
  dayRate?: number; // Agreed rate paid to you by the studio
}

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  dueDate: string; // YYYY-MM-DD
  paymentStatus: PaymentStatus;
  projectId: string; // Links to Project
  recipientName?: string; // Hired Crew name if Crew Expense, or Creator's name if Income
  recipientUpi?: string; // Hired Crew's UPI if Crew Expense, or Creator's UPI if Income
}
