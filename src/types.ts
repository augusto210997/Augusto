export interface Contact {
  id: string;
  name: string;
  email: string;
  phone: string;
  secondary_phone?: string;
  company?: string;
  job_title?: string;
  address?: string;
  notes?: string;
  tags: string[];
  is_favorite: boolean;
  birthdate?: string;
  avatar_url?: string;
  created_at: string;
  updated_at: string;
}

export interface SupabaseConfig {
  url: string;
  anonKey: string;
}

export type ViewMode = 'grid' | 'list';

export interface FilterOptions {
  search: string;
  tag: string;
  favoritesOnly: boolean;
  sortBy: 'name' | 'company' | 'created_at';
  sortOrder: 'asc' | 'desc';
}

export interface SyncResult {
  success: boolean;
  message: string;
  syncedCount?: number;
}
