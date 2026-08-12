import React from 'react';
import {
  Star,
  Phone,
  Mail,
  Building2,
  MoreVertical,
  Edit2,
  Trash2,
  ExternalLink,
  MessageCircle,
  Copy,
  Check
} from 'lucide-react';
import { Contact, ViewMode } from '../types';

interface ContactCardProps {
  contact: Contact;
  viewMode: ViewMode;
  onSelect: (contact: Contact) => void;
  onEdit: (contact: Contact) => void;
  onDelete: (contact: Contact) => void;
  onToggleFavorite: (contact: Contact) => void;
}

export const ContactCard: React.FC<ContactCardProps> = ({
  contact,
  viewMode,
  onSelect,
  onEdit,
  onDelete,
  onToggleFavorite,
}) => {
  const [copiedField, setCopiedField] = React.useState<string | null>(null);
  const [showMenu, setShowMenu] = React.useState(false);

  // Clean phone number for whatsapp link
  const cleanPhone = contact.phone.replace(/\D/g, '');
  const whatsappUrl = `https://wa.me/55${cleanPhone}`;

  const getInitials = (name: string) => {
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  const handleCopy = (e: React.MouseEvent, text: string, fieldName: string) => {
    e.stopPropagation();
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(null), 2000);
  };

  // Helper gradient backgrounds for fallback avatars
  const avatarGradients = [
    'from-blue-500 to-indigo-600',
    'from-emerald-500 to-teal-600',
    'from-purple-500 to-pink-600',
    'from-amber-500 to-orange-600',
    'from-cyan-500 to-blue-600',
  ];
  const charCodeSum = contact.name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const gradientClass = avatarGradients[charCodeSum % avatarGradients.length];

  if (viewMode === 'list') {
    return (
      <div 
        onClick={() => onSelect(contact)}
        className="bg-white rounded-xl border border-slate-200/80 p-3.5 hover:border-blue-300 hover:shadow-md transition-all cursor-pointer flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 group relative"
      >
        <div className="flex items-center gap-3 min-w-0 flex-1">
          {/* Avatar */}
          <div className="relative shrink-0">
            {contact.avatar_url ? (
              <img
                src={contact.avatar_url}
                alt={contact.name}
                className="w-11 h-11 rounded-full object-cover border border-slate-200"
              />
            ) : (
              <div className={`w-11 h-11 rounded-full bg-gradient-to-tr ${gradientClass} text-white font-bold text-sm flex items-center justify-center shadow-2xs shrink-0`}>
                {getInitials(contact.name)}
              </div>
            )}
            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggleFavorite(contact);
              }}
              className="absolute -bottom-1 -right-1 p-0.5 rounded-full bg-white border border-slate-200 shadow-2xs hover:scale-110 transition-transform cursor-pointer"
            >
              <Star
                className={`w-3.5 h-3.5 ${
                  contact.is_favorite ? 'fill-amber-400 text-amber-500' : 'text-slate-300'
                }`}
              />
            </button>
          </div>

          {/* Contact Main Info */}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors truncate">
                {contact.name}
              </h3>
            </div>
            <p className="text-xs text-slate-500 truncate flex items-center gap-2">
              {contact.job_title || contact.company ? (
                <span className="inline-flex items-center gap-1">
                  <Building2 className="w-3 h-3 text-slate-400 shrink-0" />
                  {[contact.job_title, contact.company].filter(Boolean).join(' - ')}
                </span>
              ) : (
                <span className="text-slate-400">Sem empresa cadastrada</span>
              )}
            </p>
          </div>
        </div>

        {/* Contact details: Phone & Email */}
        <div className="flex items-center gap-4 text-xs text-slate-600 min-w-0">
          <div className="hidden md:flex items-center gap-1.5 shrink-0">
            <Phone className="w-3.5 h-3.5 text-slate-400" />
            <span>{contact.phone}</span>
          </div>
          {contact.email && (
            <div className="hidden lg:flex items-center gap-1.5 truncate max-w-[200px]">
              <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate">{contact.email}</span>
            </div>
          )}
        </div>

        {/* Tag pills */}
        <div className="hidden xl:flex items-center gap-1">
          {contact.tags.slice(0, 2).map((tag) => (
            <span
              key={tag}
              className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 text-slate-600 border border-slate-200"
            >
              {tag}
            </span>
          ))}
          {contact.tags.length > 2 && (
            <span className="text-[10px] text-slate-400 font-medium">+{contact.tags.length - 2}</span>
          )}
        </div>

        {/* Action Quick Links */}
        <div className="flex items-center gap-1 shrink-0 self-end sm:self-center">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 transition-colors cursor-pointer"
            title="Abrir WhatsApp"
          >
            <MessageCircle className="w-4 h-4" />
          </a>
          <a
            href={`tel:${contact.phone}`}
            onClick={(e) => e.stopPropagation()}
            className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer"
            title="Ligar para contato"
          >
            <Phone className="w-4 h-4" />
          </a>

          {/* Dropdown Menu */}
          <div className="relative">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowMenu(!showMenu);
              }}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <MoreVertical className="w-4 h-4" />
            </button>

            {showMenu && (
              <div 
                onClick={(e) => e.stopPropagation()}
                className="absolute right-0 top-full mt-1 w-36 bg-white rounded-xl shadow-lg border border-slate-200 py-1.5 z-30 text-xs animate-fade-in"
              >
                <button
                  onClick={() => {
                    setShowMenu(false);
                    onEdit(contact);
                  }}
                  className="w-full px-3 py-1.5 text-left text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                >
                  <Edit2 className="w-3.5 h-3.5 text-slate-400" /> Editar
                </button>
                <button
                  onClick={() => {
                    setShowMenu(false);
                    onDelete(contact);
                  }}
                  className="w-full px-3 py-1.5 text-left text-rose-600 hover:bg-rose-50 flex items-center gap-2 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5 text-rose-500" /> Excluir
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Grid View Card
  return (
    <div
      onClick={() => onSelect(contact)}
      className="bg-white rounded-2xl border border-slate-200/80 p-5 hover:border-blue-300 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between gap-4 group relative"
    >
      {/* Top Bar: Favorite & Menu */}
      <div className="flex items-center justify-between">
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(contact);
          }}
          className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
            contact.is_favorite
              ? 'bg-amber-50 border-amber-200 text-amber-500'
              : 'bg-slate-50 border-slate-200 text-slate-300 hover:text-amber-400'
          }`}
          title={contact.is_favorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
        >
          <Star className={`w-4 h-4 ${contact.is_favorite ? 'fill-amber-400' : ''}`} />
        </button>

        <div className="relative">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowMenu(!showMenu);
            }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <MoreVertical className="w-4 h-4" />
          </button>

          {showMenu && (
            <div 
              onClick={(e) => e.stopPropagation()}
              className="absolute right-0 top-full mt-1 w-36 bg-white rounded-xl shadow-lg border border-slate-200 py-1.5 z-30 text-xs animate-fade-in"
            >
              <button
                onClick={() => {
                  setShowMenu(false);
                  onEdit(contact);
                }}
                className="w-full px-3 py-1.5 text-left text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
              >
                <Edit2 className="w-3.5 h-3.5 text-slate-400" /> Editar
              </button>
              <button
                onClick={() => {
                  setShowMenu(false);
                  onDelete(contact);
                }}
                className="w-full px-3 py-1.5 text-left text-rose-600 hover:bg-rose-50 flex items-center gap-2 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5 text-rose-500" /> Excluir
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Avatar & Name Header */}
      <div className="flex flex-col items-center text-center">
        <div className="relative mb-3">
          {contact.avatar_url ? (
            <img
              src={contact.avatar_url}
              alt={contact.name}
              className="w-16 h-16 rounded-full object-cover border-2 border-white shadow-sm ring-2 ring-slate-100"
            />
          ) : (
            <div className={`w-16 h-16 rounded-full bg-gradient-to-tr ${gradientClass} text-white font-bold text-lg flex items-center justify-center shadow-md ring-2 ring-slate-100`}>
              {getInitials(contact.name)}
            </div>
          )}
        </div>

        <h3 className="text-base font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-1">
          {contact.name}
        </h3>

        {contact.job_title || contact.company ? (
          <p className="text-xs text-slate-500 font-medium line-clamp-1 mt-0.5">
            {[contact.job_title, contact.company].filter(Boolean).join(' • ')}
          </p>
        ) : (
          <p className="text-xs text-slate-400 italic mt-0.5">Sem empresa cadastrada</p>
        )}
      </div>

      {/* Contact Quick Info */}
      <div className="space-y-1.5 text-xs text-slate-600 bg-slate-50/80 p-3 rounded-xl border border-slate-100">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 truncate">
            <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="font-medium truncate">{contact.phone}</span>
          </div>
          <button
            onClick={(e) => handleCopy(e, contact.phone, 'phone')}
            className="text-slate-400 hover:text-slate-600 cursor-pointer"
            title="Copiar telefone"
          >
            {copiedField === 'phone' ? (
              <Check className="w-3.5 h-3.5 text-emerald-600" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
          </button>
        </div>

        {contact.email && (
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 truncate">
              <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate">{contact.email}</span>
            </div>
            <button
              onClick={(e) => handleCopy(e, contact.email, 'email')}
              className="text-slate-400 hover:text-slate-600 cursor-pointer"
              title="Copiar e-mail"
            >
              {copiedField === 'email' ? (
                <Check className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        )}
      </div>

      {/* Tags */}
      {contact.tags.length > 0 && (
        <div className="flex items-center gap-1 flex-wrap">
          {contact.tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-100"
            >
              {tag}
            </span>
          ))}
          {contact.tags.length > 3 && (
            <span className="text-[10px] text-slate-400 font-medium">+{contact.tags.length - 3}</span>
          )}
        </div>
      )}

      {/* Quick Action Buttons */}
      <div className="pt-2 border-t border-slate-100 flex items-center justify-stretch gap-2">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-semibold rounded-lg text-xs transition-colors cursor-pointer"
        >
          <MessageCircle className="w-3.5 h-3.5" />
          <span>WhatsApp</span>
        </a>
        <a
          href={`tel:${contact.phone}`}
          onClick={(e) => e.stopPropagation()}
          className="flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold rounded-lg text-xs transition-colors cursor-pointer"
        >
          <Phone className="w-3.5 h-3.5" />
          <span>Ligar</span>
        </a>
      </div>
    </div>
  );
};
