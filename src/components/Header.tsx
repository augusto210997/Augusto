import React from 'react';
import { UserPlus, Database, Download, Sparkles, CheckCircle2, AlertCircle } from 'lucide-react';

interface HeaderProps {
  isSupabaseConnected: boolean;
  onOpenSupabaseModal: () => void;
  onOpenNewContactModal: () => void;
  onOpenExportModal: () => void;
  totalContacts: number;
}

export const Header: React.FC<HeaderProps> = ({
  isSupabaseConnected,
  onOpenSupabaseModal,
  onOpenNewContactModal,
  onOpenExportModal,
  totalContacts,
}) => {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-20 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between py-4 gap-4">
          {/* Logo & App Title */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-slate-900 tracking-tight">
                  Cadastro de Contatos
                </h1>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                  {totalContacts} {totalContacts === 1 ? 'contato' : 'contatos'}
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium">
                Gerenciador inteligente com banco de dados Supabase
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center flex-wrap gap-2.5 w-full sm:w-auto justify-end">
            {/* Supabase Status Pill */}
            <button
              onClick={onOpenSupabaseModal}
              id="btn-supabase-status"
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
                isSupabaseConnected
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                  : 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
              }`}
              title="Clique para configurar a integração com o Supabase"
            >
              <Database className="w-3.5 h-3.5" />
              <span>{isSupabaseConnected ? 'Supabase Conectado' : 'Modo Local / Configurar Supabase'}</span>
              {isSupabaseConnected ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <AlertCircle className="w-3.5 h-3.5 text-amber-600 animate-pulse" />
              )}
            </button>

            {/* Export / Import */}
            <button
              onClick={onOpenExportModal}
              id="btn-export-import"
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Exportar / Importar</span>
              <span className="sm:hidden">Backup</span>
            </button>

            {/* Add Contact Button */}
            <button
              onClick={onOpenNewContactModal}
              id="btn-add-new-contact"
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 shadow-sm transition-all cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>Novo Contato</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
