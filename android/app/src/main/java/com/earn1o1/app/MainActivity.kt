package com.earn1o1.app

import android.annotation.SuppressLint
import android.content.ActivityNotFoundException
import android.content.Intent
import android.graphics.Color
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.view.View
import android.webkit.RenderProcessGoneDetail
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Button
import android.widget.LinearLayout
import android.widget.ProgressBar
import android.widget.TextView
import android.widget.Toast
import androidx.activity.OnBackPressedCallback
import androidx.appcompat.app.AppCompatActivity
import androidx.core.splashscreen.SplashScreen.Companion.installSplashScreen
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import androidx.webkit.WebViewAssetLoader

class MainActivity : AppCompatActivity(), AndroidBridge.BridgeHost {

    private lateinit var rootContainer: View
    private lateinit var webView: WebView
    private lateinit var loadingOverlay: LinearLayout
    private lateinit var loadingProgress: ProgressBar
    private lateinit var errorOverlay: LinearLayout
    private lateinit var errorTitle: TextView
    private lateinit var errorMessage: TextView
    private lateinit var retryButton: Button

    private lateinit var assetLoader: WebViewAssetLoader
    private lateinit var networkMonitor: NetworkMonitor

    private var initialContentReady = false
    private var currentTheme = "dark"

    private val backCallback = object : OnBackPressedCallback(true) {
        override fun handleOnBackPressed() {
            if (!::webView.isInitialized || errorOverlay.visibility == View.VISIBLE) {
                isEnabled = false
                onBackPressedDispatcher.onBackPressed()
                return
            }

            webView.evaluateJavascript(
                "(function(){try{return window.__1o1BackHandler ? window.__1o1BackHandler() : 'EXIT';}catch(e){return 'EXIT';}})();"
            ) { result ->
                val cleaned = result?.trim('"') ?: "EXIT"
                if (cleaned != "HANDLED") {
                    if (webView.canGoBack()) {
                        webView.goBack()
                    } else {
                        finish()
                    }
                }
            }
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        val splashScreen = installSplashScreen()
        splashScreen.setKeepOnScreenCondition { !initialContentReady }

        super.onCreate(savedInstanceState)
        WindowCompat.setDecorFitsSystemWindows(window, false)
        setContentView(R.layout.activity_main)

        rootContainer = findViewById(R.id.root_container)
        webView = findViewById(R.id.main_webview)
        loadingOverlay = findViewById(R.id.loading_overlay)
        loadingProgress = findViewById(R.id.loading_progress)
        errorOverlay = findViewById(R.id.error_overlay)
        errorTitle = findViewById(R.id.error_title)
        errorMessage = findViewById(R.id.error_message)
        retryButton = findViewById(R.id.retry_button)

        currentTheme = savedInstanceState?.getString("currentTheme") ?: currentTheme
        applySystemBarTheme(currentTheme)

        ViewCompat.setOnApplyWindowInsetsListener(rootContainer) { view, insets ->
            val systemBars = insets.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.ime())
            view.setPadding(systemBars.left, systemBars.top, systemBars.right, systemBars.bottom)
            WindowInsetsCompat.CONSUMED
        }

        assetLoader = WebViewAssetLoader.Builder()
            .setDomain(UrlSecurityPolicy.INTERNAL_APP_HOST)
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this))
            .build()

        networkMonitor = NetworkMonitor(this) { isOnline ->
            runOnUiThread {
                if (::webView.isInitialized) {
                    webView.evaluateJavascript(
                        "if(window.__1o1SetNetworkStatus){window.__1o1SetNetworkStatus($isOnline);}",
                        null
                    )
                }
            }
        }

        configureWebView()
        onBackPressedDispatcher.addCallback(this, backCallback)

        retryButton.setOnClickListener {
            errorOverlay.visibility = View.GONE
            loadingOverlay.visibility = View.VISIBLE
            webView.loadUrl(UrlSecurityPolicy.INTERNAL_ENTRY_URL)
        }

        if (savedInstanceState != null) {
            webView.restoreState(savedInstanceState)
            initialContentReady = true
            loadingOverlay.visibility = View.GONE
        } else {
            webView.loadUrl(UrlSecurityPolicy.INTERNAL_ENTRY_URL)
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun configureWebView() {
        if (BuildConfig.DEBUG) {
            WebView.setWebContentsDebuggingEnabled(true)
        }

        with(webView.settings) {
            javaScriptEnabled = true
            domStorageEnabled = true
            databaseEnabled = true
            allowFileAccess = false
            allowContentAccess = false
            @Suppress("DEPRECATION")
            allowFileAccessFromFileURLs = false
            @Suppress("DEPRECATION")
            allowUniversalAccessFromFileURLs = false
            mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
            setSupportMultipleWindows(false)
            mediaPlaybackRequiresUserGesture = false
            useWideViewPort = true
            loadWithOverviewMode = true
            textZoom = 100
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                safeBrowsingEnabled = true
            }
        }

        webView.setBackgroundColor(Color.parseColor("#101827"))
        webView.addJavascriptInterface(AndroidBridge(this), "AndroidBridge")

        webView.webChromeClient = object : WebChromeClient() {
            override fun onProgressChanged(view: WebView?, newProgress: Int) {
                loadingProgress.progress = newProgress
                if (newProgress >= 85) {
                    initialContentReady = true
                    loadingOverlay.visibility = View.GONE
                }
            }
        }

        webView.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(
                view: WebView,
                request: WebResourceRequest
            ): WebResourceResponse? {
                return if (UrlSecurityPolicy.isInternalAppUrl(request.url.toString())) {
                    assetLoader.shouldInterceptRequest(request.url)
                } else {
                    null
                }
            }

            override fun shouldOverrideUrlLoading(
                view: WebView,
                request: WebResourceRequest
            ): Boolean {
                val targetUrl = request.url.toString()
                if (UrlSecurityPolicy.isInternalAppUrl(targetUrl)) {
                    return false
                }
                if (UrlSecurityPolicy.isSafeExternalUrl(targetUrl)) {
                    openUrlInExternalBrowser(targetUrl)
                    return true
                }
                return true
            }

            override fun onPageFinished(view: WebView?, url: String?) {
                initialContentReady = true
                loadingOverlay.visibility = View.GONE
                val online = networkMonitor.isCurrentlyConnected()
                webView.evaluateJavascript(
                    "if(window.__1o1SetNetworkStatus){window.__1o1SetNetworkStatus($online);}",
                    null
                )
            }

            override fun onReceivedError(
                view: WebView?,
                request: WebResourceRequest?,
                error: WebResourceError?
            ) {
                if (request?.isForMainFrame == true) {
                    initialContentReady = true
                    loadingOverlay.visibility = View.GONE
                    errorTitle.text = getString(R.string.error_load_title)
                    errorMessage.text = error?.description?.toString()
                        ?.takeIf { it.isNotBlank() }
                        ?: getString(R.string.error_load_message)
                    errorOverlay.visibility = View.VISIBLE
                }
            }

            override fun onRenderProcessGone(
                view: WebView?,
                detail: RenderProcessGoneDetail?
            ): Boolean {
                initialContentReady = true
                loadingOverlay.visibility = View.GONE
                errorTitle.text = getString(R.string.error_render_title)
                errorMessage.text = getString(R.string.error_render_message)
                errorOverlay.visibility = View.VISIBLE
                return true
            }
        }
    }

    private fun openUrlInExternalBrowser(url: String) {
        val intent = Intent(Intent.ACTION_VIEW, Uri.parse(url)).apply {
            addCategory(Intent.CATEGORY_BROWSABLE)
        }
        try {
            startActivity(intent)
        } catch (_: ActivityNotFoundException) {
            Toast.makeText(this, getString(R.string.error_no_browser), Toast.LENGTH_SHORT).show()
        }
    }

    private fun applySystemBarTheme(theme: String) {
        currentTheme = theme
        val isLight = theme == "light"
        val bgColor = if (isLight) Color.parseColor("#F7F9FC") else Color.parseColor("#101827")
        rootContainer.setBackgroundColor(bgColor)
        @Suppress("DEPRECATION")
        window.statusBarColor = bgColor
        @Suppress("DEPRECATION")
        window.navigationBarColor = bgColor

        val controller = WindowInsetsControllerCompat(window, window.decorView)
        controller.isAppearanceLightStatusBars = isLight
        controller.isAppearanceLightNavigationBars = isLight
    }

    override fun onStart() {
        super.onStart()
        networkMonitor.start()
    }

    override fun onStop() {
        networkMonitor.stop()
        super.onStop()
    }

    override fun onSaveInstanceState(outState: Bundle) {
        super.onSaveInstanceState(outState)
        outState.putString("currentTheme", currentTheme)
        if (::webView.isInitialized) {
            webView.saveState(outState)
        }
    }

    override fun onDestroy() {
        if (::webView.isInitialized) {
            webView.removeJavascriptInterface("AndroidBridge")
            webView.destroy()
        }
        super.onDestroy()
    }

    // --- AndroidBridge.BridgeHost ---

    override fun onThemeSynced(theme: String) {
        runOnUiThread { applySystemBarTheme(theme) }
    }

    override fun onShareRequested(title: String, text: String, url: String) {
        runOnUiThread {
            val combinedText = buildString {
                if (text.isNotBlank()) append(text)
                if (url.isNotBlank()) {
                    if (isNotEmpty()) append("\n\n")
                    append(url)
                }
            }
            val sendIntent = Intent(Intent.ACTION_SEND).apply {
                type = "text/plain"
                putExtra(Intent.EXTRA_SUBJECT, title)
                putExtra(Intent.EXTRA_TEXT, combinedText)
            }
            try {
                startActivity(Intent.createChooser(sendIntent, getString(R.string.share_via)))
            } catch (_: ActivityNotFoundException) {
                Toast.makeText(this, getString(R.string.error_no_share_target), Toast.LENGTH_SHORT)
                    .show()
            }
        }
    }

    override fun onOpenExternalUrl(url: String) {
        runOnUiThread { openUrlInExternalBrowser(url) }
    }

    override fun onShowToast(message: String) {
        runOnUiThread {
            Toast.makeText(this, message, Toast.LENGTH_SHORT).show()
        }
    }

    override fun isNetworkOnline(): Boolean = networkMonitor.isCurrentlyConnected()
}
