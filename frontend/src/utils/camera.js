import { Capacitor } from '@capacitor/core';
import { Camera } from '@capacitor/camera';

// True when the app runs inside the phone app, false in a normal browser
export const isNative = Capacitor.isNativePlatform();

// The rest of the app works with File objects, so the photo from the plugin is converted to a File
async function toFile(result) {
  const blob = await (await fetch(result.webPath)).blob();
  return new File([blob], 'prescription.jpg', { type: blob.type || 'image/jpeg' });
}

// Opens the phone camera and returns the photo as a File
export async function takePhotoFile() {
  const result = await Camera.takePhoto({ quality: 85, correctOrientation: true });
  return toFile(result);
}

// Opens the photo gallery and returns the chosen photo as a File
export async function chooseGalleryFile() {
  const { results } = await Camera.chooseFromGallery({});
  if (!results || !results.length) throw new Error('User cancelled');
  return toFile(results[0]);
}
