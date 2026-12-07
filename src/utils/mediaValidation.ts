const IMAGE_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/heic']);
const AUDIO_MIMES = new Set(['audio/webm', 'audio/mp4', 'audio/mpeg', 'audio/ogg', 'audio/wav']);
const VIDEO_MIMES = new Set(['video/mp4', 'video/webm', 'video/quicktime']);

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_AUDIO_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_VIDEO_BYTES = 15 * 1024 * 1024; // 15 MB

export function validateImageFile(file: File): string | null {
  if (!IMAGE_MIMES.has(file.type) && !file.type.startsWith('image/')) {
    return 'Please select a valid image file (JPG, PNG, WebP, or GIF).';
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return 'Image size must be 5 MB or smaller.';
  }
  return null;
}

export function validateAudioFile(file: File): string | null {
  if (!AUDIO_MIMES.has(file.type) && !file.type.startsWith('audio/')) {
    return 'Please select a valid audio recording (WebM, MP3, M4A, or WAV).';
  }
  if (file.size > MAX_AUDIO_BYTES) {
    return 'Audio file must be 10 MB or smaller.';
  }
  return null;
}

export function validateVideoFile(file: File): string | null {
  if (!VIDEO_MIMES.has(file.type) && !file.type.startsWith('video/')) {
    return 'Please select a supported video format (MP4 or WebM).';
  }
  if (file.size > MAX_VIDEO_BYTES) {
    return 'Video size must be 15 MB or smaller for local/capsule storage.';
  }
  return null;
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read file.'));
    reader.onload = () => resolve(reader.result as string);
    reader.readAsDataURL(file);
  });
}
