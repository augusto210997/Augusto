import React from 'react';
import {
  X,
  Phone,
  Mail,
  Building2,
  MapPin,
  Calendar,
  FileText,
  Star,
  Edit2,
  Trash2,
  MessageCircle,
  Share2,
  Copy,
  Check,
  Tag,
  Camera,
  Maximize2
} from 'lucide-react';
import { Contact } from '../types';

interface ContactDetailModalProps {
  contact: Contact | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit: (contact: Contact) => void;
  onDelete: (contact: Contact) => void;
  onToggleFavorite: (contact: Contact) => void;
}

export const ContactDetailModal: React.FC<ContactDetailModalProps> = ({
  contact,
  isOpen,
  onClose,
  onEdit,
  onDelete,
  onToggleFavorite,
}) => {
  const [copied, setCopied] = React.useState(false);
  const [showFullPhoto, setShowFullPhoto] = React.useState(false);

  if (!isOpen || !contact) return null;

  const cleanPhone = contact.phone.replace(/\D/g, '');
  const whatsappUrl = `https://wa.me/55${cleanPhone}`;

  const getInitials = (name: string) => {
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  const handleShareOrCopy = () => {
    const info = `
*${contact.name}*
${contact.company ? `🏢 ${contact.company} (${contact.job_title || ''})` : ''}
📞 ${contact.phone}
${contact.email ? `✉️ ${contact.email}` : ''}
${contact.address ? `📍 ${contact.address}` : ''}
`.trim();

    navigator.clipboard.writeText(info);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-lg my-8 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Banner Header */}
        <div className="relative bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 p-6 text-white text-center">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-black/20 hover:bg-black/30 text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <button
            onClick={() => onToggleFavorite(contact)}
            className={`absolute top-4 left-4 p-2 rounded-full transition-colors cursor-pointer ${
              contact.is_favorite
                ? 'bg-amber-400 text-amber-950'
                : 'bg-black/20 hover:bg-black/30 text-white'
            }`}
            title="Favorito"
          >
            <Star className={`w-5 h-5 ${contact.is_favorite ? 'fill-amber-950' : ''}`} />
          </button>

          <div className="flex flex-col items-center">
            <div className="relative group mb-3">
              {contact.avatar_url ? (
                <button
                  type="button"
                  onClick={() => setShowFullPhoto(true)}
                  className="relative block rounded-full overflow-hidden border-4 border-white shadow-lg cursor-pointer group"
                  title="Clique para ver foto completa"
                >
                  <img
                    src={contact.avatar_url}
                    alt={contact.name}
                    className="w-20 h-20 object-cover group-hover:scale-105 transition-transform"
                  />
                  <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white">
                    <Maximize2 className="w-5 h-5" />
                  </div>
                </button>
              ) : (
                <div className="w-20 h-20 rounded-full bg-white/20 backdrop-blur-md text-white font-bold text-2xl flex items-center justify-center border-4 border-white shadow-lg">
                  {getInitials(contact.name)}
                </div>
              )}

              {/* Quick camera button to change avatar */}
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEdit(contact);
                }}
                className="absolute -bottom-1 -right-1 p-1.5 bg-white text-blue-600 rounded-full shadow-md hover:bg-blue-50 transition-colors cursor-pointer border border-slate-200"
                title="Alterar ou tirar foto do contato"
              >
                <Camera className="w-4 h-4" />
              </button>
            </div>

            <h2 className="text-xl font-bold tracking-tight">{contact.name}</h2>
            {contact.job_title || contact.company ? (
              <p className="text-xs text-blue-100 font-medium mt-0.5">
                {[contact.job_title, contact.company].filter(Boolean).join(' • ')}
              </p>
            ) : null}
          </div>
        </div>

        {/* Quick Action Bar */}
        <div className="flex items-center justify-around p-3 bg-slate-50 border-b border-slate-100">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center gap-1 text-xs text-emerald-700 hover:text-emerald-900 font-medium cursor-pointer"
          >
            <div className="w-9 h-9 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700">
              <MessageCircle className="w-5 h-5" />
            </div>
            <span>WhatsApp</span>
          </a>

          <a
            href={`tel:${contact.phone}`}
            className="flex flex-col items-center gap-1 text-xs text-blue-700 hover:text-blue-900 font-medium cursor-pointer"
          >
            <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-700">
              <Phone className="w-5 h-5" />
            </div>
            <span>Ligar</span>
          </a>

          {contact.email && (
            <a
              href={`mailto:${contact.email}`}
              className="flex flex-col items-center gap-1 text-xs text-indigo-700 hover:text-indigo-900 font-medium cursor-pointer"
            >
              <div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700">
                <Mail className="w-5 h-5" />
              </div>
              <span>E-mail</span>
            </a>
          )}

          <button
            onClick={handleShareOrCopy}
            className="flex flex-col items-center gap-1 text-xs text-slate-700 hover:text-slate-900 font-medium cursor-pointer"
          >
            <div className="w-9 h-9 rounded-full bg-slate-200 flex items-center justify-center text-slate-700">
              {copied ? <Check className="w-5 h-5 text-emerald-600" /> : <Share2 className="w-5 h-5" />}
            </div>
            <span>{copied ? 'Copiado!' : 'Copiar'}</span>
          </button>
        </div>

        {/* Details Body */}
        <div className="p-6 space-y-4 overflow-y-auto flex-1 text-xs text-slate-700">
          {/* Phones */}
          <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 space-y-2">
            <div className="flex items-center gap-3">
              <Phone className="w-4 h-4 text-blue-600 shrink-0" />
              <div>
                <p className="text-[10px] text-slate-400 font-semibold uppercase">Telefone Principal</p>
                <p className="text-sm font-semibold text-slate-900">{contact.phone}</p>
              </div>
            </div>

            {contact.secondary_phone && (
              <div className="flex items-center gap-3 pt-2 border-t border-slate-200/60">
                <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                <div>
                  <p className="text-[10px] text-slate-400 font-semibold uppercase">Telefone Secundário</p>
                  <p className="text-xs font-medium text-slate-800">{contact.secondary_phone}</p>
                </div>
              </div>
            )}
          </div>

          {/* Email */}
          {contact.email && (
            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 flex items-center gap-3">
              <Mail className="w-4 h-4 text-indigo-600 shrink-0" />
              <div>
                <p className="text-[10px] text-slate-400 font-semibold uppercase">E-mail</p>
                <p className="text-xs font-semibold text-slate-900">{contact.email}</p>
              </div>
            </div>
          )}

          {/* Company & Title */}
          {(contact.company || contact.job_title) && (
            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 flex items-center gap-3">
              <Building2 className="w-4 h-4 text-purple-600 shrink-0" />
              <div>
                <p className="text-[10px] text-slate-400 font-semibold uppercase">Empresa & Cargo</p>
                <p className="text-xs font-semibold text-slate-900">
                  {contact.company || 'Não informada'}
                </p>
                {contact.job_title && (
                  <p className="text-xs text-slate-500">{contact.job_title}</p>
                )}
              </div>
            </div>
          )}

          {/* Address */}
          {contact.address && (
            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 flex items-start gap-3">
              <MapPin className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-[10px] text-slate-400 font-semibold uppercase">Endereço</p>
                <p className="text-xs text-slate-800 leading-relaxed">{contact.address}</p>
              </div>
            </div>
          )}

          {/* Birthdate */}
          {contact.birthdate && (
            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 flex items-center gap-3">
              <Calendar className="w-4 h-4 text-amber-600 shrink-0" />
              <div>
                <p className="text-[10px] text-slate-400 font-semibold uppercase">Data de Nascimento</p>
                <p className="text-xs font-semibold text-slate-900">
                  {new Date(contact.birthdate + 'T00:00:00').toLocaleDateString('pt-BR')}
                </p>
              </div>
            </div>
          )}

          {/* Tags */}
          {contact.tags.length > 0 && (
            <div>
              <p className="text-[10px] text-slate-400 font-semibold uppercase mb-1.5 flex items-center gap-1">
                <Tag className="w-3 h-3" /> Categorias / Tags
              </p>
              <div className="flex flex-wrap gap-1.5">
                {contact.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Notes */}
          {contact.notes && (
            <div className="p-3.5 bg-amber-50/50 rounded-xl border border-amber-200/80">
              <p className="text-[10px] text-amber-800 font-semibold uppercase mb-1 flex items-center gap-1">
                <FileText className="w-3.5 h-3.5 text-amber-600" /> Observações
              </p>
              <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed">
                {contact.notes}
              </p>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-3">
          <button
            onClick={() => {
              onClose();
              onDelete(contact);
            }}
            className="flex items-center gap-1.5 px-3 py-2 text-rose-600 hover:bg-rose-50 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            <span>Excluir</span>
          </button>

          <button
            onClick={() => {
              onClose();
              onEdit(contact);
            }}
            className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors cursor-pointer"
          >
            <Edit2 className="w-4 h-4" />
            <span>Editar Contato</span>
          </button>
        </div>
      </div>

      {/* Full Photo Modal */}
      {showFullPhoto && contact.avatar_url && (
        <div
          onClick={() => setShowFullPhoto(false)}
          className="fixed inset-0 z-60 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in cursor-pointer"
        >
          <div className="relative max-w-lg max-h-[85vh] p-2" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setShowFullPhoto(false)}
              className="absolute -top-12 right-0 p-2 text-white/80 hover:text-white bg-white/10 rounded-full transition-colors cursor-pointer"
            >
              <X className="w-6 h-6" />
            </button>
            <img
              src={contact.avatar_url}
              alt={contact.name}
              className="max-w-full max-h-[80vh] rounded-2xl object-contain shadow-2xl border border-white/20"
            />
            <p className="text-center text-white text-sm font-semibold mt-3">{contact.name}</p>
          </div>
        </div>
      )}
    </div>
  );
};
