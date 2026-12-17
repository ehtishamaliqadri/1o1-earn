import { ThemeMode } from '../types/app';

export interface NativeAndroidBridge {
  syncTheme?: (theme: string) => void;
  shareContent?: (title: string, text: string, url: string) => void;
  openExternalUrl?: (url: string) => void;
  showToast?: (message: string) => void;
  getAppVersion?: () => string;
  isOnline?: () => boolean;
}

declare global {
  interface Window {
    AndroidBridge?: NativeAndroidBridge;
    __1o1BackHandler?: () => 'HANDLED' | 'EXIT';
    __1o1SetNetworkStatus?: (online: boolean) => void;
  }
}

export function isNativeAndroid(): boolean {
  return typeof window !== 'undefined' && Boolean(window.AndroidBridge);
}

export function syncThemeToAndroid(theme: ThemeMode): void {
  try {
    window.AndroidBridge?.syncTheme?.(theme);
  } catch {
    // Ignore when running outside Android WebView
  }
}

export async function shareViaPlatform(
  title: string,
  text: string,
  url: string,
): Promise<'native-android' | 'web-share' | 'clipboard'> {
  if (window.AndroidBridge?.shareContent) {
    window.AndroidBridge.shareContent(title, text, url);
    return 'native-android';
  }
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({ title, text, url });
      return 'web-share';
    } catch {
      // Fall through to clipboard when share sheet is dismissed or unsupported
    }
  }
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Ignore clipboard permission restrictions
    }
  }
  return 'clipboard';
}

export function isSafeExternalHttpUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function openExternalUrlSafely(rawUrl: string): boolean {
  if (!isSafeExternalHttpUrl(rawUrl)) return false;
  if (window.AndroidBridge?.openExternalUrl) {
    window.AndroidBridge.openExternalUrl(rawUrl);
    return true;
  }
  const anchor = document.createElement('a');
  anchor.href = rawUrl;
  anchor.target = '_blank';
  anchor.rel = 'noopener noreferrer';
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  return true;
}
