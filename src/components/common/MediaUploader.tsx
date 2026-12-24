import React, { useRef, useState } from 'react';
import { FileText, Trash2, Upload, Image as ImageIcon } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  compressImageToDataUrl,
  deleteMediaFile,
  readFileAsDataUrl,
  saveMediaFile,
  validateUploadFile,
} from '../../data/mediaStore';
import { generateId } from '../../data/repository';
import { SmartImage } from './SmartImage';

interface ImageUploaderProps {
  values: string[];
  multiple?: boolean;
  label: string;
  onChange: (urls: string[]) => void;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  values,
  multiple = false,
  label,
  onChange,
}) => {
  const { lang, showToast } = useApp();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setUploading(true);
    setProgress(10);
    const added: string[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const check = validateUploadFile(file, 'image');
      if (!check.valid) {
        showToast(lang === 'ar' ? check.errorAr! : check.errorEn!, 'error');
        continue;
      }
      try {
        const dataUrl =
          file.type === 'image/svg+xml'
            ? await readFileAsDataUrl(file)
            : await compressImageToDataUrl(file, 1400, 0.82);
        const key = generateId('img');
        const ref = await saveMediaFile(key, dataUrl);
        added.push(ref);
      } catch {
        showToast(lang === 'ar' ? 'تعذر رفع الصورة.' : 'Failed to upload image.', 'error');
      }
      setProgress(Math.round(((i + 1) / files.length) * 100));
    }

    if (added.length > 0) {
      onChange(multiple ? [...values, ...added] : [added[0]]);
    }
    setUploading(false);
    setProgress(0);
    if (inputRef.current) inputRef.current.value = '';
  };

  const handleRemove = async (idx: number) => {
    const target = values[idx];
    if (target?.startsWith('idb:')) {
      await deleteMediaFile(target);
    }
    onChange(values.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-2.5">
      <label className="block text-sm font-medium text-[#0F172A]">{label}</label>
      <div className="flex flex-wrap gap-3">
        {values.map((url, idx) => (
          <div
            key={`${url}-${idx}`}
            className="group relative h-24 w-28 overflow-hidden rounded-lg border border-slate-200 bg-[#F3F4F6]"
          >
            <SmartImage src={url} alt={label} className="h-full w-full object-cover" />
            <button
              type="button"
              onClick={() => handleRemove(idx)}
              className="absolute top-1.5 end-1.5 rounded-md bg-[#0F172A]/80 p-1 text-white opacity-90 hover:bg-red-600 transition-colors"
              aria-label={lang === 'ar' ? 'حذف الصورة' : 'Remove image'}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}

        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="flex h-24 w-28 flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-slate-300 bg-slate-50 text-xs font-medium text-slate-600 hover:border-[#10B981] hover:text-[#064E3B] transition-colors disabled:opacity-50"
        >
          {uploading ? (
            <span className="font-tech">{progress}%</span>
          ) : (
            <>
              <ImageIcon className="h-5 w-5" />
              <span>{lang === 'ar' ? 'رفع صورة' : 'Upload'}</span>
            </>
          )}
        </button>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/svg+xml"
        multiple={multiple}
        className="hidden"
        onChange={handleFiles}
      />
      <p className="text-xs text-slate-500">
        {lang === 'ar'
          ? 'تُضغط الصور تلقائياً وتُحفظ محلياً في IndexedDB (الحد الأقصى 6 ميجابايت).'
          : 'Images are compressed automatically and stored locally in IndexedDB (max 6 MB).'}
      </p>
    </div>
  );
};

interface PdfUploaderProps {
  url?: string;
  name?: string;
  label: string;
  onChange: (url?: string, name?: string) => void;
}

export const PdfUploader: React.FC<PdfUploaderProps> = ({ url, name, label, onChange }) => {
  const { lang, showToast } = useApp();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const check = validateUploadFile(file, 'pdf');
    if (!check.valid) {
      showToast(lang === 'ar' ? check.errorAr! : check.errorEn!, 'error');
      return;
    }
    setUploading(true);
    try {
      const dataUrl = await readFileAsDataUrl(file);
      const ref = await saveMediaFile(generateId('pdf'), dataUrl);
      onChange(ref, file.name);
      showToast(lang === 'ar' ? 'تم إرفاق ملف PDF بنجاح.' : 'PDF attached successfully.');
    } catch {
      showToast(lang === 'ar' ? 'تعذر حفظ ملف PDF.' : 'Failed to store PDF.', 'error');
    }
    setUploading(false);
    if (inputRef.current) inputRef.current.value = '';
  };

  const handleRemove = async () => {
    if (url?.startsWith('idb:')) {
      await deleteMediaFile(url);
    }
    onChange(undefined, undefined);
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-[#0F172A]">{label}</label>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-[#0F172A] hover:border-[#10B981] hover:text-[#064E3B] transition-colors"
        >
          <Upload className="h-4 w-4" />
          <span>{uploading ? (lang === 'ar' ? 'جارٍ الرفع...' : 'Uploading...') : lang === 'ar' ? 'اختيار ملف PDF' : 'Choose PDF'}</span>
        </button>
        {url && (
          <div className="inline-flex items-center gap-2 rounded-lg bg-[#F3F4F6] px-3 py-1.5 text-xs text-[#0F172A]">
            <FileText className="h-4 w-4 text-[#064E3B]" />
            <span className="max-w-[200px] truncate">{name || 'datasheet.pdf'}</span>
            <button
              type="button"
              onClick={handleRemove}
              className="text-red-600 hover:text-red-800"
              aria-label={lang === 'ar' ? 'حذف الملف' : 'Remove PDF'}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf"
        className="hidden"
        onChange={handleFile}
      />
    </div>
  );
};
