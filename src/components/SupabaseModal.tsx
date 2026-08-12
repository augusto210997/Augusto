import React, { useState, useEffect } from 'react';
import {
  X,
  Database,
  Check,
  Copy,
  RefreshCw,
  ExternalLink,
  ShieldCheck,
  AlertTriangle,
  Code,
  ArrowRight,
  Info
} from 'lucide-react';
import { SupabaseConfig } from '../types';
import {
  getStoredSupabaseConfig,
  saveSupabaseConfig,
  testSupabaseConnection,
  syncLocalContactsToSupabase,
  SUPABASE_SQL_SCHEMA,
  clearSupabaseConfig,
} from '../lib/supabase';

interface SupabaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfigSaved: () => void;
  isCurrentlyConnected: boolean;
}

export const SupabaseModal: React.FC<SupabaseModalProps> = ({
  isOpen,
  onClose,
  onConfigSaved,
  isCurrentlyConnected,
}) => {
  const [url, setUrl] = useState('');
  const [anonKey, setAnonKey] = useState('');
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    success?: boolean;
    message?: string;
    tableExists?: boolean;
  } | null>(null);

  const [copiedSql, setCopiedSql] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState<{ success?: boolean; message?: string } | null>(null);
  const [activeTab, setActiveTab] = useState<'config' | 'sql'>('config');

  useEffect(() => {
    if (isOpen) {
      const current = getStoredSupabaseConfig();
      setUrl(current.url);
      setAnonKey(current.anonKey);
      setTestResult(null);
      setSyncResult(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleTestConnection = async () => {
    setTesting(true);
    setTestResult(null);
    const result = await testSupabaseConnection({ url, anonKey });
    setTesting(false);
    setTestResult(result);
  };

  const handleSaveConfig = async () => {
    saveSupabaseConfig({ url, anonKey });
    onConfigSaved();
    // Test automatically on save
    await handleTestConnection();
  };

  const handleDisconnect = () => {
    clearSupabaseConfig();
    setUrl('');
    setAnonKey('');
    setTestResult(null);
    onConfigSaved();
  };

  const handleCopySql = () => {
    navigator.clipboard.writeText(SUPABASE_SQL_SCHEMA);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2500);
  };

  const handleSyncData = async () => {
    setSyncing(true);
    setSyncResult(null);
    const result = await syncLocalContactsToSupabase({ url, anonKey });
    setSyncing(false);
    setSyncResult(result);
    if (result.success) {
      onConfigSaved();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-2xl my-8 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-100 bg-slate-50/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-semibold">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Configuração do Supabase
              </h2>
              <p className="text-xs text-slate-500">
                Conecte seu aplicativo ao banco de dados PostgreSQL do Supabase
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            id="btn-close-supabase-modal"
            className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 bg-slate-100/60 px-5 pt-3 gap-2">
          <button
            onClick={() => setActiveTab('config')}
            id="tab-config"
            className={`px-4 py-2.5 text-xs font-semibold rounded-t-lg transition-colors cursor-pointer ${
              activeTab === 'config'
                ? 'bg-white text-emerald-800 border-t border-x border-slate-200 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            1. Credenciais de Conexão
          </button>
          <button
            onClick={() => setActiveTab('sql')}
            id="tab-sql"
            className={`px-4 py-2.5 text-xs font-semibold rounded-t-lg transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'sql'
                ? 'bg-white text-emerald-800 border-t border-x border-slate-200 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Code className="w-3.5 h-3.5" />
            2. Script SQL da Tabela
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {activeTab === 'config' ? (
            <>
              {/* Instructions Callout */}
              <div className="p-4 bg-emerald-50/60 rounded-xl border border-emerald-100 text-xs text-emerald-900 space-y-2">
                <div className="flex items-center gap-2 font-semibold text-emerald-800">
                  <Info className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Como conectar em 3 passos simples:</span>
                </div>
                <ol className="list-decimal list-inside space-y-1 pl-1 text-slate-700">
                  <li>Acesse seu painel no <a href="https://supabase.com" target="_blank" rel="noopener noreferrer" className="underline font-medium text-emerald-700 inline-flex items-center gap-0.5">supabase.com <ExternalLink className="w-3 h-3 inline" /></a></li>
                  <li>No seu projeto, vá em <b>Project Settings → API</b> e copie a <b>Project URL</b> e a chave <b>anon/public API key</b>.</li>
                  <li>Execute o script da aba <b>"2. Script SQL da Tabela"</b> no SQL Editor do Supabase para criar a estrutura necessária.</li>
                </ol>
              </div>

              {/* Form Inputs */}
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Supabase Project URL
                  </label>
                  <input
                    type="url"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://xyzcompany.supabase.co"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Supabase Anon / Public API Key
                  </label>
                  <input
                    type="password"
                    value={anonKey}
                    onChange={(e) => setAnonKey(e.target.value)}
                    placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs font-mono text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                  />
                </div>
              </div>

              {/* Test & Status Feedback */}
              {testResult && (
                <div
                  className={`p-4 rounded-xl text-xs border ${
                    testResult.success
                      ? testResult.tableExists === false
                        ? 'bg-amber-50 border-amber-200 text-amber-900'
                        : 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-rose-50 border-rose-200 text-rose-900'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    {testResult.success ? (
                      <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                    )}
                    <div className="space-y-1">
                      <p className="font-semibold">{testResult.message}</p>
                      {testResult.tableExists === false && (
                        <button
                          onClick={() => setActiveTab('sql')}
                          className="mt-2 text-xs font-bold text-amber-800 underline inline-flex items-center gap-1 hover:text-amber-950"
                        >
                          Ir para aba do Script SQL <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Sync section if connected */}
              {isCurrentlyConnected && (
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">Sincronização de Dados Locais</h4>
                      <p className="text-[11px] text-slate-500">
                        Envie os contatos salvos no modo offline para a nuvem do Supabase.
                      </p>
                    </div>
                    <button
                      onClick={handleSyncData}
                      disabled={syncing}
                      className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
                      {syncing ? 'Sincronizando...' : 'Sincronizar Agora'}
                    </button>
                  </div>
                  {syncResult && (
                    <p className={`text-xs font-medium ${syncResult.success ? 'text-emerald-700' : 'text-rose-600'}`}>
                      {syncResult.message}
                    </p>
                  )}
                </div>
              )}
            </>
          ) : (
            /* SQL Script Tab */
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Script SQL para o Supabase</h3>
                  <p className="text-xs text-slate-500">
                    Execute este código no <b>SQL Editor</b> do Supabase para criar a tabela de contatos.
                  </p>
                </div>
                <button
                  onClick={handleCopySql}
                  id="btn-copy-sql"
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg shadow-2xs transition-colors cursor-pointer"
                >
                  {copiedSql ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedSql ? 'Copiado!' : 'Copiar Código SQL'}</span>
                </button>
              </div>

              <div className="relative bg-slate-950 text-emerald-400 p-4 rounded-xl border border-slate-800 font-mono text-xs overflow-x-auto max-h-72 leading-relaxed">
                <pre>{SUPABASE_SQL_SCHEMA}</pre>
              </div>

              <div className="p-3.5 bg-emerald-50 text-emerald-900 rounded-lg text-xs border border-emerald-200 flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-semibold text-emerald-950">Solução para erro de RLS (Row Level Security):</p>
                  <p className="text-slate-700 leading-relaxed">
                    A política RLS deste script habilita permissões para a chave pública (<code className="bg-emerald-100 text-emerald-900 px-1 py-0.5 rounded font-mono text-[11px]">anon</code>), corrigindo o erro <i>"new row violates row-level security policy"</i>. Execute este script atualizado no <b>SQL Editor</b> do seu Supabase.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between gap-3">
          {isCurrentlyConnected ? (
            <button
              onClick={handleDisconnect}
              className="text-xs font-medium text-rose-600 hover:text-rose-800 hover:underline cursor-pointer"
            >
              Desconectar Supabase
            </button>
          ) : (
            <span className="text-xs text-slate-400">Modo local ativo por padrão</span>
          )}

          <div className="flex items-center gap-2">
            <button
              onClick={handleTestConnection}
              disabled={testing || !url || !anonKey}
              className="px-3.5 py-2 rounded-lg text-xs font-medium text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 transition-colors cursor-pointer disabled:opacity-50"
            >
              {testing ? 'Testando...' : 'Testar Conexão'}
            </button>
            <button
              onClick={handleSaveConfig}
              className="px-4 py-2 rounded-lg text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 transition-colors cursor-pointer"
            >
              Salvar e Conectar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
