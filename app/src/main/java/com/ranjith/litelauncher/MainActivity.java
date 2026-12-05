package com.ranjith.litelauncher;

import android.Manifest;
import android.app.Activity;
import android.app.ActivityManager;
import android.app.SearchManager;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Insets;
import android.graphics.drawable.Drawable;
import android.location.Address;
import android.location.Geocoder;
import android.location.Location;
import android.location.LocationManager;
import android.net.Uri;
import android.os.BatteryManager;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.os.StatFs;
import android.os.SystemClock;
import android.provider.Settings;
import android.util.Base64;
import android.view.Window;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;

public class MainActivity extends Activity {

    private static final int BG = 0xFF3D0A30;
    private static final int REQ_LOCATION = 7;

    private WebView web;
    private Location freshLocation;
    private String placeName = "";
    private String placeKey = "";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        Window w = getWindow();
        w.setDecorFitsSystemWindows(false);
        w.setStatusBarColor(Color.TRANSPARENT);
        w.setNavigationBarColor(Color.TRANSPARENT);
        w.getDecorView().setBackgroundColor(BG);

        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(BG);
        web = new WebView(this);
        web.setBackgroundColor(BG);
        root.addView(web, new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));

        // Keep the page clear of the status bar, navigation bar and keyboard.
        root.setOnApplyWindowInsetsListener((v, insets) -> {
            Insets bars = insets.getInsets(WindowInsets.Type.systemBars());
            Insets ime = insets.getInsets(WindowInsets.Type.ime());
            v.setPadding(bars.left, bars.top, bars.right, Math.max(bars.bottom, ime.bottom));
            return WindowInsets.CONSUMED;
        });

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(true);
        s.setAllowFileAccessFromFileURLs(true);
        s.setAllowUniversalAccessFromFileURLs(true);
        s.setTextZoom(100);
        web.setOverScrollMode(WebView.OVER_SCROLL_NEVER);
        web.setWebViewClient(new WebViewClient());
        web.addJavascriptInterface(new Bridge(), "Android");
        web.loadUrl("file:///android_asset/index.html");

        setContentView(root);

        SharedPreferences prefs = getPreferences(MODE_PRIVATE);
        if (!prefs.getBoolean("askedLocation", false) && !hasLocation()) {
            prefs.edit().putBoolean("askedLocation", true).apply();
            requestPermissions(new String[]{Manifest.permission.ACCESS_COARSE_LOCATION}, REQ_LOCATION);
        }
    }

    private void js(String code) {
        if (web != null) web.post(() -> web.evaluateJavascript(code, null));
    }

    @Override
    protected void onResume() {
        super.onResume();
        js("window.onResume && window.onResume()");
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        // Home button pressed while the launcher is already showing.
        js("window.onHome && window.onHome()");
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        // A launcher never closes itself; let the page close sheets/search instead.
        js("window.onBack && window.onBack()");
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] results) {
        super.onRequestPermissionsResult(requestCode, permissions, results);
        if (requestCode == REQ_LOCATION && hasLocation()) {
            fetchFreshLocation();
            js("window.onLocationGranted && window.onLocationGranted()");
        }
    }

    private boolean hasLocation() {
        return checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED;
    }

    private void start(Intent i) {
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        runOnUiThread(() -> {
            try {
                startActivity(i);
            } catch (Exception e) {
                Toast.makeText(this, "Couldn't open that", Toast.LENGTH_SHORT).show();
            }
        });
    }

    private void fetchFreshLocation() {
        if (!hasLocation()) return;
        try {
            LocationManager lm = (LocationManager) getSystemService(LOCATION_SERVICE);
            String provider = lm.isProviderEnabled(LocationManager.NETWORK_PROVIDER)
                    ? LocationManager.NETWORK_PROVIDER : LocationManager.FUSED_PROVIDER;
            lm.getCurrentLocation(provider, null, getMainExecutor(), loc -> {
                if (loc == null) return;
                boolean hadNone = freshLocation == null;
                freshLocation = loc;
                if (hadNone) js("window.onLocationGranted && window.onLocationGranted()");
            });
        } catch (Exception ignored) {
        }
    }

    /** Everything the page can ask the phone for. Names match app.js. */
    public class Bridge {

        @JavascriptInterface
        public String apps() {
            JSONArray out = new JSONArray();
            try {
                PackageManager pm = getPackageManager();
                Intent main = new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER);
                List<ResolveInfo> list = pm.queryIntentActivities(main, 0);
                Set<String> seen = new HashSet<>();
                for (ResolveInfo ri : list) {
                    String pkg = ri.activityInfo.packageName;
                    if (pkg.equals(getPackageName()) || !seen.add(pkg)) continue;
                    JSONObject o = new JSONObject();
                    o.put("label", String.valueOf(ri.loadLabel(pm)));
                    o.put("pkg", pkg);
                    out.put(o);
                }
            } catch (Exception ignored) {
            }
            return out.toString();
        }

        @JavascriptInterface
        public String icon(String pkg) {
            try {
                Drawable d = getPackageManager().getApplicationIcon(pkg);
                int size = 112;
                Bitmap bmp = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888);
                Canvas c = new Canvas(bmp);
                d.setBounds(0, 0, size, size);
                d.draw(c);
                ByteArrayOutputStream bos = new ByteArrayOutputStream();
                bmp.compress(Bitmap.CompressFormat.PNG, 100, bos);
                bmp.recycle();
                return Base64.encodeToString(bos.toByteArray(), Base64.NO_WRAP);
            } catch (Exception e) {
                return "";
            }
        }

        @JavascriptInterface
        public void launch(String pkg) {
            Intent i = getPackageManager().getLaunchIntentForPackage(pkg);
            if (i != null) start(i);
        }

        @JavascriptInterface
        public void appInfo(String pkg) {
            start(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + pkg)));
        }

        @JavascriptInterface
        public void askClaude(String q) {
            Intent send = new Intent(Intent.ACTION_SEND);
            send.setType("text/plain");
            send.putExtra(Intent.EXTRA_TEXT, q);
            send.setPackage("com.anthropic.claude");
            send.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            runOnUiThread(() -> {
                try {
                    startActivity(send);
                } catch (ActivityNotFoundException e) {
                    openUrl("https://claude.ai/new?q=" + Uri.encode(q));
                }
            });
        }

        @JavascriptInterface
        public void webSearch(String q) {
            Intent i = new Intent(Intent.ACTION_WEB_SEARCH);
            i.putExtra(SearchManager.QUERY, q);
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            runOnUiThread(() -> {
                try {
                    startActivity(i);
                } catch (ActivityNotFoundException e) {
                    openUrl("https://www.google.com/search?q=" + Uri.encode(q));
                }
            });
        }

        @JavascriptInterface
        public void openUrl(String url) {
            start(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
        }

        @JavascriptInterface
        public void toast(String text) {
            runOnUiThread(() -> Toast.makeText(MainActivity.this, text, Toast.LENGTH_SHORT).show());
        }

        @JavascriptInterface
        public String battery() {
            JSONObject o = new JSONObject();
            try {
                Intent b = registerReceiver(null, new IntentFilter(Intent.ACTION_BATTERY_CHANGED));
                if (b == null) return "";
                int level = b.getIntExtra(BatteryManager.EXTRA_LEVEL, -1);
                int scale = b.getIntExtra(BatteryManager.EXTRA_SCALE, 100);
                int status = b.getIntExtra(BatteryManager.EXTRA_STATUS, -1);
                int plugged = b.getIntExtra(BatteryManager.EXTRA_PLUGGED, 0);
                int health = b.getIntExtra(BatteryManager.EXTRA_HEALTH, BatteryManager.BATTERY_HEALTH_UNKNOWN);
                o.put("level", Math.round(level * 100f / scale));
                o.put("charging", status == BatteryManager.BATTERY_STATUS_CHARGING || status == BatteryManager.BATTERY_STATUS_FULL);
                o.put("plugged", plugged == BatteryManager.BATTERY_PLUGGED_AC ? "ac"
                        : plugged == BatteryManager.BATTERY_PLUGGED_USB ? "usb"
                        : plugged == BatteryManager.BATTERY_PLUGGED_WIRELESS ? "wireless" : "");
                o.put("temp", b.getIntExtra(BatteryManager.EXTRA_TEMPERATURE, 0) / 10.0);
                o.put("voltage", b.getIntExtra(BatteryManager.EXTRA_VOLTAGE, 0) / 1000.0);
                o.put("health", health == BatteryManager.BATTERY_HEALTH_GOOD ? "good"
                        : health == BatteryManager.BATTERY_HEALTH_OVERHEAT ? "hot"
                        : health == BatteryManager.BATTERY_HEALTH_DEAD ? "worn"
                        : health == BatteryManager.BATTERY_HEALTH_COLD ? "cold" : "ok");
                o.put("cycles", b.getIntExtra("android.os.extra.CYCLE_COUNT", -1));
            } catch (Exception ignored) {
            }
            return o.toString();
        }

        @JavascriptInterface
        public String device() {
            JSONObject o = new JSONObject();
            try {
                ActivityManager am = (ActivityManager) getSystemService(ACTIVITY_SERVICE);
                ActivityManager.MemoryInfo mi = new ActivityManager.MemoryInfo();
                am.getMemoryInfo(mi);
                StatFs fs = new StatFs(Environment.getDataDirectory().getPath());
                String kernel = System.getProperty("os.version", "");
                int dash = kernel.indexOf('-');
                if (dash > 0) kernel = kernel.substring(0, dash);
                Intent main = new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER);
                o.put("model", Build.MODEL);
                o.put("brand", Build.MANUFACTURER);
                o.put("android", Build.VERSION.RELEASE);
                o.put("sdk", Build.VERSION.SDK_INT);
                o.put("kernel", kernel);
                o.put("uptimeMs", SystemClock.elapsedRealtime());
                o.put("memTotal", mi.totalMem);
                o.put("memAvail", mi.availMem);
                o.put("diskTotal", fs.getTotalBytes());
                o.put("diskFree", fs.getAvailableBytes());
                o.put("cores", Runtime.getRuntime().availableProcessors());
                o.put("soc", Build.VERSION.SDK_INT >= 31 ? Build.SOC_MODEL : Build.HARDWARE);
                o.put("apps", getPackageManager().queryIntentActivities(main, 0).size());
            } catch (Exception ignored) {
            }
            return o.toString();
        }

        @JavascriptInterface
        public void requestLocation() {
            runOnUiThread(() -> {
                if (hasLocation()) {
                    fetchFreshLocation();
                    toast("Location is already on");
                } else {
                    requestPermissions(new String[]{Manifest.permission.ACCESS_COARSE_LOCATION}, REQ_LOCATION);
                }
            });
        }

        @JavascriptInterface
        @SuppressWarnings("deprecation")
        public String location() {
            if (!hasLocation()) return "";
            try {
                LocationManager lm = (LocationManager) getSystemService(LOCATION_SERVICE);
                Location best = freshLocation;
                for (String p : lm.getProviders(true)) {
                    Location l = lm.getLastKnownLocation(p);
                    if (l != null && (best == null || l.getTime() > best.getTime())) best = l;
                }
                // Ask for a newer fix in the background for next time.
                runOnUiThread(MainActivity.this::fetchFreshLocation);
                if (best == null) return "";
                String key = String.format(Locale.US, "%.2f,%.2f", best.getLatitude(), best.getLongitude());
                if (!key.equals(placeKey)) {
                    placeKey = key;
                    placeName = "";
                    try {
                        List<Address> a = new Geocoder(MainActivity.this, Locale.ENGLISH)
                                .getFromLocation(best.getLatitude(), best.getLongitude(), 1);
                        if (a != null && !a.isEmpty()) {
                            Address ad = a.get(0);
                            placeName = ad.getSubLocality() != null ? ad.getSubLocality()
                                    : ad.getLocality() != null ? ad.getLocality() : "";
                        }
                    } catch (Exception ignored) {
                    }
                }
                JSONObject o = new JSONObject();
                o.put("lat", best.getLatitude());
                o.put("lon", best.getLongitude());
                o.put("name", placeName);
                return o.toString();
            } catch (Exception e) {
                return "";
            }
        }
    }
}
