import React, { useState, useEffect, useMemo } from 'react';
import {
  fetchContacts,
  saveContact,
  deleteContact,
  toggleFavoriteContact,
  getStoredSupabaseConfig,
  saveLocalContacts,
} from './lib/supabase';
import { Contact, FilterOptions, ViewMode } from './types';
import { Header } from './components/Header';
import { StatsBanner } from './components/StatsBanner';
import { ContactFilters } from './components/ContactFilters';
import { ContactCard } from './components/ContactCard';
import { ContactDetailModal } from './components/ContactDetailModal';
import { ContactFormModal } from './components/ContactFormModal';
import { SupabaseModal } from './components/SupabaseModal';
import { ExportImportModal } from './components/ExportImportModal';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { Users, UserPlus, RefreshCw, AlertCircle, Database } from 'lucide-react';

export default function App() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSupabaseConnected, setIsSupabaseConnected] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // View & Filter States
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [filters, setFilters] = useState<FilterOptions>({
    search: '',
    tag: '',
    favoritesOnly: false,
    sortBy: 'name',
    sortOrder: 'asc',
  });

  // Modal Control States
  const [isSupabaseModalOpen, setIsSupabaseModalOpen] = useState(false);
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  // Selected Contact
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [editingContact, setEditingContact] = useState<Contact | null>(null);
  const [deletingContact, setDeletingContact] = useState<Contact | null>(null);

  // Load Contacts
  const loadData = async () => {
    setLoading(true);
    setErrorMessage(null);

    const res = await fetchContacts();
    setContacts(res.contacts);
    setIsSupabaseConnected(res.isOnlineSupabase);
    if (res.error) {
      setErrorMessage(res.error);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  // Compute list of all unique tags from contacts
  const allTags = useMemo(() => {
    const tagSet = new Set<string>();
    contacts.forEach((c) => {
      if (Array.isArray(c.tags)) {
        c.tags.forEach((t) => tagSet.add(t));
      }
    });
    return Array.from(tagSet);
  }, [contacts]);

  // Filter & Sort contacts
  const filteredContacts = useMemo(() => {
    return contacts
      .filter((c) => {
        // Search filter (Name, Email, Phone, Company, Notes)
        if (filters.search.trim()) {
          const q = filters.search.toLowerCase().trim();
          const matchName = c.name.toLowerCase().includes(q);
          const matchEmail = c.email?.toLowerCase().includes(q);
          const matchPhone = c.phone.includes(q) || c.secondary_phone?.includes(q);
          const matchCompany = c.company?.toLowerCase().includes(q) || c.job_title?.toLowerCase().includes(q);
          const matchNotes = c.notes?.toLowerCase().includes(q);
          if (!matchName && !matchEmail && !matchPhone && !matchCompany && !matchNotes) {
            return false;
          }
        }

        // Tag filter
        if (filters.tag && (!c.tags || !c.tags.includes(filters.tag))) {
          return false;
        }

        // Favorites filter
        if (filters.favoritesOnly && !c.is_favorite) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        let comparison = 0;
        if (filters.sortBy === 'name') {
          comparison = a.name.localeCompare(b.name, 'pt-BR');
        } else if (filters.sortBy === 'company') {
          const compA = a.company || '';
          const compB = b.company || '';
          comparison = compA.localeCompare(compB, 'pt-BR');
        } else if (filters.sortBy === 'created_at') {
          comparison = new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        }

        return filters.sortOrder === 'asc' ? comparison : -comparison;
      });
  }, [contacts, filters]);

  // Handlers
  const handleSaveContact = async (
    data: Omit<Contact, 'created_at' | 'updated_at'> & { id?: string }
  ) => {
    const result = await saveContact(data);
    setIsSupabaseConnected(result.isOnlineSupabase);
    await loadData();
  };

  const handleDeleteContact = async (contact: Contact) => {
    const result = await deleteContact(contact.id);
    setIsSupabaseConnected(result.isOnlineSupabase);
    await loadData();
    if (selectedContact?.id === contact.id) {
      setSelectedContact(null);
      setIsDetailModalOpen(false);
    }
  };

  const handleToggleFavorite = async (contact: Contact) => {
    const result = await toggleFavoriteContact(contact);
    setIsSupabaseConnected(result.isOnlineSupabase);
    setContacts((prev) =>
      prev.map((c) => (c.id === contact.id ? { ...c, is_favorite: !c.is_favorite } : c))
    );
    if (selectedContact?.id === contact.id) {
      setSelectedContact({ ...selectedContact, is_favorite: !selectedContact.is_favorite });
    }
  };

  const handleImportContacts = async (importedList: Contact[]) => {
    for (const c of importedList) {
      await saveContact(c);
    }
    await loadData();
  };

  return (
    <div className="min-h-screen bg-slate-100/70 text-slate-800 flex flex-col font-sans antialiased">
      {/* App Header */}
      <Header
        isSupabaseConnected={isSupabaseConnected}
        onOpenSupabaseModal={() => setIsSupabaseModalOpen(true)}
        onOpenNewContactModal={() => {
          setEditingContact(null);
          setIsFormModalOpen(true);
        }}
        onOpenExportModal={() => setIsExportModalOpen(true)}
        totalContacts={contacts.length}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Supabase Banner Warning if Offline */}
        {!isSupabaseConnected && (
          <div className="mb-6 p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-2xs">
            <div className="flex items-center gap-2.5">
              <Database className="w-4 h-4 text-amber-600 shrink-0" />
              <span>
                <b>Modo de Armazenamento Local Ativo:</b> Seus contatos estão sendo salvos no navegador. Conecte ao <b>Supabase</b> para sincronizar na nuvem de forma persistente.
              </span>
            </div>
            <button
              onClick={() => setIsSupabaseModalOpen(true)}
              className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-semibold rounded-lg shrink-0 transition-colors cursor-pointer"
            >
              Conectar ao Supabase
            </button>
          </div>
        )}

        {/* Top Summary Stats */}
        <StatsBanner
          contacts={contacts}
          isSupabaseConnected={isSupabaseConnected}
          onOpenSupabaseModal={() => setIsSupabaseModalOpen(true)}
        />

        {/* Filter & Search Bar */}
        <ContactFilters
          filters={filters}
          onFilterChange={(updated) => setFilters((prev) => ({ ...prev, ...updated }))}
          allTags={allTags}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          onClearFilters={() =>
            setFilters({
              search: '',
              tag: '',
              favoritesOnly: false,
              sortBy: 'name',
              sortOrder: 'asc',
            })
          }
        />

        {/* Error Notification */}
        {errorMessage && (
          <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{errorMessage}</span>
            </div>
            <button
              onClick={loadData}
              className="text-xs font-semibold text-rose-700 underline hover:text-rose-900"
            >
              Tentar novamente
            </button>
          </div>
        )}

        {/* Loading State */}
        {loading ? (
          <div className="py-20 text-center space-y-3">
            <RefreshCw className="w-8 h-8 text-blue-600 animate-spin mx-auto" />
            <p className="text-xs text-slate-500 font-medium">Carregando seus contatos...</p>
          </div>
        ) : filteredContacts.length === 0 ? (
          /* Empty State */
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center my-6 space-y-4 max-w-md mx-auto shadow-2xs">
            <div className="w-16 h-16 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
              <Users className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Nenhum contato encontrado
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                {filters.search || filters.tag || filters.favoritesOnly
                  ? 'Nenhum resultado corresponde aos filtros aplicados.'
                  : 'Comece adicionando seu primeiro contato para organizar sua agenda.'}
              </p>
            </div>
            {filters.search || filters.tag || filters.favoritesOnly ? (
              <button
                onClick={() =>
                  setFilters({
                    search: '',
                    tag: '',
                    favoritesOnly: false,
                    sortBy: 'name',
                    sortOrder: 'asc',
                  })
                }
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
              >
                Limpar Filtros
              </button>
            ) : (
              <button
                onClick={() => {
                  setEditingContact(null);
                  setIsFormModalOpen(true);
                }}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg transition-colors inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <UserPlus className="w-4 h-4" /> Cadastrar Contato
              </button>
            )}
          </div>
        ) : (
          /* Contact Cards List / Grid */
          <div
            className={
              viewMode === 'grid'
                ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4'
                : 'space-y-3'
            }
          >
            {filteredContacts.map((contact) => (
              <ContactCard
                key={contact.id}
                contact={contact}
                viewMode={viewMode}
                onSelect={(c) => {
                  setSelectedContact(c);
                  setIsDetailModalOpen(true);
                }}
                onEdit={(c) => {
                  setEditingContact(c);
                  setIsFormModalOpen(true);
                }}
                onDelete={(c) => {
                  setDeletingContact(c);
                  setIsDeleteModalOpen(true);
                }}
                onToggleFavorite={handleToggleFavorite}
              />
            ))}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-4 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
          <p>© {new Date().getFullYear()} Cadastro de Contatos • Integrado ao Supabase</p>
          <div className="flex items-center gap-3 text-slate-400">
            <button
              onClick={() => setIsSupabaseModalOpen(true)}
              className="hover:text-slate-600 underline cursor-pointer"
            >
              Configuração do Supabase
            </button>
            <span>•</span>
            <button
              onClick={() => setIsExportModalOpen(true)}
              className="hover:text-slate-600 underline cursor-pointer"
            >
              Backup & Exportação
            </button>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <SupabaseModal
        isOpen={isSupabaseModalOpen}
        onClose={() => setIsSupabaseModalOpen(false)}
        onConfigSaved={loadData}
        isCurrentlyConnected={isSupabaseConnected}
      />

      <ContactFormModal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        onSave={handleSaveContact}
        initialContact={editingContact}
        existingTags={allTags}
      />

      <ContactDetailModal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        contact={selectedContact}
        onEdit={(c) => {
          setEditingContact(c);
          setIsFormModalOpen(true);
        }}
        onDelete={(c) => {
          setDeletingContact(c);
          setIsDeleteModalOpen(true);
        }}
        onToggleFavorite={handleToggleFavorite}
      />

      <ExportImportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        contacts={contacts}
        onImportContacts={handleImportContacts}
      />

      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        contact={deletingContact}
        onConfirmDelete={handleDeleteContact}
      />
    </div>
  );
}
