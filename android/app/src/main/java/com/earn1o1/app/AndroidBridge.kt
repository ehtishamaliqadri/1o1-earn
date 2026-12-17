package com.earn1o1.app

import android.webkit.JavascriptInterface

/**
 * Hardened JavaScript bridge exposed as `window.AndroidBridge`.
 * Only explicit, validated native capabilities are exposed to the local app origin.
 */
class AndroidBridge(
    private val host: BridgeHost
) {
    interface BridgeHost {
        fun onThemeSynced(theme: String)
        fun onShareRequested(title: String, text: String, url: String)
        fun onOpenExternalUrl(url: String)
        fun onShowToast(message: String)
        fun isNetworkOnline(): Boolean
    }

    @JavascriptInterface
    fun syncTheme(theme: String?) {
        val normalized = if (theme == "light") "light" else "dark"
        host.onThemeSynced(normalized)
    }

    @JavascriptInterface
    fun shareContent(title: String?, text: String?, url: String?) {
        val safeTitle = (title ?: "1o1 EARN").take(140)
        val safeText = (text ?: "").take(500)
        val safeUrl = url?.take(512).orEmpty()
        host.onShareRequested(safeTitle, safeText, safeUrl)
    }

    @JavascriptInterface
    fun openExternalUrl(url: String?) {
        if (UrlSecurityPolicy.isSafeExternalUrl(url)) {
            host.onOpenExternalUrl(url!!.trim())
        }
    }

    @JavascriptInterface
    fun showToast(message: String?) {
        val safeMsg = message?.trim()?.take(180)
        if (!safeMsg.isNullOrEmpty()) {
            host.onShowToast(safeMsg)
        }
    }

    @JavascriptInterface
    fun getAppVersion(): String = BuildConfig.VERSION_NAME

    @JavascriptInterface
    fun isOnline(): Boolean = host.isNetworkOnline()
}
