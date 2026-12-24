// Lightweight IndexedDB media store for uploaded images & PDF datasheets
// Keeps large binary data out of localStorage quota limits.

const DB_NAME = 'ahmedou_energy_media';
const STORE_NAME = 'files';
const DB_VERSION = 1;

function openMediaDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveMediaFile(key: string, dataUrl: string): Promise<string> {
  const db = await openMediaDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(dataUrl, key);
    tx.oncomplete = () => resolve(`idb:${key}`);
    tx.onerror = () => reject(tx.error);
  });
}

export async function getMediaFile(ref: string): Promise<string | null> {
  if (!ref || !ref.startsWith('idb:')) return ref || null;
  const key = ref.slice(4);
  try {
    const db = await openMediaDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(key);
      req.onsuccess = () => resolve((req.result as string) || null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

export async function deleteMediaFile(ref: string): Promise<void> {
  if (!ref || !ref.startsWith('idb:')) return;
  const key = ref.slice(4);
  try {
    const db = await openMediaDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // ignore deletion failure
  }
}

export async function compressImageToDataUrl(
  file: File,
  maxWidth = 1400,
  quality = 0.82
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image format'));
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let { width, height } = img;
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const outputType = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
        resolve(canvas.toDataURL(outputType, quality));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export async function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

export function validateUploadFile(
  file: File,
  kind: 'image' | 'pdf'
): { valid: boolean; errorAr?: string; errorEn?: string } {
  if (kind === 'image') {
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'];
    if (!allowed.includes(file.type)) {
      return {
        valid: false,
        errorAr: 'يرجى اختيار صورة بصيغة JPG أو PNG أو WebP أو SVG.',
        errorEn: 'Please choose a JPG, PNG, WebP, or SVG image.',
      };
    }
    if (file.size > 6 * 1024 * 1024) {
      return {
        valid: false,
        errorAr: 'حجم الصورة يتجاوز الحد المسموح (6 ميجابايت).',
        errorEn: 'Image size exceeds the 6 MB limit.',
      };
    }
  } else {
    if (file.type !== 'application/pdf') {
      return {
        valid: false,
        errorAr: 'يرجى اختيار ملف بصيغة PDF فقط.',
        errorEn: 'Please choose a PDF file only.',
      };
    }
    if (file.size > 10 * 1024 * 1024) {
      return {
        valid: false,
        errorAr: 'حجم ملف PDF يتجاوز الحد المسموح (10 ميجابايت).',
        errorEn: 'PDF size exceeds the 10 MB limit.',
      };
    }
  }
  return { valid: true };
}
