import React, { useState } from 'react';
import { X, Download, Upload, FileText, Check, AlertCircle } from 'lucide-react';
import { Contact } from '../types';

interface ExportImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  contacts: Contact[];
  onImportContacts: (imported: Contact[]) => Promise<void>;
}

export const ExportImportModal: React.FC<ExportImportModalProps> = ({
  isOpen,
  onClose,
  contacts,
  onImportContacts,
}) => {
  const [activeTab, setActiveTab] = useState<'export' | 'import'>('export');
  const [importText, setImportText] = useState('');
  const [importStatus, setImportStatus] = useState<{ success?: boolean; message?: string } | null>(null);
  const [importing, setImporting] = useState(false);

  if (!isOpen) return null;

  const handleExportJSON = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(contacts, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `contatos_backup_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleExportCSV = () => {
    const headers = ['Nome', 'Telefone', 'Telefone 2', 'E-mail', 'Empresa', 'Cargo', 'Endereço', 'Categorias', 'Notas'];
    const rows = contacts.map((c) => [
      `"${c.name.replace(/"/g, '""')}"`,
      `"${c.phone.replace(/"/g, '""')}"`,
      `"${(c.secondary_phone || '').replace(/"/g, '""')}"`,
      `"${(c.email || '').replace(/"/g, '""')}"`,
      `"${(c.company || '').replace(/"/g, '""')}"`,
      `"${(c.job_title || '').replace(/"/g, '""')}"`,
      `"${(c.address || '').replace(/"/g, '""')}"`,
      `"${c.tags.join('; ')}"`,
      `"${(c.notes || '').replace(/"/g, '""')}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `contatos_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setImportText(content || '');
    };
    reader.readAsText(file);
  };

  const handleProcessImport = async () => {
    setImporting(true);
    setImportStatus(null);

    try {
      if (!importText.trim()) {
        setImportStatus({ success: false, message: 'Por favor, insira o conteúdo JSON ou selecione um arquivo válido.' });
        setImporting(false);
        return;
      }

      const parsed = JSON.parse(importText);
      if (!Array.isArray(parsed)) {
        throw new Error('O formato esperado deve ser uma lista de contatos [ {...}, {...} ].');
      }

      const validatedContacts: Contact[] = parsed.map((item: any, idx: number) => ({
        id: item.id || (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + idx)),
        name: item.name || item.Nome || 'Sem Nome',
        phone: item.phone || item.Telefone || '(00) 00000-0000',
        secondary_phone: item.secondary_phone || item['Telefone 2'] || undefined,
        email: item.email || item['E-mail'] || '',
        company: item.company || item.Empresa || undefined,
        job_title: item.job_title || item.Cargo || undefined,
        address: item.address || item['Endereço'] || undefined,
        notes: item.notes || item.Notas || undefined,
        tags: Array.isArray(item.tags) ? item.tags : ['Importado'],
        is_favorite: Boolean(item.is_favorite),
        created_at: item.created_at || new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }));

      await onImportContacts(validatedContacts);
      setImportStatus({
        success: true,
        message: `${validatedContacts.length} contatos importados e salvos com sucesso!`,
      });
      setImportText('');
    } catch (err: any) {
      setImportStatus({
        success: false,
        message: `Erro ao importar: ${err.message || 'JSON inválido.'}`,
      });
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-lg my-8 overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-100 bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-200 text-slate-700 flex items-center justify-center font-semibold">
              <Download className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Exportar & Importar</h2>
              <p className="text-xs text-slate-500">Faça backup ou restaure seus contatos</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-200 bg-slate-100/60 px-5 pt-3 gap-2">
          <button
            onClick={() => setActiveTab('export')}
            className={`px-4 py-2 text-xs font-semibold rounded-t-lg transition-colors cursor-pointer ${
              activeTab === 'export'
                ? 'bg-white text-blue-700 border-t border-x border-slate-200 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Exportar Backup
          </button>
          <button
            onClick={() => setActiveTab('import')}
            className={`px-4 py-2 text-xs font-semibold rounded-t-lg transition-colors cursor-pointer ${
              activeTab === 'import'
                ? 'bg-white text-blue-700 border-t border-x border-slate-200 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Importar Contatos
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          {activeTab === 'export' ? (
            <div className="space-y-4 text-xs text-slate-600">
              <p>
                Você tem <b>{contacts.length} contatos</b> cadastrados no momento. Escolha o formato desejado para baixar seu backup:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <button
                  onClick={handleExportCSV}
                  className="p-4 bg-slate-50 hover:bg-blue-50/50 border border-slate-200 hover:border-blue-300 rounded-xl flex flex-col items-center gap-2 text-center transition-all cursor-pointer group"
                >
                  <FileText className="w-8 h-8 text-blue-600 group-hover:scale-110 transition-transform" />
                  <div>
                    <span className="block font-bold text-slate-900 text-sm">Exportar para CSV</span>
                    <span className="text-[11px] text-slate-500">Compatível com Excel, Google Sheets</span>
                  </div>
                </button>

                <button
                  onClick={handleExportJSON}
                  className="p-4 bg-slate-50 hover:bg-emerald-50/50 border border-slate-200 hover:border-emerald-300 rounded-xl flex flex-col items-center gap-2 text-center transition-all cursor-pointer group"
                >
                  <Download className="w-8 h-8 text-emerald-600 group-hover:scale-110 transition-transform" />
                  <div>
                    <span className="block font-bold text-slate-900 text-sm">Exportar para JSON</span>
                    <span className="text-[11px] text-slate-500">Backup completo de sistema</span>
                  </div>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4 text-xs text-slate-600">
              <div>
                <label className="block font-semibold text-slate-800 mb-1">
                  Selecione um arquivo de backup (.json)
                </label>
                <input
                  type="file"
                  accept=".json,.txt"
                  onChange={handleFileUpload}
                  className="w-full text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-800 mb-1">
                  Ou cole o conteúdo JSON abaixo:
                </label>
                <textarea
                  rows={5}
                  value={importText}
                  onChange={(e) => setImportText(e.target.value)}
                  placeholder='[ { "name": "Exemplo", "phone": "(11) 98765-4321" } ]'
                  className="w-full p-3 font-mono text-[11px] border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>

              {importStatus && (
                <div
                  className={`p-3 rounded-lg flex items-center gap-2 font-medium ${
                    importStatus.success
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : 'bg-rose-50 text-rose-800 border border-rose-200'
                  }`}
                >
                  {importStatus.success ? <Check className="w-4 h-4 shrink-0 text-emerald-600" /> : <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />}
                  <span>{importStatus.message}</span>
                </div>
              )}

              <button
                onClick={handleProcessImport}
                disabled={importing || !importText.trim()}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <Upload className="w-4 h-4" />
                <span>{importing ? 'Importando...' : 'Confirmar Importação'}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
