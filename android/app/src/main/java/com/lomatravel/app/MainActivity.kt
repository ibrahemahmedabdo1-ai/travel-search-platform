package com.lomatravel.app

import android.app.Activity
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.view.Gravity
import android.view.View
import android.view.ViewGroup
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import android.widget.LinearLayout
import android.widget.TextView

class MainActivity : Activity() {
    private val mainHandler = Handler(Looper.getMainLooper())
    private var webView: WebView? = null

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        window.statusBarColor = Color.rgb(11, 17, 32)
        window.navigationBarColor = Color.rgb(11, 17, 32)
        showSplash()
        mainHandler.postDelayed({ showWebsite() }, 1750)
    }

    private fun showSplash() {
        val root = FrameLayout(this).apply {
            background = GradientDrawable(
                GradientDrawable.Orientation.TL_BR,
                intArrayOf(Color.rgb(8, 18, 42), Color.rgb(19, 55, 111), Color.rgb(11, 17, 32))
            )
        }

        val content = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER
        }

        val mark = TextView(this).apply {
            text = "✈"
            textSize = 38f
            gravity = Gravity.CENTER
            setTextColor(Color.WHITE)
            background = GradientDrawable().apply {
                shape = GradientDrawable.OVAL
                colors = intArrayOf(Color.rgb(56, 164, 255), Color.rgb(20, 87, 217))
                setStroke(dp(2), Color.argb(90, 255, 255, 255))
            }
            elevation = dp(10).toFloat()
        }
        content.addView(mark, LinearLayout.LayoutParams(dp(92), dp(92)).apply {
            bottomMargin = dp(22)
        })

        val brand = TextView(this).apply {
            text = "Loma"
            textSize = 42f
            letterSpacing = -0.03f
            gravity = Gravity.CENTER
            setTextColor(Color.WHITE)
            typeface = Typeface.create("sans-serif", Typeface.BOLD)
        }
        content.addView(brand)

        val sub = TextView(this).apply {
            text = "T R A V E L"
            textSize = 14f
            letterSpacing = 0.28f
            gravity = Gravity.CENTER
            setTextColor(Color.rgb(255, 173, 67))
            typeface = Typeface.create("sans-serif", Typeface.BOLD)
        }
        content.addView(sub, LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT
        ).apply { topMargin = dp(2) })

        val tagline = TextView(this).apply {
            text = "Discover more. Travel better."
            textSize = 13f
            gravity = Gravity.CENTER
            setTextColor(Color.rgb(215, 226, 245))
        }
        content.addView(tagline, LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT
        ).apply { topMargin = dp(22) })

        root.addView(content, FrameLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT
        ))
        setContentView(root)
    }

    private fun showWebsite() {
        val view = WebView(this)
        webView = view
        view.setBackgroundColor(Color.WHITE)
        view.settings.javaScriptEnabled = true
        view.settings.domStorageEnabled = true
        view.settings.loadsImagesAutomatically = true
        view.settings.useWideViewPort = true
        view.settings.loadWithOverviewMode = false
        view.settings.javaScriptCanOpenWindowsAutomatically = false
        view.settings.setSupportMultipleWindows(false)
        view.isVerticalScrollBarEnabled = false
        view.isHorizontalScrollBarEnabled = false
        view.webChromeClient = WebChromeClient()
        view.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(view: WebView?, request: WebResourceRequest?): Boolean {
                val url = request?.url?.toString() ?: return true
                return !url.startsWith("https://travel-search-platform.vercel.app/")
            }

            override fun onPageFinished(view: WebView?, url: String?) {
                super.onPageFinished(view, url)
                disableDemoActions(view)
            }
        }
        setContentView(view)
        view.loadUrl("https://travel-search-platform.vercel.app/loma-travel-experience.html")
    }

    private fun disableDemoActions(view: WebView?) {
        val script = """
            (function () {
              if (window.__lomaPreviewGuardsInstalled) return;
              window.__lomaPreviewGuardsInstalled = true;
              document.addEventListener('click', function (event) {
                var control = event.target && event.target.closest
                  ? event.target.closest('a,button,[role="button"],input[type="submit"]')
                  : null;
                if (control) {
                  event.preventDefault();
                  event.stopPropagation();
                  event.stopImmediatePropagation();
                }
              }, true);
              document.addEventListener('submit', function (event) {
                event.preventDefault();
                event.stopPropagation();
                event.stopImmediatePropagation();
              }, true);
              document.addEventListener('keydown', function (event) {
                if (event.key === 'Enter' && event.target &&
                    /^(INPUT|SELECT|TEXTAREA)$/.test(event.target.tagName)) {
                  event.preventDefault();
                  event.stopImmediatePropagation();
                }
              }, true);
              document.querySelectorAll('input,select,textarea').forEach(function (field) {
                field.setAttribute('autocomplete', 'off');
                field.setAttribute('aria-disabled', 'true');
                if (field.tagName === 'INPUT' || field.tagName === 'TEXTAREA') field.readOnly = true;
                if (field.tagName === 'SELECT') field.disabled = true;
              });
            })();
        """.trimIndent()
        view?.evaluateJavascript(script, null)
    }

    override fun onBackPressed() {
        val current = webView
        if (current != null && current.canGoBack()) current.goBack() else super.onBackPressed()
    }

    override fun onDestroy() {
        mainHandler.removeCallbacksAndMessages(null)
        webView?.apply {
            stopLoading()
            destroy()
        }
        webView = null
        super.onDestroy()
    }

    private fun dp(value: Int): Int = (value * resources.displayMetrics.density).toInt()
}
