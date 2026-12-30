import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';

// On Android, the back button on a main screen closes the app instead of walking back through the history
export function setupBackButton() {
  if (!Capacitor.isNativePlatform()) return;
  const mainScreens = ['#/home', '#/login', '#/register'];
  CapApp.addListener('backButton', () => {
    if (mainScreens.includes(window.location.hash)) CapApp.exitApp();
    else window.history.back();
  });
}
