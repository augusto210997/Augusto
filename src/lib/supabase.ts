import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Contact, SupabaseConfig, SyncResult } from '../types';
import { INITIAL_CONTACTS } from '../data/initialContacts';

const SUPABASE_CONFIG_STORAGE_KEY = 'cadastro_contatos_supabase_config';
const LOCAL_CONTACTS_STORAGE_KEY = 'cadastro_contatos_local_data_v1';

// SQL Schema script for user to run in Supabase SQL Editor
export const SUPABASE_SQL_SCHEMA = `-- Script SQL para criar a tabela de contatos no Supabase com Políticas de Privacidade (RLS)
-- Copie e cole este código no 'SQL Editor' do seu painel Supabase (https://supabase.com)

-- 1. Criar a tabela de contatos
CREATE TABLE IF NOT EXISTS public.contacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE DEFAULT auth.uid(),
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT NOT NULL,
  secondary_phone TEXT,
  company TEXT,
  job_title TEXT,
  address TEXT,
  notes TEXT,
  tags TEXT[] DEFAULT '{}',
  is_favorite BOOLEAN DEFAULT false,
  birthdate DATE,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Habilitar Segurança em Nível de Linha (Row Level Security - RLS)
ALTER TABLE public.contacts ENABLE ROW LEVEL SECURITY;

-- 3. Limpar políticas anteriores para evitar conflitos
DROP POLICY IF EXISTS "Acesso público total a contatos" ON public.contacts;
DROP POLICY IF EXISTS "Acesso privado por usuário - SELECT" ON public.contacts;
DROP POLICY IF EXISTS "Acesso privado por usuário - INSERT" ON public.contacts;
DROP POLICY IF EXISTS "Acesso privado por usuário - UPDATE" ON public.contacts;
DROP POLICY IF EXISTS "Acesso privado por usuário - DELETE" ON public.contacts;
DROP POLICY IF EXISTS "Permitir acesso total temporário" ON public.contacts;
DROP POLICY IF EXISTS "Permitir acesso anon e autenticado" ON public.contacts;

-- ==============================================================================
-- OPÇÃO 1 (PADRÃO PARA O APP SEM LOGIN): Permitir acesso via Chave Pública (anon)
-- Resolve o erro "new row violates row-level security policy"
-- ==============================================================================
CREATE POLICY "Permitir acesso anon e autenticado"
  ON public.contacts
  FOR ALL
  TO public
  USING (true)
  WITH CHECK (true);

-- ==============================================================================
-- OPÇÃO 2 (PRIVACIDADE E ISOLAMENTO POR USUÁRIO LOGADO):
-- Se você implementar login com Supabase Auth no futuro e quiser que cada usuário
-- veja APENAS seus próprios contatos, remova a OPÇÃO 1 acima e descomente abaixo:
-- ==============================================================================
/*
CREATE POLICY "Acesso privado por usuário - SELECT"
  ON public.contacts FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Acesso privado por usuário - INSERT"
  ON public.contacts FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Acesso privado por usuário - UPDATE"
  ON public.contacts FOR UPDATE TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Acesso privado por usuário - DELETE"
  ON public.contacts FOR DELETE TO authenticated
  USING (auth.uid() = user_id);
*/

-- 4. Trigger de atualização automática da data/hora (updated_at)
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS set_contacts_updated_at ON public.contacts;
CREATE TRIGGER set_contacts_updated_at
  BEFORE UPDATE ON public.contacts
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- 5. Criar índices de performance
CREATE INDEX IF NOT EXISTS idx_contacts_user_id ON public.contacts(user_id);
CREATE INDEX IF NOT EXISTS idx_contacts_name ON public.contacts(name);
CREATE INDEX IF NOT EXISTS idx_contacts_email ON public.contacts(email);
`;

// Retrieve initial Supabase Config from localStorage or .env
export function getStoredSupabaseConfig(): SupabaseConfig {
  const envUrl = import.meta.env.VITE_SUPABASE_URL || '';
  const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

  try {
    const saved = localStorage.getItem(SUPABASE_CONFIG_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.url && parsed.anonKey) {
        return parsed;
      }
    }
  } catch (e) {
    console.warn('Erro ao ler config do Supabase do localStorage', e);
  }

  return { url: envUrl, anonKey: envKey };
}

export function saveSupabaseConfig(config: SupabaseConfig): void {
  try {
    localStorage.setItem(SUPABASE_CONFIG_STORAGE_KEY, JSON.stringify(config));
  } catch (e) {
    console.error('Erro ao salvar config do Supabase', e);
  }
}

export function clearSupabaseConfig(): void {
  localStorage.removeItem(SUPABASE_CONFIG_STORAGE_KEY);
}

// Global active client singleton
let activeClient: SupabaseClient | null = null;
let currentConfigKey = '';

export function getSupabaseClient(config?: SupabaseConfig): SupabaseClient | null {
  const activeConfig = config || getStoredSupabaseConfig();
  if (!activeConfig.url || !activeConfig.anonKey) {
    activeClient = null;
    return null;
  }

  const configKey = `${activeConfig.url}_${activeConfig.anonKey}`;
  if (!activeClient || currentConfigKey !== configKey) {
    try {
      activeClient = createClient(activeConfig.url, activeConfig.anonKey, {
        auth: { persistSession: false },
      });
      currentConfigKey = configKey;
    } catch (e) {
      console.error('Erro ao inicializar cliente Supabase:', e);
      activeClient = null;
    }
  }

  return activeClient;
}

// Test Connection
export async function testSupabaseConnection(config: SupabaseConfig): Promise<{ success: boolean; message: string; tableExists?: boolean }> {
  if (!config.url || !config.anonKey) {
    return { success: false, message: 'URL e Chave Anônima são obrigatórias.' };
  }

  try {
    const testClient = createClient(config.url, config.anonKey, {
      auth: { persistSession: false },
    });

    // Try selecting 1 row from contacts
    const { error } = await testClient.from('contacts').select('id').limit(1);

    if (error) {
      if (error.code === '42P01' || error.message.includes('relation "public.contacts" does not exist') || error.message.includes('does not exist')) {
        return {
          success: true,
          tableExists: false,
          message: 'Conectado ao Supabase! Porém a tabela "contacts" ainda não foi criada. Utilize o script SQL fornecido para criá-la.',
        };
      }
      return { success: false, message: `Erro no Supabase: ${error.message}` };
    }

    return {
      success: true,
      tableExists: true,
      message: 'Conexão com o Supabase estabelecida com sucesso e tabela "contacts" pronta!',
    };
  } catch (err: any) {
    return {
      success: false,
      message: `Falha na conexão: ${err.message || 'Verifique sua URL e Chave.'}`,
    };
  }
}

// LOCAL STORAGE PERSISTENCE (FALLBACK)
export function getLocalContacts(): Contact[] {
  try {
    const data = localStorage.getItem(LOCAL_CONTACTS_STORAGE_KEY);
    if (data) {
      const parsed = JSON.parse(data);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (e) {
    console.error('Erro ao ler contatos locais:', e);
  }
  // Initialize with initial contacts
  saveLocalContacts(INITIAL_CONTACTS);
  return INITIAL_CONTACTS;
}

export function saveLocalContacts(contacts: Contact[]): void {
  try {
    localStorage.setItem(LOCAL_CONTACTS_STORAGE_KEY, JSON.stringify(contacts));
  } catch (e) {
    console.error('Erro ao salvar contatos locais:', e);
  }
}

// DATA OPERATIONS (Hybrid Supabase / LocalStorage)

export async function fetchContacts(): Promise<{ contacts: Contact[]; isOnlineSupabase: boolean; error?: string }> {
  const client = getSupabaseClient();
  if (!client) {
    return { contacts: getLocalContacts(), isOnlineSupabase: false };
  }

  try {
    const { data, error } = await client
      .from('contacts')
      .select('*')
      .order('name', { ascending: true });

    if (error) {
      console.warn('Erro ao carregar do Supabase, fallback local:', error.message);
      return {
        contacts: getLocalContacts(),
        isOnlineSupabase: false,
        error: `Supabase: ${error.message}`,
      };
    }

    // Convert Supabase database fields to Contact model
    const mapped: Contact[] = (data || []).map((row: any) => ({
      id: String(row.id),
      name: row.name || '',
      email: row.email || '',
      phone: row.phone || '',
      secondary_phone: row.secondary_phone || undefined,
      company: row.company || undefined,
      job_title: row.job_title || undefined,
      address: row.address || undefined,
      notes: row.notes || undefined,
      tags: Array.isArray(row.tags) ? row.tags : [],
      is_favorite: Boolean(row.is_favorite),
      birthdate: row.birthdate || undefined,
      avatar_url: row.avatar_url || undefined,
      created_at: row.created_at || new Date().toISOString(),
      updated_at: row.updated_at || new Date().toISOString(),
    }));

    // Cache to local storage as backup
    saveLocalContacts(mapped);

    return { contacts: mapped, isOnlineSupabase: true };
  } catch (err: any) {
    return {
      contacts: getLocalContacts(),
      isOnlineSupabase: false,
      error: err.message,
    };
  }
}

export async function saveContact(
  contactData: Omit<Contact, 'created_at' | 'updated_at'> & { id?: string }
): Promise<{ contact: Contact; isOnlineSupabase: boolean; error?: string }> {
  const now = new Date().toISOString();
  const isEditing = Boolean(contactData.id);
  const id = contactData.id || (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : String(Date.now()));

  const fullContact: Contact = {
    ...contactData,
    id,
    created_at: isEditing ? (contactData as any).created_at || now : now,
    updated_at: now,
  };

  const client = getSupabaseClient();

  if (client) {
    try {
      const payload = {
        name: fullContact.name,
        email: fullContact.email || null,
        phone: fullContact.phone,
        secondary_phone: fullContact.secondary_phone || null,
        company: fullContact.company || null,
        job_title: fullContact.job_title || null,
        address: fullContact.address || null,
        notes: fullContact.notes || null,
        tags: fullContact.tags || [],
        is_favorite: fullContact.is_favorite,
        birthdate: fullContact.birthdate || null,
        avatar_url: fullContact.avatar_url || null,
        updated_at: now,
      };

      if (isEditing) {
        const { error } = await client.from('contacts').update(payload).eq('id', id);
        if (error) throw error;
      } else {
        const { error } = await client.from('contacts').insert({
          ...payload,
          id: fullContact.id,
          created_at: now,
        });
        if (error) throw error;
      }

      // Update local cache
      const currentLocal = getLocalContacts();
      const updatedLocal = isEditing
        ? currentLocal.map((c) => (c.id === id ? fullContact : c))
        : [fullContact, ...currentLocal];
      saveLocalContacts(updatedLocal);

      return { contact: fullContact, isOnlineSupabase: true };
    } catch (err: any) {
      console.warn('Erro ao salvar no Supabase, salvando localmente:', err.message);
      // Fallback local edit/save
      saveToLocalStorageOnly(fullContact, isEditing);
      return { contact: fullContact, isOnlineSupabase: false, error: err.message };
    }
  }

  // Pure local storage save
  saveToLocalStorageOnly(fullContact, isEditing);
  return { contact: fullContact, isOnlineSupabase: false };
}

function saveToLocalStorageOnly(contact: Contact, isEditing: boolean) {
  const currentLocal = getLocalContacts();
  const updated = isEditing
    ? currentLocal.map((c) => (c.id === contact.id ? contact : c))
    : [contact, ...currentLocal];
  saveLocalContacts(updated);
}

export async function deleteContact(id: string): Promise<{ success: boolean; isOnlineSupabase: boolean; error?: string }> {
  const client = getSupabaseClient();

  // Always remove from local storage
  const currentLocal = getLocalContacts();
  saveLocalContacts(currentLocal.filter((c) => c.id !== id));

  if (client) {
    try {
      const { error } = await client.from('contacts').delete().eq('id', id);
      if (error) throw error;
      return { success: true, isOnlineSupabase: true };
    } catch (err: any) {
      return { success: true, isOnlineSupabase: false, error: err.message };
    }
  }

  return { success: true, isOnlineSupabase: false };
}

export async function toggleFavoriteContact(contact: Contact): Promise<{ updated: Contact; isOnlineSupabase: boolean }> {
  const updatedContact = { ...contact, is_favorite: !contact.is_favorite, updated_at: new Date().toISOString() };
  const res = await saveContact(updatedContact);
  return { updated: res.contact, isOnlineSupabase: res.isOnlineSupabase };
}

// Synchronize local storage contacts into Supabase table
export async function syncLocalContactsToSupabase(config?: SupabaseConfig): Promise<SyncResult> {
  const client = getSupabaseClient(config);
  if (!client) {
    return { success: false, message: 'Supabase não está configurado.' };
  }

  const localContacts = getLocalContacts();
  if (localContacts.length === 0) {
    return { success: true, message: 'Nenhum contato local para sincronizar.', syncedCount: 0 };
  }

  try {
    const payload = localContacts.map((c) => ({
      id: c.id.length > 30 ? c.id : undefined, // pass valid UUIDs if applicable or let Postgres auto-generate
      name: c.name,
      email: c.email || null,
      phone: c.phone,
      secondary_phone: c.secondary_phone || null,
      company: c.company || null,
      job_title: c.job_title || null,
      address: c.address || null,
      notes: c.notes || null,
      tags: c.tags || [],
      is_favorite: c.is_favorite || false,
      birthdate: c.birthdate || null,
      avatar_url: c.avatar_url || null,
      created_at: c.created_at,
      updated_at: c.updated_at,
    }));

    const { error } = await client.from('contacts').upsert(payload, { onConflict: 'id' });

    if (error) {
      throw error;
    }

    return {
      success: true,
      message: `${localContacts.length} contato(s) sincronizado(s) com sucesso no Supabase!`,
      syncedCount: localContacts.length,
    };
  } catch (err: any) {
    return {
      success: false,
      message: `Erro na sincronização: ${err.message || 'Verifique se a tabela "contacts" existe.'}`,
    };
  }
}
