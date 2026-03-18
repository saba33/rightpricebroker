export type Role = 'admin' | 'broker';

export interface User {
  id: string; // Supabase uses UUID
  username: string;
  email?: string;
  role: Role;
  firstName: string;
  lastName: string;
  age?: number;
  phoneNumber?: string;
}

export type ListingSource = 'myhome.ge' | 'ss.ge' | 'Other';
export type ListingStatus = 'Newly Added' | 'In Negotiations' | 'Sold' | 'Rented' | 'Mortgaged';

export interface Listing {
  id: string;
  externalId: string;
  link: string;
  source: ListingSource;
  status: ListingStatus;
  createdAt: string;
  ownerId: string;
  brokerName?: string;
}
