import { CreatorProfile, Contact, Project, Transaction } from './types';

export const INITIAL_PROFILE: CreatorProfile = {
  name: 'Kabir Mehta',
  email: 'kabir@focusflow.studio',
  businessName: 'Focus Flow Studios',
  upiId: 'kabirmehta@oksbi'
};

export const INITIAL_CONTACTS: Contact[] = [
  // Direct Clients (End-Client)
  {
    id: 'c1',
    name: 'Anya & Dev',
    email: 'anya.dev.wedding@gmail.com',
    phone: '+91 98765 43210',
    type: 'End-Client',
    notes: 'Pre-wedding shoot done. Main wedding in Udaipur. Prefers candid style.'
  },
  {
    id: 'c2',
    name: 'Riya Sen (Luxe Living)',
    email: 'riya@luxeliving.in',
    phone: '+91 98123 45678',
    type: 'End-Client',
    notes: 'Architectural portfolio shoot. Needs premium twilight video and stills.'
  },
  // Studio Bosses (Studio Boss)
  {
    id: 'c3',
    name: 'Vikram Singh (The Wedding Filmer)',
    email: 'vikram@theweddingfilmer.co',
    phone: '+91 91234 56789',
    type: 'Studio Boss',
    notes: 'Premium agency in Mumbai. Hire for second shooter or primary cinematography.'
  },
  {
    id: 'c4',
    name: 'Pooja Roy (Sparks Agency)',
    email: 'pooja@sparksmedia.com',
    phone: '+91 99887 76655',
    type: 'Studio Boss',
    notes: 'Corporate event agency. Pays strictly within 15 days.'
  },
  // Crew/Peers (Hired Crew/Freelancer)
  {
    id: 'c5',
    name: 'Arjun Nair (Gimbal Op)',
    email: 'arjun.gimbal@gmail.com',
    phone: '+91 94433 22110',
    type: 'Hired Crew/Freelancer',
    notes: 'Excellent stabilizer operator. Charges ₹15,000/day. Owns DJI Ronin 4D.',
  },
  {
    id: 'c6',
    name: 'Meera Shah (Drone Pilot)',
    email: 'meera.drone@outlook.com',
    phone: '+91 95566 77889',
    type: 'Hired Crew/Freelancer',
    notes: 'DGCA licensed. Owns Mavic 3 Pro. Charges ₹12,000/day.',
  },
  {
    id: 'c7',
    name: 'Zane Malik (Colorist/Editor)',
    email: 'zane.edit@gmail.com',
    phone: '+91 92211 44332',
    type: 'Hired Crew/Freelancer',
    notes: 'Expert in DaVinci Resolve. Turnaround: 48 hours for teasers.'
  }
];

export const INITIAL_PROJECTS: Project[] = [
  {
    id: 'p1',
    title: 'Anya & Dev Royal Wedding',
    date: '2026-07-04',
    slot: 'Full Day',
    location: 'Udaipur Palace Resorts',
    status: 'Confirmed',
    role: 'I am Lead',
    clientId: 'c1',
    crewIds: ['c5', 'c6'],
    totalBudget: 250000
  },
  {
    id: 'p2',
    title: 'Luxe Living Property Stills',
    date: '2026-07-15',
    slot: 'Evening',
    location: 'Skyline Penthouse, Worli',
    status: 'Inquiry',
    role: 'I am Lead',
    clientId: 'c2',
    crewIds: ['c5'],
    totalBudget: 60000
  },
  {
    id: 'p3',
    title: 'Samsung S26 Launch Event',
    date: '2026-07-10',
    slot: 'Full Day',
    location: 'Grand Hyatt, Mumbai',
    status: 'Confirmed',
    role: 'I am Associate',
    studioBossId: 'c4',
    dayRate: 20000
  },
  {
    id: 'p4',
    title: 'Aditya & Kiara Destination Film',
    date: '2026-06-25',
    slot: 'Full Day',
    location: 'Della Resorts, Lonavala',
    status: 'Completed',
    role: 'I am Associate',
    studioBossId: 'c3',
    dayRate: 25000
  },
  {
    id: 'p5',
    title: 'Vogue Editorial Shoot',
    date: '2026-07-22',
    slot: 'Day',
    location: 'Mehboob Studios, Bandra',
    status: 'Inquiry',
    role: 'I am Associate',
    studioBossId: 'c3',
    dayRate: 18000
  }
];

export const INITIAL_TRANSACTIONS: Transaction[] = [
  // Income Invoices
  {
    id: 't1',
    type: 'Income Invoice',
    amount: 250000,
    dueDate: '2026-07-10',
    paymentStatus: 'Deposit Paid',
    projectId: 'p1',
    recipientName: 'Kabir Mehta',
    recipientUpi: 'kabirmehta@oksbi'
  },
  {
    id: 't2',
    type: 'Income Invoice',
    amount: 60000,
    dueDate: '2026-07-25',
    paymentStatus: 'Unpaid',
    projectId: 'p2',
    recipientName: 'Kabir Mehta',
    recipientUpi: 'kabirmehta@oksbi'
  },
  // Day-rate owed to Kabir from Pooja (Samsung shoot)
  {
    id: 't3',
    type: 'Income Invoice',
    amount: 20000,
    dueDate: '2026-07-15',
    paymentStatus: 'Unpaid',
    projectId: 'p3',
    recipientName: 'Kabir Mehta',
    recipientUpi: 'kabirmehta@oksbi'
  },
  // Day-rate already paid to Kabir from Vikram (Aditya & Kiara)
  {
    id: 't4',
    type: 'Income Invoice',
    amount: 25000,
    dueDate: '2026-06-30',
    paymentStatus: 'Fully Paid',
    projectId: 'p4',
    recipientName: 'Kabir Mehta',
    recipientUpi: 'kabirmehta@oksbi'
  },
  // Crew Expenses paid/unpaid by Kabir
  {
    id: 't5',
    type: 'Crew Expense Payout',
    amount: 15000,
    dueDate: '2026-07-06',
    paymentStatus: 'Unpaid',
    projectId: 'p1',
    recipientName: 'Arjun Nair (Gimbal Op)',
    recipientUpi: 'arjunnair@okhdfc'
  },
  {
    id: 't6',
    type: 'Crew Expense Payout',
    amount: 12000,
    dueDate: '2026-07-06',
    paymentStatus: 'Unpaid',
    projectId: 'p1',
    recipientName: 'Meera Shah (Drone Pilot)',
    recipientUpi: 'meerashah@okaxis'
  }
];
