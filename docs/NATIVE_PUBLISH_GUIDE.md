# Publishing the app (Android first, iOS optional) - CSE4104-7E-T02

The web code is already a mobile app UI. Capacitor wraps the same code into an Android app (and an iOS app).
Files in this package replace or add to the files in `frontend/`. `src/services/api.js` here replaces the one
from `Connect_Update` (it contains everything from that version plus two new functions).

## 0. Before anything else
1. The backend must be online (Render + Supabase). A phone cannot reach `localhost`.
2. Check the versions Capacitor needs (the docs change between major versions):
   `node -v` and https://capacitorjs.com/docs/getting-started/environment-setup
   - Capacitor 9 (latest at the time of writing): CLI needs Node 24 or newer.
   - Capacitor 8: Node 22 or newer, Android Studio 2025.2.1 or newer, Xcode 26 or newer.
   - Install the same major version of every `@capacitor/*` package. `npx cap doctor` shows mismatches.

## 1. Copy the files from this package
| File | What changed |
|---|---|
| `src/utils/camera.js` (new) | Native camera and gallery (Capacitor Camera `takePhoto` and `chooseFromGallery`) |
| `src/utils/reminderService.js` (new) | Reminder logic, no plugin import (unit tested) |
| `src/utils/reminders.js` (new) | Connects the reminder logic to the Capacitor Local Notifications plugin and the API |
| `src/utils/backButton.js` (new) | Android back button closes the app on a main screen |
| `src/screens/Scan.jsx` | Uses the native camera inside the app, file inputs in a browser |
| `src/screens/CheckResult.jsx` | Schedules the phone reminders after "Confirm schedule" |
| `src/screens/DayTimes.jsx` | Reschedules reminders when dose times change |
| `src/screens/PrescriptionDetail.jsx` | Reschedules reminders after a prescription is deleted |
| `src/screens/Home.jsx` | Tops up reminders when Home opens; hides the demo link when the real backend is used |
| `src/screens/Confirmed.jsx` | Warns when notifications are switched off (FR-33) |
| `src/main.jsx` | Starts the notification buttons, back button handler and wakes the backend |
| `src/services/api.js` | `getUpcomingDoses()` and `wakeServer()` added |
| `capacitor.config.json` (new) | App id, name, `webDir: dist` |
| `.env.production.example` (new) | Real backend address for the phone build |
| `tests/reminderService.test.mjs` (new) | `node tests/reminderService.test.mjs` |

## 2. Install Capacitor (in `frontend/`)
```
npm install @capacitor/core@latest @capacitor/android@latest @capacitor/camera@latest @capacitor/local-notifications@latest @capacitor/app@latest
npm install -D @capacitor/cli@latest @capacitor/assets@latest
```
Add to `package.json` scripts:
```
"cap:android": "vite build && cap sync android && cap open android"
```
If `capacitor.config.ts` exists next to `capacitor.config.json`, delete one of them.

## 3. Production settings
Copy `.env.production.example` to `.env.production` (never commit it) and put the deployed backend address in it.
`npm run build` reads `.env.production`, so the phone build uses the real backend.

Backend CORS (Sobuj): allow the app origins.
```js
const allowed = [
  'http://localhost:5173',          // development
  'https://localhost',              // Android app (Capacitor)
  'capacitor://localhost',          // iOS app (Capacitor)
  'https://your-demo.netlify.app',  // web demo
];
app.use(cors({ origin: allowed }));
```
If the app shows "Cannot reach the server" while the browser works, look at the browser console of the phone
(Chrome `chrome://inspect`) and add the origin it reports.

## 4. Android
```
npm run build
npx cap add android
npx cap sync android
npx cap open android
```
In `android/app/src/main/AndroidManifest.xml`, inside `<manifest>`:
```xml
<!-- Reminders on Android 13 and newer -->
<uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
<!-- Reminders at the exact minute on Android 12 and newer -->
<uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM" />
```
Icon and splash: put `assets/icon-only.png` (1024x1024) and `assets/splash.png` (2732x2732) in `frontend/assets/`, then
`npx capacitor-assets generate --android`.

Run on a phone: enable Developer options and USB debugging, connect the phone, press Run in Android Studio.

After every code change: `npm run build` then `npx cap sync android`.

### Release build
1. `android/app/build.gradle`: set `versionCode` (1, 2, 3 ...) and `versionName` ("1.0.0"). Increase both for every release.
2. Create a signing key once (keep the file and passwords safe, never commit them; if you lose it you cannot update the app):
```
keytool -genkeypair -v -keystore prescription-reminder.jks -alias reminder -keyalg RSA -keysize 2048 -validity 10000
```
3. Android Studio: Build > Generate Signed App Bundle / APK. Choose APK for sharing, Android App Bundle for Google Play.
4. Share the APK: GitHub > Releases > Draft a new release > tag `v1.0.0` > attach the APK. Testers open the link on the phone and
   allow "Install unknown apps" for the browser. Firebase App Distribution is an alternative.
5. Google Play: one-time registration fee, and new personal accounts must run a closed test before production. Check the
   current rules in Play Console help before planning the date.

## 5. iOS (needs a Mac)
Windows cannot build iOS apps. You need a Mac with Xcode, and an Apple Developer Program membership (paid, yearly) to use TestFlight or the App Store.
```
git clone <repository>; cd frontend
npm install
cp .env.production.example .env.production      # then edit the address
npm install @capacitor/ios@latest
npm run build
npx cap add ios
npx cap sync ios
npx cap open ios
```
In Xcode: select the target "App" > Signing & Capabilities > choose your Team and a unique Bundle Identifier.
In `ios/App/App/Info.plist` add:
```xml
<key>NSCameraUsageDescription</key>
<string>This app uses the camera to photograph your prescription.</string>
<key>NSPhotoLibraryUsageDescription</key>
<string>This app lets you choose a prescription photo from your library.</string>
```
Run on an iPhone, then Product > Archive > Distribute App > TestFlight to share with testers.
iOS keeps at most 64 pending local notifications per app; `reminderService.js` schedules the 60 soonest and tops up when Home opens.

## 6. Test on a real phone (write the results in the testing report)
- [ ] Install, register, set day times, log out, log in
- [ ] Scan with the camera, gallery, a bad file, cancel the camera
- [ ] Confirm a schedule, the notification appears at the dose time
- [ ] Notification buttons: Taken, Skip, Snooze (rings again after 10 minutes)
- [ ] Airplane mode: the reminder still rings
- [ ] Restart the phone: the reminder still rings
- [ ] Battery saver on: note how late the reminder is
- [ ] Deny the notification permission: the "Reminders are switched off" notice shows
- [ ] Change dose times and delete a prescription: old reminders disappear
- [ ] Slow first response after the backend slept: loading state, no crash

## 7. Still depends on the backend
`doses`, `prescriptions`, `scan` and `medicines` endpoints (see `docs/API_CONTRACT.md`). Until they exist, turn the features on one by
one with `VITE_REAL_FEATURES`, and keep the rest on sample data. A phone build with `VITE_USE_MOCK=false` needs all of them.
