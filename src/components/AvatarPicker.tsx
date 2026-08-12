import React, { useState, useRef } from 'react';
import {
  Camera,
  Upload,
  Image as ImageIcon,
  Check,
  X,
  User,
  Link,
  Trash2,
  Sparkles,
  AlertCircle
} from 'lucide-react';
import { CameraModal } from './CameraModal';

interface AvatarPickerProps {
  currentAvatarUrl: string;
  onAvatarChange: (url: string) => void;
  contactName?: string;
}

const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=200&auto=format&fit=crop&q=80',
];

export const AvatarPicker: React.FC<AvatarPickerProps> = ({
  currentAvatarUrl,
  onAvatarChange,
  contactName = '',
}) => {
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [customUrl, setCustomUrl] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const getInitials = (name: string) => {
    if (!name.trim()) return '??';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  // Resize and compress uploaded image to 300x300 canvas Data URL
  const processAndSetFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setUploadError('Por favor, selecione um arquivo de imagem válido (JPG, PNG, WebP).');
      return;
    }

    setUploadError(null);
    const reader = new FileReader();

    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const size = Math.min(img.width, img.height);
        canvas.width = 300;
        canvas.height = 300;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Center crop image
        const startX = (img.width - size) / 2;
        const startY = (img.height - size) / 2;

        ctx.drawImage(img, startX, startY, size, size, 0, 0, 300, 300);

        const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.85);
        onAvatarChange(compressedDataUrl);
      };
      img.onerror = () => {
        setUploadError('Não foi possível carregar o arquivo de imagem.');
      };
      if (event.target?.result) {
        img.src = event.target.result as string;
      }
    };

    reader.readAsDataURL(file);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processAndSetFile(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processAndSetFile(file);
    }
  };

  const handleApplyCustomUrl = () => {
    if (customUrl.trim()) {
      onAvatarChange(customUrl.trim());
      setCustomUrl('');
      setShowUrlInput(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
          <ImageIcon className="w-3.5 h-3.5 text-blue-600" /> Foto do Contato
        </label>
        {currentAvatarUrl && (
          <button
            type="button"
            onClick={() => onAvatarChange('')}
            className="text-[11px] font-semibold text-rose-600 hover:text-rose-700 flex items-center gap-1 cursor-pointer"
          >
            <Trash2 className="w-3 h-3" /> Remover Foto
          </button>
        )}
      </div>

      {/* Main Preview & Action Buttons */}
      <div className="flex flex-col sm:flex-row items-center gap-4 p-3.5 bg-slate-50/80 rounded-2xl border border-slate-200/80">
        {/* Avatar Display */}
        <div className="relative shrink-0">
          {currentAvatarUrl ? (
            <div className="relative group">
              <img
                src={currentAvatarUrl}
                alt={contactName}
                className="w-20 h-20 rounded-full object-cover border-2 border-white shadow-md ring-2 ring-blue-500/30"
              />
              <button
                type="button"
                onClick={() => onAvatarChange('')}
                className="absolute -top-1 -right-1 p-1 bg-rose-600 text-white rounded-full shadow-md hover:bg-rose-700 transition-colors cursor-pointer"
                title="Remover imagem"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ) : (
            <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-bold text-xl flex items-center justify-center border-2 border-white shadow-md ring-2 ring-slate-200">
              {getInitials(contactName)}
            </div>
          )}
        </div>

        {/* Upload & Camera Buttons */}
        <div className="flex-1 w-full space-y-2">
          <div className="grid grid-cols-2 gap-2">
            {/* File Upload Button */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center justify-center gap-2 px-3 py-2 bg-white hover:bg-slate-100 text-slate-700 font-semibold rounded-xl border border-slate-200 text-xs shadow-2xs transition-colors cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5 text-blue-600" />
              <span>Enviar Imagem</span>
            </button>

            {/* Camera Button */}
            <button
              type="button"
              onClick={() => setIsCameraOpen(true)}
              className="flex items-center justify-center gap-2 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-xs shadow-2xs transition-colors cursor-pointer"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>Usar Câmera</span>
            </button>
          </div>

          {/* Hidden File Input */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileInputChange}
            className="hidden"
          />

          {/* Drag and Drop Zone */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`border border-dashed rounded-xl p-2 text-center text-[11px] transition-colors ${
              isDragging
                ? 'border-blue-500 bg-blue-50 text-blue-700 font-semibold'
                : 'border-slate-300 text-slate-500 bg-white/50'
            }`}
          >
            Arraste e solte uma imagem aqui ou clique em Enviar
          </div>

          {uploadError && (
            <p className="text-[11px] text-rose-500 flex items-center gap-1 font-medium">
              <AlertCircle className="w-3 h-3" /> {uploadError}
            </p>
          )}
        </div>
      </div>

      {/* Preset Avatars Carousel */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
            Ou escolha um Avatar da Galeria
          </span>
          <button
            type="button"
            onClick={() => setShowUrlInput(!showUrlInput)}
            className="text-[11px] font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1 cursor-pointer"
          >
            <Link className="w-3 h-3" /> {showUrlInput ? 'Ocultar Link' : 'Cole uma URL'}
          </button>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1.5 pt-1 scrollbar-thin">
          <button
            type="button"
            onClick={() => onAvatarChange('')}
            className={`w-10 h-10 rounded-full border-2 text-[10px] font-bold flex items-center justify-center shrink-0 cursor-pointer ${
              !currentAvatarUrl
                ? 'border-blue-600 bg-blue-50 text-blue-700 ring-2 ring-blue-200'
                : 'border-slate-200 bg-slate-100 text-slate-500 hover:bg-slate-200'
            }`}
            title="Usar iniciais"
          >
            Iniciais
          </button>

          {PRESET_AVATARS.map((url, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => onAvatarChange(url)}
              className={`relative w-10 h-10 rounded-full overflow-hidden border-2 shrink-0 cursor-pointer transition-transform hover:scale-105 ${
                currentAvatarUrl === url ? 'border-blue-600 ring-2 ring-blue-300' : 'border-slate-200'
              }`}
            >
              <img src={url} alt={`Avatar Preset ${idx}`} className="w-full h-full object-cover" />
              {currentAvatarUrl === url && (
                <div className="absolute inset-0 bg-blue-600/50 flex items-center justify-center text-white">
                  <Check className="w-4 h-4" />
                </div>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Optional Direct URL Input */}
      {showUrlInput && (
        <div className="flex items-center gap-2 pt-1 animate-fade-in">
          <input
            type="url"
            value={customUrl}
            onChange={(e) => setCustomUrl(e.target.value)}
            placeholder="Cole o endereço/URL da imagem (ex: https://...)"
            className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 text-xs text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none"
          />
          <button
            type="button"
            onClick={handleApplyCustomUrl}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-xs font-semibold cursor-pointer"
          >
            Aplicar
          </button>
        </div>
      )}

      {/* Camera Modal */}
      <CameraModal
        isOpen={isCameraOpen}
        onClose={() => setIsCameraOpen(false)}
        onCapture={(dataUrl) => onAvatarChange(dataUrl)}
      />
    </div>
  );
};
