package com.earn1o1.app

import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class UrlSecurityPolicyTest {

    @Test
    fun internalAppUrls_areAcceptedOnlyForAppAssetsHost() {
        assertTrue(
            UrlSecurityPolicy.isInternalAppUrl(
                "https://appassets.androidplatform.net/assets/www/index.html"
            )
        )
        assertTrue(
            UrlSecurityPolicy.isInternalAppUrl(
                "https://appassets.androidplatform.net/assets/www/assets/index.js"
            )
        )
        assertFalse(
            UrlSecurityPolicy.isInternalAppUrl(
                "http://appassets.androidplatform.net/assets/www/index.html"
            )
        )
        assertFalse(UrlSecurityPolicy.isInternalAppUrl("https://evil.example.com/index.html"))
        assertFalse(UrlSecurityPolicy.isInternalAppUrl("file:///android_asset/www/index.html"))
        assertFalse(UrlSecurityPolicy.isInternalAppUrl(null))
    }

    @Test
    fun externalUrls_allowOnlyHttpAndHttpsExcludingInternalHost() {
        assertTrue(UrlSecurityPolicy.isSafeExternalUrl("https://youtube.com/@1o1earn"))
        assertTrue(UrlSecurityPolicy.isSafeExternalUrl("http://example.org/promo"))
        assertFalse(
            UrlSecurityPolicy.isSafeExternalUrl(
                "https://appassets.androidplatform.net/assets/www/index.html"
            )
        )
        assertFalse(UrlSecurityPolicy.isSafeExternalUrl("javascript:alert(1)"))
        assertFalse(UrlSecurityPolicy.isSafeExternalUrl("file:///etc/passwd"))
        assertFalse(UrlSecurityPolicy.isSafeExternalUrl("content://com.android.contacts/data"))
        assertFalse(UrlSecurityPolicy.isSafeExternalUrl("intent://scan/#Intent;end"))
        assertFalse(UrlSecurityPolicy.isSafeExternalUrl(""))
    }
}
