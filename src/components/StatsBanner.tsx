import React from 'react';
import { Users, Star, Building2, Database } from 'lucide-react';
import { Contact } from '../types';

interface StatsBannerProps {
  contacts: Contact[];
  isSupabaseConnected: boolean;
  onOpenSupabaseModal: () => void;
}

export const StatsBanner: React.FC<StatsBannerProps> = ({
  contacts,
  isSupabaseConnected,
  onOpenSupabaseModal,
}) => {
  const total = contacts.length;
  const favorites = contacts.filter((c) => c.is_favorite).length;
  
  // Count unique companies
  const companies = new Set(
    contacts
      .map((c) => c.company?.trim())
      .filter((comp): comp is string => Boolean(comp && comp.length > 0))
  ).size;

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
      {/* Total Contacts */}
      <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-2xs flex items-center gap-3.5">
        <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
          <Users className="w-5 h-5" />
        </div>
        <div>
          <p className="text-xs font-medium text-slate-500">Total de Contatos</p>
          <p className="text-xl font-bold text-slate-900 tracking-tight">{total}</p>
        </div>
      </div>

      {/* Favorites */}
      <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-2xs flex items-center gap-3.5">
        <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-500 flex items-center justify-center shrink-0">
          <Star className="w-5 h-5 fill-amber-400" />
        </div>
        <div>
          <p className="text-xs font-medium text-slate-500">Favoritos</p>
          <p className="text-xl font-bold text-slate-900 tracking-tight">{favorites}</p>
        </div>
      </div>

      {/* Companies */}
      <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-2xs flex items-center gap-3.5">
        <div className="w-10 h-10 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
          <Building2 className="w-5 h-5" />
        </div>
        <div>
          <p className="text-xs font-medium text-slate-500">Empresas / Org.</p>
          <p className="text-xl font-bold text-slate-900 tracking-tight">{companies}</p>
        </div>
      </div>

      {/* Supabase Status Card */}
      <div 
        onClick={onOpenSupabaseModal}
        className={`p-4 rounded-xl border transition-all cursor-pointer flex items-center gap-3.5 ${
          isSupabaseConnected 
            ? 'bg-emerald-50/70 border-emerald-200 hover:bg-emerald-100/80' 
            : 'bg-amber-50/70 border-amber-200 hover:bg-amber-100/80'
        }`}
      >
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
          isSupabaseConnected ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
        }`}>
          <Database className="w-5 h-5" />
        </div>
        <div className="overflow-hidden">
          <p className="text-xs font-medium text-slate-500">Banco de Dados</p>
          <p className={`text-sm font-bold truncate ${isSupabaseConnected ? 'text-emerald-900' : 'text-amber-900'}`}>
            {isSupabaseConnected ? 'Supabase On' : 'Modo Offline/Local'}
          </p>
        </div>
      </div>
    </div>
  );
};
