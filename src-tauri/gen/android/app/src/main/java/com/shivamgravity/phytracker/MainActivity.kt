package com.shivamgravity.phytracker

import android.os.Bundle
import android.view.View
import android.view.ViewGroup
import android.webkit.JavascriptInterface
import android.webkit.WebView
import androidx.activity.enableEdgeToEdge
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat

class MainActivity : TauriActivity() {
  private var safeTopDp = 0
  private var safeBottomDp = 0

  override fun onCreate(savedInstanceState: Bundle?) {
    enableEdgeToEdge()
    super.onCreate(savedInstanceState)

    // Ensure status bar icons are dark by default in light mode
    val insetsController = WindowCompat.getInsetsController(window, window.decorView)
    insetsController.isAppearanceLightStatusBars = true

    ViewCompat.setOnApplyWindowInsetsListener(window.decorView) { _, insets ->
      val statusBar = insets.getInsets(WindowInsetsCompat.Type.statusBars())
      val navBar = insets.getInsets(WindowInsetsCompat.Type.navigationBars())
      val density = resources.displayMetrics.density
      val topDp = (statusBar.top / density).toInt()
      val bottomDp = (navBar.bottom / density).toInt()

      if (topDp != safeTopDp || bottomDp != safeBottomDp) {
        safeTopDp = topDp
        safeBottomDp = bottomDp
        injectInsets()
      }
      insets
    }

    setupBridge()
  }

  override fun onResume() {
    super.onResume()
    injectInsets()
  }

  private fun findWebView(view: View?): WebView? {
    if (view is WebView) return view
    if (view is ViewGroup) {
      for (i in 0 until view.childCount) {
        val child = findWebView(view.getChildAt(i))
        if (child != null) return child
      }
    }
    return null
  }

  private fun setupBridge() {
    window.decorView.post {
      val webView = findWebView(window.decorView) ?: return@post
      webView.addJavascriptInterface(this, "AndroidStatusBarBridge")
    }
  }

  @JavascriptInterface
  fun setStatusBarDarkIcons(darkIcons: Boolean) {
    runOnUiThread {
      val insetsController = WindowCompat.getInsetsController(window, window.decorView)
      insetsController.isAppearanceLightStatusBars = darkIcons
    }
  }

  private fun injectInsets() {
    if (safeTopDp <= 0 && safeBottomDp <= 0) return
    window.decorView.post {
      val webView = findWebView(window.decorView) ?: return@post
      val js = """
        (function() {
          document.documentElement.style.setProperty('--android-safe-top', '${safeTopDp}px');
          document.documentElement.style.setProperty('--android-safe-bottom', '${safeBottomDp}px');
        })();
      """.trimIndent()
      webView.evaluateJavascript(js, null)
    }
  }
}
