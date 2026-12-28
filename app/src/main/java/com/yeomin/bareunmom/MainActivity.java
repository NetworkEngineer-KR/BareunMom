package com.yeomin.bareunmom;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Context;
import android.content.Intent;
import android.content.res.AssetManager;
import android.graphics.Color;
import android.graphics.Insets;
import android.media.AudioManager;
import android.media.ToneGenerator;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Vibrator;
import android.print.PrintAttributes;
import android.print.PrintManager;
import android.provider.CalendarContract;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.LinearLayout;

import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;

/**
 * 앱에 내장된 화면(assets/www)을 띄우고 공유, 인쇄, 파일 저장, 진동을 연결한다.
 * 인터넷 권한이 없으므로 화면은 외부와 통신할 수 없다.
 */
public class MainActivity extends Activity {

    /** 구글이 앱 내부 자산용으로 예약해 둔 주소. 실제 서버로 나가지 않는다. */
    private static final String HOST = "appassets.androidplatform.net";
    private static final String HOME = "https://" + HOST + "/index.html";
    private static final int REQ_EXPORT = 1;
    private static final int REQ_IMPORT = 2;
    private static final int MAX_IMPORT = 5 * 1024 * 1024;

    private WebView web;
    private View topBar;
    private View bottomBar;
    private String pendingExport;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);

        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        topBar = new View(this);
        bottomBar = new View(this);
        web = new WebView(this);
        int plate = getResources().getColor(R.color.plate);
        root.setBackgroundColor(plate);
        topBar.setBackgroundColor(plate);
        bottomBar.setBackgroundColor(plate);
        web.setBackgroundColor(plate);

        int match = LinearLayout.LayoutParams.MATCH_PARENT;
        root.addView(topBar, new LinearLayout.LayoutParams(match, 0));
        root.addView(web, new LinearLayout.LayoutParams(match, 0, 1f));
        root.addView(bottomBar, new LinearLayout.LayoutParams(match, 0));
        root.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener() {
            @Override
            public WindowInsets onApplyWindowInsets(View v, WindowInsets insets) {
                applyInsets(v, insets);
                return insets;
            }
        });
        setContentView(root);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        web.setWebViewClient(new AssetClient(getAssets()));
        web.addJavascriptInterface(new Bridge(), "GyeolNative");
        web.loadUrl(HOME);
    }

    /** 상태 표시줄, 내비게이션 바, 화면 노치, 키보드만큼 여백을 둔다. */
    private void applyInsets(View root, WindowInsets insets) {
        int left, top, right, bottom;
        if (Build.VERSION.SDK_INT >= 30) {
            Insets i = insets.getInsets(WindowInsets.Type.systemBars()
                    | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
            left = i.left;
            top = i.top;
            right = i.right;
            bottom = i.bottom;
        } else {
            left = insets.getSystemWindowInsetLeft();
            top = insets.getSystemWindowInsetTop();
            right = insets.getSystemWindowInsetRight();
            bottom = insets.getSystemWindowInsetBottom();
        }
        root.setPadding(left, 0, right, 0);
        setHeight(topBar, top);
        setHeight(bottomBar, bottom);
    }

    private static void setHeight(View v, int h) {
        if (v.getLayoutParams().height != h) {
            v.getLayoutParams().height = h;
            v.requestLayout();
        }
    }

    @Override
    public void onBackPressed() {
        web.evaluateJavascript("window.gyeolBack?gyeolBack():false", new ValueCallback<String>() {
            @Override
            public void onReceiveValue(String handled) {
                if ("true".equals(handled)) return;
                if (web.canGoBack()) web.goBack();
                else finish();
            }
        });
    }

    @Override
    protected void onDestroy() {
        web.removeJavascriptInterface("GyeolNative");
        web.destroy();
        super.onDestroy();
    }

    @Override
    protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request, result, data);
        if (result != RESULT_OK || data == null || data.getData() == null) {
            if (request == REQ_EXPORT) pendingExport = null;
            return;
        }
        Uri uri = data.getData();
        if (request == REQ_EXPORT) {
            String text = pendingExport;
            pendingExport = null;
            if (text == null) {
                message("저장하지 못했습니다. 다시 시도해 주세요.");
                return;
            }
            try (OutputStream out = getContentResolver().openOutputStream(uri)) {
                if (out == null) throw new IOException();
                out.write(text.getBytes(StandardCharsets.UTF_8));
                message("백업 파일을 저장했습니다");
            } catch (IOException | SecurityException e) {
                message("파일을 저장하지 못했습니다. 다른 폴더를 골라 주세요.");
            }
        } else if (request == REQ_IMPORT) {
            try (InputStream in = getContentResolver().openInputStream(uri)) {
                if (in == null) throw new IOException();
                ByteArrayOutputStream buf = new ByteArrayOutputStream();
                byte[] b = new byte[8192];
                int n;
                while ((n = in.read(b)) > 0) {
                    buf.write(b, 0, n);
                    if (buf.size() > MAX_IMPORT) throw new IOException();
                }
                call("gyeolImported", new String(buf.toByteArray(), StandardCharsets.UTF_8));
            } catch (IOException | SecurityException e) {
                message("파일을 읽지 못했습니다. 다시 골라 주세요.");
            }
        }
    }

    private void message(String text) {
        call("gyeolMsg", text);
    }

    private void call(String function, String argument) {
        web.evaluateJavascript("window." + function + "(" + JSONObject.quote(argument)
                .replace("\u2028", "\\u2028").replace("\u2029", "\\u2029") + ")", null);
    }

    private void open(Intent intent, int request) {
        try {
            startActivityForResult(intent, request);
        } catch (ActivityNotFoundException e) {
            pendingExport = null;
            message("이 기기에서 파일 앱을 찾을 수 없습니다.");
        }
    }

    /** 화면(app.js)에서 GyeolNative.* 로 부른다. 웹뷰 스레드에서 오므로 UI 스레드로 넘긴다. */
    private final class Bridge {

        @JavascriptInterface
        public void bars(final String top, final String bottom, final boolean topDark, final boolean bottomDark) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    int t, b;
                    try {
                        t = Color.parseColor(expand(top));
                        b = Color.parseColor(expand(bottom));
                    } catch (IllegalArgumentException e) {
                        return;
                    }
                    topBar.setBackgroundColor(t);
                    bottomBar.setBackgroundColor(b);
                    web.setBackgroundColor(t);
                    if (Build.VERSION.SDK_INT < 35) {
                        getWindow().setStatusBarColor(t);
                        getWindow().setNavigationBarColor(Build.VERSION.SDK_INT >= 26 ? b : Color.BLACK);
                    }
                    int flags = 0;
                    if (!topDark) flags |= View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
                    if (!bottomDark && Build.VERSION.SDK_INT >= 26) flags |= 0x10; // LIGHT_NAVIGATION_BAR
                    getWindow().getDecorView().setSystemUiVisibility(flags);
                }
            });
        }

        @JavascriptInterface
        public void share(final String text) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    Intent i = new Intent(Intent.ACTION_SEND);
                    i.setType("text/plain");
                    i.putExtra(Intent.EXTRA_TEXT, text);
                    startActivity(Intent.createChooser(i, "프로그램 공유"));
                }
            });
        }

        @JavascriptInterface
        public void print(final String title) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    PrintManager pm = (PrintManager) getSystemService(Context.PRINT_SERVICE);
                    if (pm == null) {
                        message("이 기기는 인쇄를 지원하지 않습니다.");
                        return;
                    }
                    pm.print(title, web.createPrintDocumentAdapter(title), new PrintAttributes.Builder().build());
                }
            });
        }

        @JavascriptInterface
        public void exportFile(final String name, final String text) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    pendingExport = text;
                    Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT);
                    i.addCategory(Intent.CATEGORY_OPENABLE);
                    i.setType("application/json");
                    i.putExtra(Intent.EXTRA_TITLE, name);
                    open(i, REQ_EXPORT);
                }
            });
        }

        @JavascriptInterface
        public void importFile() {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                    i.addCategory(Intent.CATEGORY_OPENABLE);
                    i.setType("*/*");
                    open(i, REQ_IMPORT);
                }
            });
        }

        /** 캘린더 앱의 새 일정 화면을 채워서 연다. 사용자가 직접 저장하므로 캘린더 권한이 필요 없다. */
        @JavascriptInterface
        public void addCalendar(final String title, final String note, final String begin, final int minutes, final String rule) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    long start;
                    try {
                        start = Long.parseLong(begin);
                    } catch (NumberFormatException e) {
                        return;
                    }
                    Intent i = new Intent(Intent.ACTION_INSERT);
                    i.setData(CalendarContract.Events.CONTENT_URI);
                    i.putExtra(CalendarContract.EXTRA_EVENT_BEGIN_TIME, start);
                    i.putExtra(CalendarContract.EXTRA_EVENT_END_TIME, start + minutes * 60000L);
                    i.putExtra(CalendarContract.Events.TITLE, title);
                    i.putExtra(CalendarContract.Events.DESCRIPTION, note);
                    i.putExtra(CalendarContract.Events.RRULE, rule);
                    try {
                        startActivity(i);
                    } catch (ActivityNotFoundException e) {
                        message("이 기기에서 캘린더 앱을 찾을 수 없습니다.");
                    }
                }
            });
        }

        @JavascriptInterface
        public void keepOn(final boolean on) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    if (on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                    else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                }
            });
        }

        @JavascriptInterface
        public void vibrate(int ms) {
            Vibrator v = (Vibrator) getSystemService(Context.VIBRATOR_SERVICE);
            if (v != null && v.hasVibrator()) v.vibrate(Math.max(1, Math.min(ms, 1000)));
        }

        @JavascriptInterface
        public void beep() {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    try {
                        final ToneGenerator tone = new ToneGenerator(AudioManager.STREAM_MUSIC, 70);
                        tone.startTone(ToneGenerator.TONE_PROP_BEEP2, 300);
                        web.postDelayed(new Runnable() {
                            @Override
                            public void run() {
                                tone.release();
                            }
                        }, 500);
                    } catch (RuntimeException ignored) {
                        // 소리 장치를 쓸 수 없으면 진동만 울린다
                    }
                }
            });
        }
    }

    /** #fff 를 #ffffff 로 늘린다. */
    private static String expand(String c) {
        if (c != null && c.length() == 4 && c.charAt(0) == '#') {
            return "#" + c.charAt(1) + c.charAt(1) + c.charAt(2) + c.charAt(2) + c.charAt(3) + c.charAt(3);
        }
        if (c == null || c.isEmpty()) throw new IllegalArgumentException();
        return c;
    }

    /** 내장 파일만 돌려주고 나머지 요청은 모두 막는다. */
    private static final class AssetClient extends WebViewClient {
        private final AssetManager assets;

        AssetClient(AssetManager assets) {
            this.assets = assets;
        }

        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            Uri u = request.getUrl();
            String path = u.getPath();
            if (HOST.equals(u.getHost()) && path != null && !path.contains("..")) {
                try {
                    Map<String, String> headers = new HashMap<>();
                    headers.put("Content-Security-Policy", "default-src 'self'; script-src 'self'; "
                            + "style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'none'");
                    return new WebResourceResponse(mime(path), "utf-8", 200, "OK", headers, assets.open("www" + path));
                } catch (IOException e) {
                    // 아래에서 404 로 처리
                }
            }
            return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found",
                    new HashMap<String, String>(), new ByteArrayInputStream(new byte[0]));
        }

        /** API 24 미만 시그니처지만 모든 버전에서 불린다. */
        @Override
        public boolean shouldOverrideUrlLoading(WebView view, String url) {
            return !HOST.equals(Uri.parse(url).getHost());
        }

        private static String mime(String p) {
            if (p.endsWith(".html")) return "text/html";
            if (p.endsWith(".js")) return "text/javascript";
            if (p.endsWith(".css")) return "text/css";
            if (p.endsWith(".webp")) return "image/webp";
            if (p.endsWith(".woff2")) return "font/woff2";
            return "application/octet-stream";
        }
    }
}
