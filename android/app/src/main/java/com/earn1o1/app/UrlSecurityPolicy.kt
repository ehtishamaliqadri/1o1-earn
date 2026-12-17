package com.earn1o1.app

import java.net.URI

/**
 * Pure JVM security policy governing URLs loaded inside the 1o1 EARN WebView
 * or dispatched to external Android intents.
 */
object UrlSecurityPolicy {

    const val INTERNAL_APP_HOST = "appassets.androidplatform.net"
    const val INTERNAL_ENTRY_URL = "https://appassets.androidplatform.net/assets/www/index.html"

    fun isInternalAppUrl(rawUrl: String?): Boolean {
        if (rawUrl.isNullOrBlank()) return false
        return try {
            val uri = URI(rawUrl.trim())
            uri.scheme.equals("https", ignoreCase = true) &&
                uri.host.equals(INTERNAL_APP_HOST, ignoreCase = true)
        } catch (_: Exception) {
            false
        }
    }

    fun isSafeExternalUrl(rawUrl: String?): Boolean {
        if (rawUrl.isNullOrBlank()) return false
        return try {
            val uri = URI(rawUrl.trim())
            val scheme = uri.scheme?.lowercase() ?: return false
            val host = uri.host ?: return false
            (scheme == "https" || scheme == "http") &&
                host.isNotBlank() &&
                !host.equals(INTERNAL_APP_HOST, ignoreCase = true)
        } catch (_: Exception) {
            false
        }
    }
}
