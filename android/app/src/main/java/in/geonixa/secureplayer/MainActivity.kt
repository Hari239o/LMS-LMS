package `in`.geonixa.secureplayer

import android.annotation.SuppressLint
import android.content.ActivityNotFoundException
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.Color
import android.net.Uri
import android.os.Bundle
import android.view.View
import android.view.ViewGroup
import android.view.WindowManager
import android.webkit.CookieManager
import android.webkit.JavascriptInterface
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Button
import android.widget.FrameLayout
import android.widget.LinearLayout
import android.widget.ProgressBar
import androidx.activity.OnBackPressedCallback
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat

class MainActivity : AppCompatActivity() {

    companion object {
        private const val BASE_URL = "https://learn.geonixa.in"
        private const val START_URL = "$BASE_URL/login"
        private const val SECURE_UA_SUFFIX = "GeonixaSecurePlayer/1.0 (Android; FLAG_SECURE)"
        private val ALLOWED_HOST_SUFFIXES = listOf(
            "learn.geonixa.in",
            "lms-lms-seven.vercel.app",
            ".vercel.app",
            "accounts.google.com",
            "drive.google.com",
            "docs.google.com",
            ".googleusercontent.com",
            ".youtube-nocookie.com",
            "player.vimeo.com"
        )
    }

    private lateinit var webView: WebView
    private lateinit var progressBar: ProgressBar
    private lateinit var offlineContainer: LinearLayout
    private lateinit var fullscreenContainer: FrameLayout

    private var customView: View? = null
    private var customViewCallback: WebChromeClient.CustomViewCallback? = null
    private var filePathCallback: ValueCallback<Array<Uri>>? = null

    private val fileChooserLauncher =
        registerForActivityResult(ActivityResultContracts.StartActivityForResult()) { result ->
            val callback = filePathCallback ?: return@registerForActivityResult
            filePathCallback = null
            val uris = WebChromeClient.FileChooserParams.parseResult(result.resultCode, result.data)
            callback.onReceiveValue(uris)
        }

    inner class GeonixaSecureBridge {
        @JavascriptInterface
        fun isSecureApp(): Boolean = true

        @JavascriptInterface
        fun getPlatform(): String = "android"

        @JavascriptInterface
        fun isFlagSecureActive(): Boolean = true
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        // Strict Android OS screenshot & screen-recording protection BEFORE inflating any view
        enforceFlagSecure()
        super.onCreate(savedInstanceState)

        window.statusBarColor = Color.parseColor("#FFFFFF")
        WindowCompat.getInsetsController(window, window.decorView).isAppearanceLightStatusBars = true

        setContentView(R.layout.activity_main)

        webView = findViewById(R.id.webView)
        progressBar = findViewById(R.id.progressBar)
        offlineContainer = findViewById(R.id.offlineContainer)
        fullscreenContainer = findViewById(R.id.fullscreenContainer)

        findViewById<Button>(R.id.retryButton).setOnClickListener {
            offlineContainer.visibility = View.GONE
            webView.visibility = View.VISIBLE
            webView.reload()
        }

        setupCookies()
        setupWebView()
        setupBackNavigation()

        val initialUrl = resolveIntentUrl(intent) ?: START_URL
        webView.loadUrl(initialUrl)
    }

    override fun onResume() {
        super.onResume()
        enforceFlagSecure()
        webView.onResume()
    }

    override fun onPause() {
        webView.onPause()
        super.onPause()
    }

    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        enforceFlagSecure()
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        val deepUrl = resolveIntentUrl(intent)
        if (!deepUrl.isNullOrBlank()) {
            webView.loadUrl(deepUrl)
        }
    }

    override fun onDestroy() {
        webView.destroy()
        super.onDestroy()
    }

    private fun enforceFlagSecure() {
        window.setFlags(
            WindowManager.LayoutParams.FLAG_SECURE,
            WindowManager.LayoutParams.FLAG_SECURE
        )
    }

    private fun setupCookies() {
        val cm = CookieManager.getInstance()
        cm.setAcceptCookie(true)
        cm.setAcceptThirdPartyCookies(webView, true)
        listOf(BASE_URL, "https://lms-lms-seven.vercel.app").forEach { origin ->
            cm.setCookie(origin, "gx_secure_app=android-v1; Path=/; Secure; SameSite=Lax")
        }
        cm.flush()
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun setupWebView() {
        val settings = webView.settings
        settings.javaScriptEnabled = true
        settings.domStorageEnabled = true
        settings.mediaPlaybackRequiresUserGesture = false
        settings.allowFileAccess = false
        settings.allowContentAccess = true
        settings.mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
        settings.useWideViewPort = true
        settings.loadWithOverviewMode = true
        settings.setSupportZoom(false)
        settings.builtInZoomControls = false
        settings.displayZoomControls = false

        val defaultUa = settings.userAgentString ?: ""
        if (!defaultUa.contains("GeonixaSecurePlayer/")) {
            settings.userAgentString = "$defaultUa $SECURE_UA_SUFFIX"
        }

        // Disable long-press selection/save menus inside WebView
        webView.isLongClickable = false
        webView.setOnLongClickListener { true }
        webView.isHapticFeedbackEnabled = false

        webView.addJavascriptInterface(GeonixaSecureBridge(), "GeonixaAndroidBridge")

        webView.webViewClient = object : WebViewClient() {
            override fun onPageStarted(view: WebView?, url: String?, favicon: Bitmap?) {
                super.onPageStarted(view, url, favicon)
                progressBar.visibility = View.VISIBLE
                injectSecureMarker(view)
            }

            override fun onPageFinished(view: WebView?, url: String?) {
                super.onPageFinished(view, url)
                progressBar.visibility = View.GONE
                offlineContainer.visibility = View.GONE
                webView.visibility = View.VISIBLE
                injectSecureMarker(view)
                CookieManager.getInstance().flush()
            }

            override fun onReceivedError(
                view: WebView?,
                request: WebResourceRequest?,
                error: WebResourceError?
            ) {
                super.onReceivedError(view, request, error)
                if (request?.isForMainFrame == true) {
                    progressBar.visibility = View.GONE
                    offlineContainer.visibility = View.VISIBLE
                }
            }

            override fun shouldOverrideUrlLoading(
                view: WebView?,
                request: WebResourceRequest?
            ): Boolean {
                val uri = request?.url ?: return false
                val scheme = uri.scheme?.lowercase() ?: ""

                if (scheme == "geonixa-lms") {
                    val target = resolveDeepLinkUri(uri)
                    if (!target.isNullOrBlank()) view?.loadUrl(target)
                    return true
                }

                if (scheme == "https" && isAllowedUrl(uri)) {
                    return false
                }

                // Do not leak course/dashboard URLs externally; only allow external meeting links (Meet/Zoom) or tel/mailto
                val host = uri.host?.lowercase() ?: ""
                if (host.contains("meet.google.com") || host.contains("zoom.us") || scheme == "mailto" || scheme == "tel") {
                    try {
                        startActivity(Intent(Intent.ACTION_VIEW, uri))
                    } catch (_: ActivityNotFoundException) {
                    }
                    return true
                }

                return true
            }
        }

        webView.webChromeClient = object : WebChromeClient() {
            override fun onProgressChanged(view: WebView?, newProgress: Int) {
                progressBar.progress = newProgress
                progressBar.visibility = if (newProgress in 1..99) View.VISIBLE else View.GONE
            }

            override fun onShowCustomView(view: View?, callback: CustomViewCallback?) {
                if (view == null) return
                if (customView != null) {
                    callback?.onCustomViewHidden()
                    return
                }
                enforceFlagSecure()
                customView = view
                customViewCallback = callback
                fullscreenContainer.addView(
                    view,
                    FrameLayout.LayoutParams(
                        ViewGroup.LayoutParams.MATCH_PARENT,
                        ViewGroup.LayoutParams.MATCH_PARENT
                    )
                )
                fullscreenContainer.visibility = View.VISIBLE
                webView.visibility = View.GONE
                val insetsController = WindowCompat.getInsetsController(window, window.decorView)
                insetsController.hide(WindowInsetsCompat.Type.systemBars())
                insetsController.systemBarsBehavior =
                    WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
            }

            override fun onHideCustomView() {
                val view = customView ?: return
                fullscreenContainer.removeView(view)
                fullscreenContainer.visibility = View.GONE
                webView.visibility = View.VISIBLE
                customView = null
                customViewCallback?.onCustomViewHidden()
                customViewCallback = null
                WindowCompat.getInsetsController(window, window.decorView)
                    .show(WindowInsetsCompat.Type.systemBars())
            }

            override fun onShowFileChooser(
                webView: WebView?,
                filePathCallback: ValueCallback<Array<Uri>>?,
                fileChooserParams: FileChooserParams?
            ): Boolean {
                this@MainActivity.filePathCallback?.onReceiveValue(null)
                this@MainActivity.filePathCallback = filePathCallback
                return try {
                    val intent = fileChooserParams?.createIntent() ?: Intent(Intent.ACTION_GET_CONTENT).apply {
                        addCategory(Intent.CATEGORY_OPENABLE)
                        type = "*/*"
                    }
                    fileChooserLauncher.launch(intent)
                    true
                } catch (_: Exception) {
                    this@MainActivity.filePathCallback = null
                    false
                }
            }
        }
    }

    private fun injectSecureMarker(view: WebView?) {
        val js = """
            (function() {
              try {
                if (document.documentElement) {
                  document.documentElement.dataset.geonixaSecureApp = 'android';
                }
                window.geonixaSecurePlayer = {
                  isSecureApp: true,
                  platform: 'android',
                  contentProtection: true,
                  version: '1.0.0'
                };
              } catch (e) {}
            })();
        """.trimIndent()
        view?.evaluateJavascript(js, null)
    }

    private fun isAllowedUrl(uri: Uri): Boolean {
        val host = uri.host?.lowercase() ?: return false
        return ALLOWED_HOST_SUFFIXES.any { suffix ->
            if (suffix.startsWith(".")) host.endsWith(suffix) else host == suffix
        }
    }

    private fun resolveIntentUrl(intent: Intent?): String? {
        val data = intent?.data ?: return null
        if (data.scheme.equals("geonixa-lms", ignoreCase = true)) {
            return resolveDeepLinkUri(data)
        }
        if (data.scheme.equals("https", ignoreCase = true) && isAllowedUrl(data)) {
            return data.toString()
        }
        return null
    }

    private fun resolveDeepLinkUri(uri: Uri): String? {
        val targetParam = uri.getQueryParameter("url")
        if (!targetParam.isNullOrBlank()) {
            val parsed = Uri.parse(targetParam)
            if (parsed.scheme.equals("https", ignoreCase = true) && isAllowedUrl(parsed)) {
                return parsed.toString()
            }
        }
        val path = uri.path?.trimStart('/') ?: ""
        return if (path.isNotBlank()) "$BASE_URL/$path" else null
    }

    private fun setupBackNavigation() {
        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                if (customView != null) {
                    webView.webChromeClient?.onHideCustomView()
                    return
                }
                if (webView.canGoBack()) {
                    webView.goBack()
                    return
                }
                isEnabled = false
                onBackPressedDispatcher.onBackPressed()
            }
        })
    }
}
