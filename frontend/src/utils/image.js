// FR-10: reject non-images and huge files. FR-11 / NFR-03: shrink to under 2 MB before upload.
const MAX_RAW = 15 * 1024 * 1024;
const MAX_UPLOAD = 2 * 1024 * 1024;

export function checkImage(file) {
  if (!file) return 'No photo was chosen.';
  if (!file.type.startsWith('image/')) return 'This file is not a photo. Please choose a picture of the prescription.';
  if (file.size > MAX_RAW) return 'This photo is too large. Please take a new photo.';
  return null;
}

export async function shrinkImage(file) {
  const bitmap = await createImageBitmap(file);
  let scale = Math.min(1, 1800 / Math.max(bitmap.width, bitmap.height));
  for (let attempt = 0; attempt < 6; attempt++) {
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((res) => canvas.toBlob(res, 'image/jpeg', 0.85 - attempt * 0.08));
    if (blob && blob.size <= MAX_UPLOAD) return blob;
    scale *= 0.8;
  }
  throw new Error('Could not shrink the photo. Please take a new one.');
}
