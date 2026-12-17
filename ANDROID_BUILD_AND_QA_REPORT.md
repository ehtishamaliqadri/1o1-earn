# 1o1 EARN — Android Conversion, Error Investigation & QA Report

## 1. Investigation of Reported `window.fetch` Errors

### Reported Errors
- **Error 0**: `TypeError: Cannot set property fetch of #<Window> which has only a getter` at `chrome-extension://eppiocemhmnlbhjplcgkofciiegomcon/executors/200.js:1:1090`
- **Error 1**: `TypeError: Cannot set property fetch of #<Window> which has only a getter` at `_._$initInterceptor (chrome-extension://eppiocemhmnlbhjplcgkofciiegomcon/libs/requests.js:1:3574)`

### Evidence & Root Cause
1. Source-wide static scans across `src/`, `index.html`, `vite.config.ts`, and the compiled bundle (`android/app/src/main/assets/www/assets/index-*.js`) confirmed **zero** assignments or `Object.defineProperty` overrides on `window.fetch` (`NO_FETCH_OVERRIDE_IN_BUNDLE`).
2. Both stack frames originate from Chrome extension ID `eppiocemhmnlbhjplcgkofciiegomcon` injecting an interceptor script (`executors/200.js` and `libs/requests.js`) into a page where the browser/runtime exposes `window.fetch` as a read-only getter property.
3. Because this extension executes outside the application bundle in the user's Chrome profile, **the errors are caused by the external Chrome extension, not by 1o1 EARN application code**.
4. **Preventive Application Hardening Applied**:
   - Updated `src/services/apiClient.ts` to bind `globalThis.fetch.bind(globalThis)` safely without mutating `window.fetch`.
   - Wrapped `localStorage`, `navigator.clipboard`, `navigator.share`, and `window.AndroidBridge` calls in defensive guards so restricted Chrome profiles or Android WebViews never throw uncaught runtime errors.

## 2. Native Android Application Architecture (`/android`)

- **App Identity**: `1o1 EARN` (`@string/app_name`), Package `com.earn1o1.app`, `minSdk = 24` (Android 7.0), `targetSdk = 35` (Android 15).
- **Architecture**: Hybrid Kotlin container (`AppCompatActivity` + `androidx.core:core-splashscreen` + `androidx.webkit.WebViewAssetLoader`) serving the compiled React/Vite bundle locally from `https://appassets.androidplatform.net/assets/www/index.html` (`android/app/src/main/assets/www/`).
- **Why `WebViewAssetLoader`**: Serves ES modules (`type="module"`) and `localStorage` cleanly over a synthetic HTTPS origin without enabling `allowFileAccess`, `allowContentAccess`, or `allowUniversalAccessFromFileURLs`.
- **Native Capabilities Integrated**:
  - **Splash Screen & Icon**: Adaptive vector launcher icon (`ic_launcher_background.xml`, `ic_launcher_foreground.xml`), API 24–25 fallback mipmaps, and Android 12+ `Theme.Earn1o1.Splash`.
  - **Android Back Navigation**: `OnBackPressedCallback` calls `window.__1o1BackHandler()` to dismiss active modals/bottom sheets (`CreateAccount`, `HomeFeed`, `Tasks`, `Wallet`, `Withdrawal`, `Profile`, `Settings`), traverse navigation history, return to Home, and only exit from the root screen.
  - **Connectivity Monitoring**: `NetworkMonitor` (`ConnectivityManager.NetworkCallback`) pushes real-time status to `window.__1o1SetNetworkStatus(isOnline)` driving the React offline banner + retry action.
  - **Theme Synchronization**: `AndroidBridge.syncTheme("dark" | "light")` updates Android status bar, navigation bar, and window background between Midnight Navy (`#101827`) and Light Surface (`#F7F9FC`).
  - **Native Share & Safe External Links**: `AndroidBridge.shareContent` triggers Android `Intent.ACTION_SEND` chooser; `UrlSecurityPolicy` restricts internal loads to `appassets.androidplatform.net` and external links strictly to `http://` / `https://` opened via `Intent.ACTION_VIEW`.
  - **Rotation & Lifecycle**: Manifest `configChanges` plus `WebView.saveState` / `restoreState` preserve active screen and UI state across screen rotations.
  - **Permissions (Minimal)**: `INTERNET`, `ACCESS_NETWORK_STATE`, and `POST_NOTIFICATIONS` (Android 13+ readiness). `usesCleartextTraffic="false"` and `allowBackup="false"`.

## 3. Verification & APK Build Status

### Verified in Container
- `npm run lint` (`tsc --noEmit`): **Passed (0 errors)**.
- `npm run build` / `compile_applet`: **Passed**.
- `npm run android:sync` (`vite build --base=./ --outDir android/app/src/main/assets/www`): **Passed**, producing `android/app/src/main/assets/www/index.html`, CSS, and JS bundles.

### APK Compilation Limitation in This Container
- This container provides Node.js/npm/Vite tooling only; **Java JDK (`java`/`javac`), Gradle, and the Android SDK (`ANDROID_HOME`) are not installed in this environment**.
- Therefore, an `.apk` binary could **not** be compiled directly inside this container.

### Exact Commands to Build & Install the APK Locally
1. Sync web assets into Android (if web files change):
   ```bash
   npm run android:sync
   ```
2. Open `/android` in **Android Studio** (or build via CLI with JDK 17 + Android SDK 35 installed):
   ```bash
   cd android
   gradle wrapper --gradle-version 8.9   # if gradle-wrapper.jar is needed on first setup
   ./gradlew assembleDebug
   ```
3. **Debug APK Output Path**:
   `android/app/build/outputs/apk/debug/app-debug.apk`
4. **Install on Device / Emulator**:
   ```bash
   adb install -r android/app/build/outputs/apk/debug/app-debug.apk
   ```
5. **Run Android Unit & Instrumentation Tests**:
   ```bash
   ./gradlew testDebugUnitTest
   ./gradlew connectedDebugAndroidTest
   ```
6. **Release Build & Signing**:
   Create `android/keystore.properties` (never commit to git) with `storeFile`, `storePassword`, `keyAlias`, and `keyPassword`, then run:
   ```bash
   ./gradlew assembleRelease
   ```
   Output: `android/app/build/outputs/apk/release/app-release.apk`

## 4. Phase 2 Backend Integration Readiness
- All API calls route through `/src/services/apiConfig.ts` and `/src/services/apiClient.ts` (`/api/v1/*`).
- Demo balances, leaderboards, engagement reward statuses, and withdrawal statuses remain clearly marked as **Demo Data / Simulated** until wired to the authenticated Phase 2 REST backend.
