export interface CompressedImageResult {
  dataUrl: string;
  sizeKb: number;
  width: number;
  height: number;
}

const MAX_DIMENSION = 600;
const FALLBACK_DIMENSION = 440;
const TARGET_MAX_CHARS = 135000; // ~100KB binary equivalent in base64

export function compressImageFile(file: File): Promise<CompressedImageResult> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Please select a valid image file (JPG, PNG, or WebP).'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Could not process this image format.'));
      img.onload = () => {
        try {
          let result = renderResized(img, MAX_DIMENSION, 0.65);
          if (result.dataUrl.length > TARGET_MAX_CHARS) {
            result = renderResized(img, FALLBACK_DIMENSION, 0.48);
          }
          resolve(result);
        } catch {
          reject(new Error('Failed to compress image before saving.'));
        }
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function renderResized(
  img: HTMLImageElement,
  maxEdge: number,
  quality: number
): CompressedImageResult {
  let width = img.naturalWidth || img.width;
  let height = img.naturalHeight || img.height;

  if (width > maxEdge || height > maxEdge) {
    if (width >= height) {
      height = Math.round((height * maxEdge) / width);
      width = maxEdge;
    } else {
      width = Math.round((width * maxEdge) / height);
      height = maxEdge;
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, width);
  canvas.height = Math.max(1, height);

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas not supported');
  }

  // Paint white background so transparent PNGs become clean JPEGs
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

  const dataUrl = canvas.toDataURL('image/jpeg', quality);
  const sizeKb = Math.max(1, Math.round((dataUrl.length * 3) / 4 / 1024));

  return {
    dataUrl,
    sizeKb,
    width: canvas.width,
    height: canvas.height,
  };
}
