package com.ranjith.stilla;

import android.Manifest;
import android.animation.Animator;
import android.animation.AnimatorListenerAdapter;
import android.app.Activity;
import android.app.AlertDialog;
import android.app.SearchManager;
import android.appwidget.AppWidgetHost;
import android.appwidget.AppWidgetHostView;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProviderInfo;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.content.res.Configuration;
import android.database.Cursor;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Insets;
import android.graphics.Typeface;
import android.graphics.drawable.Drawable;
import android.graphics.drawable.GradientDrawable;
import android.location.Location;
import android.location.LocationManager;
import android.net.Uri;
import android.os.Bundle;
import android.provider.ContactsContract;
import android.provider.Settings;
import android.util.Base64;
import android.util.TypedValue;
import android.os.Build;
import android.view.Gravity;
import android.view.HapticFeedbackConstants;
import android.view.MotionEvent;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.view.WindowInsets;
import android.view.animation.PathInterpolator;
import android.webkit.JavascriptInterface;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.lang.reflect.Method;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

public class MainActivity extends Activity {

    private static final int REQ_LOCATION = 1, REQ_CONTACTS = 2, REQ_BIND = 3, REQ_CONFIG = 4, REQ_IMAGE = 5, REQ_IMAGES = 6, REQ_SAVE = 7, REQ_OPEN = 8;
    private static final int HOST_ID = 0x5714;

    private FrameLayout root;
    private WebView web;
    private ScrollView panel;
    private LinearLayout widgetList;
    private TextView editBtn;
    private boolean panelOpen = false, editMode = false;
    private boolean dark = false;
    private int cBg = 0xFFF2F0EB, cInk = 0xFF24272B, cMuted = 0xFF9A9C9C, cSurface = 0xFFFBFAF7;
    private AppWidgetHost host;
    private AppWidgetManager awm;
    private SharedPreferences prefs;
    private int pendingId = -1;
    private AppWidgetProviderInfo pendingInfo;
    private final PathInterpolator ease = new PathInterpolator(0.22f, 0.9f, 0.24f, 1f);

    // ------------------------------------------------------------------ setup

    /** Cached list of launchable apps; cleared whenever an app is installed, removed, updated or the language changes. */
    private static volatile String appsCache = null;

    private void watchApps() {
        try {
            android.content.pm.LauncherApps la = (android.content.pm.LauncherApps) getSystemService(LAUNCHER_APPS_SERVICE);
            la.registerCallback(new android.content.pm.LauncherApps.Callback() {
                private void changed(String pkg) { appsCache = null; js("window.onAppsChanged && window.onAppsChanged(" + JSONObject.quote(pkg == null ? "" : pkg) + ")"); }
                @Override public void onPackageRemoved(String pkg, android.os.UserHandle u) { changed(pkg); }
                @Override public void onPackageAdded(String pkg, android.os.UserHandle u) { changed(pkg); }
                @Override public void onPackageChanged(String pkg, android.os.UserHandle u) { changed(pkg); }
                @Override public void onPackagesAvailable(String[] p, android.os.UserHandle u, boolean r) { changed(null); }
                @Override public void onPackagesUnavailable(String[] p, android.os.UserHandle u, boolean r) { changed(null); }
            });
        } catch (Exception ignored) { }
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        watchApps();
        prefs = getSharedPreferences("stilla", MODE_PRIVATE);
        dark = "dark".equals(prefs.getString("theme", isSystemDark() ? "dark" : "light"));
        loadColors(prefs.getString("colors", ""));
        awm = AppWidgetManager.getInstance(this);
        host = new AppWidgetHost(getApplicationContext(), HOST_ID);

        Window w = getWindow();
        w.setDecorFitsSystemWindows(false);
        w.setStatusBarColor(Color.TRANSPARENT);
        w.setNavigationBarColor(Color.TRANSPARENT);
        w.setNavigationBarContrastEnforced(false);   // no white band behind the navigation buttons
        w.setStatusBarContrastEnforced(false);

        root = new FrameLayout(this);
        web = new WebView(this);
        root.addView(web, new FrameLayout.LayoutParams(-1, -1));
        buildPanel();
        root.addView(panel, new FrameLayout.LayoutParams(-1, -1));
        root.setOnApplyWindowInsetsListener((v, insets) -> {
            Insets bars = insets.getInsets(WindowInsets.Type.systemBars());
            Insets ime = insets.getInsets(WindowInsets.Type.ime());
            web.setPadding(0, 0, 0, 0);
            ((FrameLayout.LayoutParams) web.getLayoutParams()).setMargins(bars.left, bars.top, bars.right, Math.max(bars.bottom, ime.bottom));
            web.requestLayout();
            panel.setPadding(bars.left, bars.top, bars.right, bars.bottom);
            return WindowInsets.CONSUMED;
        });

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(true);
        s.setAllowUniversalAccessFromFileURLs(true);
        s.setTextZoom(100);
        s.setOffscreenPreRaster(true);              // keep the list painted ahead of the finger
        web.setLayerType(View.LAYER_TYPE_HARDWARE, null);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        web.setWebViewClient(new WebViewClient());
        web.addJavascriptInterface(new Bridge(), "Android");
        web.loadUrl("file:///android_asset/index.html");

        setContentView(root);
        // Android 13+ (and required from target API 36): back arrives through this callback, not onBackPressed
        getOnBackInvokedDispatcher().registerOnBackInvokedCallback(android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::handleBack);
        applyColors();
        loadWidgets();
        NotificationWatcher.onChange = () -> {
            if (web == null) return;
            web.removeCallbacks(notifPing);
            web.postDelayed(notifPing, 250);
        };

    }

    @Override
    protected void onStart() {
        super.onStart();
        try { host.startListening(); } catch (Exception ignored) { }
    }

    @Override
    protected void onStop() {
        super.onStop();
        inFront = false;
        try { host.stopListening(); } catch (Exception ignored) { }
    }

    /** False while another app covers Buddha (between onStop and onResume). Android pauses even a showing launcher before onNewIntent, so stop is the reliable signal. */
    private boolean inFront = false;

    @Override
    protected void onResume() {
        super.onResume();
        inFront = true;
        js("window.onResume && window.onResume()");
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        // Home pressed while Buddha is showing → go to the home page. Coming back from another app → stay where you were (e.g. the widgets screen).
        if (inFront && panelOpen) closePanel();
        js("window.onHome && window.onHome(" + inFront + ")");
    }

    /** Back (button or gesture): close the widgets screen, else let the page close a sheet/search/drawer. A launcher never exits. */
    private void handleBack() {
        if (panelOpen) closePanel();
        else js("window.onBack && window.onBack()");
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() { handleBack(); }   // only used on older Android versions

    @Override
    public void onConfigurationChanged(Configuration c) {
        appsCache = null;   // app names can change with the language
        super.onConfigurationChanged(c);
        js("window.onThemeChanged && window.onThemeChanged()");
    }

    private boolean isSystemDark() {
        return (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES;
    }

    private final Runnable notifPing = () -> js("window.onNotifChanged && window.onNotifChanged()");

    private void js(String code) {
        if (web != null) web.post(() -> web.evaluateJavascript(code, null));
    }

    private int dp(float v) {
        return Math.round(TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, v, getResources().getDisplayMetrics()));
    }

    private void start(Intent i) {
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        runOnUiThread(() -> {
            try { startActivity(i); }
            catch (Exception e) { Toast.makeText(this, "Couldn't open that", Toast.LENGTH_SHORT).show(); }
        });
    }

    // ------------------------------------------------------------ colours

    private int bg() { return cBg; }
    private int ink() { return cInk; }
    private int muted() { return cMuted; }
    private int surface() { return cSurface; }

    private void loadColors(String json) {
        try {
            JSONObject o = new JSONObject(json);
            cBg = Color.parseColor(o.getString("bg"));
            cInk = Color.parseColor(o.getString("ink"));
            cMuted = Color.parseColor(o.getString("muted"));
            cSurface = Color.parseColor(o.getString("surface"));
            dark = o.optBoolean("dark", dark);
        } catch (Exception e) {
            if (dark) { cBg = 0xFF141619; cInk = 0xFFECE9E3; cMuted = 0xFF6F747B; cSurface = 0xFF1C1F23; }
        }
    }

    private void applyColors() {
        // the window itself carries the theme colour, so nothing flashes before the page paints
        getWindow().setBackgroundDrawable(new android.graphics.drawable.ColorDrawable(bg()));
        getWindow().getDecorView().setBackgroundColor(bg());
        root.setBackgroundColor(bg());
        web.setBackgroundColor(bg());
        panel.setBackgroundColor(bg());
        int flags = dark ? 0 : (View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
        if (getWindow().getInsetsController() != null) {
            int mask = android.view.WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS | android.view.WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
            getWindow().getInsetsController().setSystemBarsAppearance(flags == 0 ? 0 : mask, mask);
        }
        styleText(panel);
        for (int i = 0; i < widgetList.getChildCount(); i++) {
            View card = widgetList.getChildAt(i);
            if (card instanceof FrameLayout) card.setBackground(cardBg());
        }
    }

    private void styleText(View v) {
        if (v instanceof TextView) {
            Object tag = v.getTag();
            ((TextView) v).setTextColor("muted".equals(tag) ? muted() : ink());
        } else if (v instanceof ViewGroup && !(v instanceof AppWidgetHostView)) {
            ViewGroup g = (ViewGroup) v;
            for (int i = 0; i < g.getChildCount(); i++) styleText(g.getChildAt(i));
        }
    }

    private GradientDrawable cardBg() {
        GradientDrawable d = new GradientDrawable();
        d.setColor(surface());
        d.setCornerRadius(dp(24));
        return d;
    }

    // ------------------------------------------------------------ widget screen

    private TextView text(String s, float sp, boolean isMuted, Typeface tf) {
        TextView t = new TextView(this);
        t.setText(s);
        t.setTextSize(TypedValue.COMPLEX_UNIT_SP, sp);
        t.setTypeface(tf);
        t.setTag(isMuted ? "muted" : "ink");
        return t;
    }

    private void buildPanel() {
        panel = new ScrollView(this);
        panel.setVerticalScrollBarEnabled(false);
        panel.setOverScrollMode(View.OVER_SCROLL_NEVER);
        panel.setVisibility(View.GONE);
        panel.setClipToPadding(false);

        LinearLayout col = new LinearLayout(this);
        col.setOrientation(LinearLayout.VERTICAL);
        col.setPadding(dp(22), dp(36), dp(22), dp(40));
        panel.addView(col, new ScrollView.LayoutParams(-1, -2));

        Typeface light = Typeface.create("sans-serif-light", Typeface.NORMAL);
        Typeface reg = Typeface.create("sans-serif", Typeface.NORMAL);

        LinearLayout head = new LinearLayout(this);
        head.setOrientation(LinearLayout.HORIZONTAL);
        head.setGravity(Gravity.BOTTOM);
        TextView title = text("Widgets", 34, false, light);
        head.addView(title, new LinearLayout.LayoutParams(0, -2, 1));
        editBtn = text("Edit", 15, true, reg);
        editBtn.setPadding(dp(12), dp(12), dp(4), dp(8));
        editBtn.setOnClickListener(v -> setEdit(!editMode));
        head.addView(editBtn);
        col.addView(head);

        TextView sub = text("Swipe left or press back to return", 13, true, reg);
        sub.setPadding(dp(2), dp(4), 0, dp(18));
        col.addView(sub);

        widgetList = new LinearLayout(this);
        widgetList.setOrientation(LinearLayout.VERTICAL);
        col.addView(widgetList, new LinearLayout.LayoutParams(-1, -2));

        TextView add = text("+  Add widget", 17, false, reg);
        add.setGravity(Gravity.CENTER);
        add.setPadding(0, dp(18), 0, dp(18));
        GradientDrawable outline = new GradientDrawable();
        outline.setCornerRadius(dp(24));
        outline.setStroke(dp(1), 0x33888888);
        add.setBackground(outline);
        add.setOnClickListener(v -> pickWidget());
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-1, -2);
        lp.topMargin = dp(6);
        col.addView(add, lp);
    }

    private void openPanel() {
        if (panelOpen) return;
        panelOpen = true;
        int wdt = root.getWidth();
        panel.setTranslationX(-wdt);
        panel.setAlpha(1f);
        panel.setVisibility(View.VISIBLE);
        panel.animate().translationX(0).setDuration(420).setInterpolator(ease).setListener(null).start();
        web.animate().translationX(wdt * 0.22f).alpha(0.4f).setDuration(420).setInterpolator(ease).start();
    }

    private void closePanel() {
        if (!panelOpen) return;
        panelOpen = false;
        setEdit(false);
        panel.animate().translationX(-root.getWidth()).setDuration(380).setInterpolator(ease)
                .setListener(new AnimatorListenerAdapter() {
                    @Override public void onAnimationEnd(Animator a) { if (!panelOpen) panel.setVisibility(View.GONE); }
                }).start();
        web.animate().translationX(0).alpha(1f).setDuration(380).setInterpolator(ease).start();
    }

    private float downX, downY;
    private boolean swipeHandled;

    @Override
    public boolean dispatchTouchEvent(MotionEvent e) {
        if (panelOpen && !editMode) {
            switch (e.getActionMasked()) {
                case MotionEvent.ACTION_DOWN:
                    downX = e.getRawX(); downY = e.getRawY(); swipeHandled = false; break;
                case MotionEvent.ACTION_MOVE:
                    float dx = e.getRawX() - downX, dy = e.getRawY() - downY;
                    if (!swipeHandled && dx < -dp(70) && Math.abs(dx) > Math.abs(dy) * 1.5f) {
                        swipeHandled = true;
                        MotionEvent cancel = MotionEvent.obtain(e);
                        cancel.setAction(MotionEvent.ACTION_CANCEL);
                        super.dispatchTouchEvent(cancel);
                        cancel.recycle();
                        closePanel();
                        return true;
                    }
                    break;
            }
            if (swipeHandled) return true;
        }
        return super.dispatchTouchEvent(e);
    }

    private void setEdit(boolean on) {
        editMode = on;
        editBtn.setText(on ? "Done" : "Edit");
        for (int i = 0; i < widgetList.getChildCount(); i++) {
            View card = widgetList.getChildAt(i);
            View bar = card.findViewWithTag("bar");
            if (bar != null) bar.setVisibility(on ? View.VISIBLE : View.GONE);
        }
    }

    private List<Integer> savedIds() {
        List<Integer> out = new ArrayList<>();
        for (String s : prefs.getString("widgets", "").split(",")) {
            try { if (!s.isEmpty()) out.add(Integer.parseInt(s)); } catch (NumberFormatException ignored) { }
        }
        return out;
    }

    private void saveIds(List<Integer> ids) {
        StringBuilder b = new StringBuilder();
        for (int id : ids) { if (b.length() > 0) b.append(','); b.append(id); }
        prefs.edit().putString("widgets", b.toString()).apply();
    }

    private void loadWidgets() {
        widgetList.removeAllViews();
        List<Integer> ids = savedIds(), keep = new ArrayList<>();
        for (int id : ids) {
            if (awm.getAppWidgetInfo(id) != null) { keep.add(id); addCard(id); }
            else host.deleteAppWidgetId(id);
        }
        if (keep.size() != ids.size()) saveIds(keep);
    }

    private void pickWidget() {
        final List<AppWidgetProviderInfo> all = new ArrayList<>(awm.getInstalledProviders());
        final PackageManager pm = getPackageManager();
        Collections.sort(all, (a, b) -> label(a, pm).compareToIgnoreCase(label(b, pm)));
        String[] labels = new String[all.size()];
        for (int i = 0; i < all.size(); i++) labels[i] = label(all.get(i), pm);
        new AlertDialog.Builder(this, dark ? android.R.style.Theme_DeviceDefault_Dialog_Alert : android.R.style.Theme_DeviceDefault_Light_Dialog_Alert)
                .setTitle("Add widget")
                .setItems(labels, (d, which) -> bindWidget(all.get(which)))
                .setNegativeButton("Cancel", null)
                .show();
    }

    private String label(AppWidgetProviderInfo info, PackageManager pm) {
        String app;
        try { app = pm.getApplicationLabel(pm.getApplicationInfo(info.provider.getPackageName(), 0)).toString(); }
        catch (Exception e) { app = info.provider.getPackageName(); }
        String w = info.loadLabel(pm);
        return app.equals(w) ? app : app + " — " + w;
    }

    private void bindWidget(AppWidgetProviderInfo info) {
        int id = host.allocateAppWidgetId();
        pendingId = id;
        pendingInfo = info;
        if (awm.bindAppWidgetIdIfAllowed(id, info.provider)) {
            configureOrAdd(id, info);
        } else {
            Intent i = new Intent(AppWidgetManager.ACTION_APPWIDGET_BIND);
            i.putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id);
            i.putExtra(AppWidgetManager.EXTRA_APPWIDGET_PROVIDER, info.provider);
            startActivityForResult(i, REQ_BIND);
        }
    }

    private void configureOrAdd(int id, AppWidgetProviderInfo info) {
        if (info.configure != null) {
            try {
                pendingId = id;
                host.startAppWidgetConfigureActivityForResult(this, id, 0, REQ_CONFIG, null);
                return;
            } catch (Exception ignored) { }
        }
        widgetAdded(id);
    }

    private void widgetAdded(int id) {
        List<Integer> ids = savedIds();
        if (!ids.contains(id)) ids.add(id);
        saveIds(ids);
        addCard(id);
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == REQ_BIND) {
            if (resultCode == RESULT_OK && pendingInfo != null) configureOrAdd(pendingId, pendingInfo);
            else if (pendingId != -1) host.deleteAppWidgetId(pendingId);
        } else if (requestCode == REQ_IMAGE) {
            if (resultCode == RESULT_OK && data != null && data.getData() != null) {
                final Uri uri = data.getData();
                new Thread(() -> saveWallpaper(uri)).start();
            }
        } else if (requestCode == REQ_SAVE) {
            if (resultCode == RESULT_OK && data != null && data.getData() != null && pendingBackup != null) {
                try { writeUri(data.getData(), pendingBackup); Toast.makeText(this, "Backup saved", Toast.LENGTH_SHORT).show(); }
                catch (Exception e) { Toast.makeText(this, "Couldn't save the backup", Toast.LENGTH_SHORT).show(); }
            }
            pendingBackup = null;
        } else if (requestCode == REQ_OPEN) {
            if (resultCode == RESULT_OK && data != null && data.getData() != null) {
                try { js("window.onBackupLoaded && window.onBackupLoaded(" + JSONObject.quote(readUri(data.getData())) + ")"); }
                catch (Exception e) { Toast.makeText(this, "Couldn't read that file", Toast.LENGTH_SHORT).show(); }
            }
        } else if (requestCode == REQ_IMAGES) {
            if (resultCode == RESULT_OK && data != null) {
                final List<Uri> uris = new ArrayList<>();
                if (data.getClipData() != null) {
                    for (int i = 0; i < data.getClipData().getItemCount(); i++) uris.add(data.getClipData().getItemAt(i).getUri());
                } else if (data.getData() != null) uris.add(data.getData());
                if (!uris.isEmpty()) new Thread(() -> saveRotation(uris)).start();
            }
        } else if (requestCode == REQ_CONFIG) {
            if (resultCode == RESULT_OK) widgetAdded(pendingId);
            else if (pendingId != -1) host.deleteAppWidgetId(pendingId);
        }
    }

    private void addCard(int id) {
        AppWidgetProviderInfo info = awm.getAppWidgetInfo(id);
        if (info == null) return;
        int height = prefs.getInt("h_" + id, Math.max(info.minHeight, dp(120)));

        FrameLayout card = new FrameLayout(this);
        card.setBackground(cardBg());
        card.setClipToOutline(true);
        AppWidgetHostView v = host.createView(getApplicationContext(), id, info);
        v.setPadding(dp(4), dp(4), dp(4), dp(4));
        card.addView(v, new FrameLayout.LayoutParams(-1, height));

        // edit bar: smaller · larger · remove
        LinearLayout bar = new LinearLayout(this);
        bar.setTag("bar");
        bar.setGravity(Gravity.CENTER);
        bar.setVisibility(editMode ? View.VISIBLE : View.GONE);
        bar.setBackgroundColor((cBg & 0x00FFFFFF) | 0xE6000000);
        Typeface reg = Typeface.create("sans-serif", Typeface.NORMAL);
        String[] acts = {"Smaller", "Larger", "Remove"};
        for (String a : acts) {
            TextView t = text(a, 15, false, reg);
            t.setPadding(dp(18), dp(14), dp(18), dp(14));
            if (a.equals("Remove")) t.setTextColor(0xFFB4655A);
            t.setOnClickListener(x -> {
                if (a.equals("Remove")) {
                    List<Integer> ids = savedIds();
                    ids.remove(Integer.valueOf(id));
                    saveIds(ids);
                    host.deleteAppWidgetId(id);
                    widgetList.removeView(card);
                } else {
                    int h = v.getLayoutParams().height + (a.equals("Larger") ? dp(40) : -dp(40));
                    h = Math.max(dp(60), Math.min(dp(640), h));
                    v.getLayoutParams().height = h;
                    v.requestLayout();
                    prefs.edit().putInt("h_" + id, h).apply();
                    sizeOptions(id, h);
                }
            });
            bar.addView(t);
        }
        card.addView(bar, new FrameLayout.LayoutParams(-1, -1));

        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-1, -2);
        lp.bottomMargin = dp(14);
        widgetList.addView(card, lp);
        card.setAlpha(0f);
        card.animate().alpha(1f).setDuration(300).start();
        root.post(() -> sizeOptions(id, height));
    }

    private void sizeOptions(int id, int heightPx) {
        float d = getResources().getDisplayMetrics().density;
        int wDp = Math.round((root.getWidth() - dp(44)) / d);
        int hDp = Math.round(heightPx / d);
        Bundle b = new Bundle();
        b.putInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, wDp);
        b.putInt(AppWidgetManager.OPTION_APPWIDGET_MAX_WIDTH, wDp);
        b.putInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, hDp);
        b.putInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, hDp);
        try { awm.updateAppWidgetOptions(id, b); } catch (Exception ignored) { }
    }

    static String drawableToBase64(Drawable d, int size) {
        Bitmap bmp = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888);
        Canvas c = new Canvas(bmp);
        d.setBounds(0, 0, size, size);
        d.draw(c);
        ByteArrayOutputStream bos = new ByteArrayOutputStream();
        bmp.compress(Bitmap.CompressFormat.PNG, 100, bos);
        bmp.recycle();
        return Base64.encodeToString(bos.toByteArray(), Base64.NO_WRAP);
    }

    // ------------------------------------------------------------ backups (a file you keep)

    private String pendingBackup;

    private void writeUri(Uri uri, String text) throws Exception {
        try (java.io.OutputStream out = getContentResolver().openOutputStream(uri, "wt")) {
            out.write(text.getBytes(java.nio.charset.StandardCharsets.UTF_8));
        }
    }

    private String readUri(Uri uri) throws Exception {
        try (java.io.InputStream in = getContentResolver().openInputStream(uri)) {
            ByteArrayOutputStream bos = new ByteArrayOutputStream();
            byte[] buf = new byte[16384]; int n;
            while ((n = in.read(buf)) > 0) bos.write(buf, 0, n);
            return bos.toString("UTF-8");
        }
    }

    /** "Download setup": a dated copy straight into Downloads/Buddha, never pruned. */
    private void downloadSetup(String json) {
        try {
            android.content.ContentResolver cr = getContentResolver();
            String name = "buddha-setup-" + new java.text.SimpleDateFormat("yyyy-MM-dd-HHmm", java.util.Locale.US).format(new java.util.Date()) + ".json";
            android.content.ContentValues v = new android.content.ContentValues();
            v.put(android.provider.MediaStore.MediaColumns.DISPLAY_NAME, name);
            v.put(android.provider.MediaStore.MediaColumns.MIME_TYPE, "application/json");
            v.put(android.provider.MediaStore.MediaColumns.RELATIVE_PATH, "Download/Buddha");
            Uri u = cr.insert(android.provider.MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
            if (u == null) throw new java.io.IOException("no file");
            writeUri(u, json);
            runOnUiThread(() -> Toast.makeText(this, "Saved to Downloads/Buddha/" + name, Toast.LENGTH_LONG).show());
        } catch (Exception e) {
            runOnUiThread(() -> Toast.makeText(this, "Couldn't save to Downloads", Toast.LENGTH_SHORT).show());
        }
    }

    /** Weekly copy into Downloads/Buddha (MediaStore, no permission needed), keeping the newest five. */
    private void autoBackupToDownloads(String json) {
        try {
            android.content.ContentResolver cr = getContentResolver();
            Uri col = android.provider.MediaStore.Downloads.EXTERNAL_CONTENT_URI;
            String name = "buddha-backup-" + new java.text.SimpleDateFormat("yyyy-MM-dd", java.util.Locale.US).format(new java.util.Date()) + ".json";
            android.content.ContentValues v = new android.content.ContentValues();
            v.put(android.provider.MediaStore.MediaColumns.DISPLAY_NAME, name);
            v.put(android.provider.MediaStore.MediaColumns.MIME_TYPE, "application/json");
            v.put(android.provider.MediaStore.MediaColumns.RELATIVE_PATH, "Download/Buddha");
            Uri u = cr.insert(col, v);
            if (u != null) writeUri(u, json);
            // keep the newest five of our own backups
            String[] proj = {android.provider.MediaStore.MediaColumns._ID};
            try (Cursor c = cr.query(col, proj, android.provider.MediaStore.MediaColumns.RELATIVE_PATH + " LIKE ? AND " + android.provider.MediaStore.MediaColumns.DISPLAY_NAME + " LIKE ?",
                    new String[]{"Download/Buddha%", "buddha-backup-%"}, android.provider.MediaStore.MediaColumns.DATE_ADDED + " DESC")) {
                int i = 0;
                while (c != null && c.moveToNext()) {
                    if (++i > 5) cr.delete(android.content.ContentUris.withAppendedId(col, c.getLong(0)), null, null);
                }
            }
        } catch (Exception ignored) { }
    }

    // ------------------------------------------------------------ background photo

    private java.io.File wallFile() { return new java.io.File(getFilesDir(), "wall.jpg"); }

    private void saveWallpaper(Uri uri) {
        try {
            JSONObject o = processImage(uri, wallFile());
            js("window.onImagePicked && window.onImagePicked(" + o + ")");
        } catch (Exception e) {
            runOnUiThread(() -> Toast.makeText(this, "Couldn't use that photo", Toast.LENGTH_SHORT).show());
        }
    }

    /** Several photos for the daily wallpaper: each is copied and measured, then handed to the page as a list. */
    private void saveRotation(List<Uri> uris) {
        JSONArray arr = new JSONArray();
        java.io.File dir = new java.io.File(getFilesDir(), "daily");
        java.io.File[] old = dir.listFiles();
        if (old != null) for (java.io.File f : old) //noinspection ResultOfMethodCallIgnored
            f.delete();
        //noinspection ResultOfMethodCallIgnored
        dir.mkdirs();
        int i = 0;
        for (Uri u : uris) {
            try { arr.put(processImage(u, new java.io.File(dir, "w" + (i++) + ".jpg"))); } catch (Exception ignored) { }
        }
        js("window.onImagesPicked && window.onImagesPicked(" + arr + ")");
    }

    /** Copies a photo (scaled to the screen), then measures the clock area and the app-list area. */
    private JSONObject processImage(Uri uri, java.io.File dest) throws Exception {
        final int maxW = Math.min(1440, getResources().getDisplayMetrics().widthPixels);
        android.graphics.ImageDecoder.Source src = android.graphics.ImageDecoder.createSource(getContentResolver(), uri);
        Bitmap bmp = android.graphics.ImageDecoder.decodeBitmap(src, (decoder, info, s2) -> {
            int w = info.getSize().getWidth(), h = info.getSize().getHeight();
            if (w > maxW) decoder.setTargetSize(maxW, Math.round(h * (maxW / (float) w)));
            decoder.setAllocator(android.graphics.ImageDecoder.ALLOCATOR_SOFTWARE);
        });
        try (java.io.FileOutputStream out = new java.io.FileOutputStream(dest)) {
            bmp.compress(Bitmap.CompressFormat.JPEG, 88, out);
        }
        float screenRatio = root.getHeight() / (float) Math.max(1, root.getWidth());
        int bw = bmp.getWidth(), bh = bmp.getHeight();
        int cw = bw, ch = Math.round(bw * screenRatio);
        if (ch > bh) { ch = bh; cw = Math.round(bh / screenRatio); }
        Bitmap crop = Bitmap.createBitmap(bmp, (bw - cw) / 2, (bh - ch) / 2, cw, ch);
        Bitmap small = Bitmap.createScaledBitmap(crop, 24, 48, true);
        JSONObject o = new JSONObject();
        o.put("url", "file://" + dest.getAbsolutePath() + "?v=" + System.currentTimeMillis());
        o.put("top", avgHex(small, 0, 16));
        o.put("bottom", avgHex(small, 24, 46));
        o.put("all", avgHex(small, 0, 48));
        bmp.recycle();
        return o;
    }

    private String avgHex(Bitmap b, int y0, int y1) {
        long r = 0, g = 0, bl = 0; int n = 0;
        for (int y = y0; y < Math.min(y1, b.getHeight()); y++) {
            for (int x = 0; x < b.getWidth(); x++) {
                int c = b.getPixel(x, y);
                r += Color.red(c); g += Color.green(c); bl += Color.blue(c); n++;
            }
        }
        if (n == 0) return "#808080";
        return String.format(java.util.Locale.US, "#%02X%02X%02X", r / n, g / n, bl / n);
    }

    // ------------------------------------------------------------ permissions

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] results) {
        super.onRequestPermissionsResult(requestCode, permissions, results);
        boolean ok = results.length > 0 && results[0] == PackageManager.PERMISSION_GRANTED;
        if (requestCode == REQ_CONTACTS && ok) js("window.onContactsGranted && window.onContactsGranted()");
        if (requestCode == REQ_LOCATION) js("window.onLocation && window.onLocation(" + ok + ")");
    }

    // ------------------------------------------------------------ bridge

    public class Bridge {

        @JavascriptInterface
        public String version() {
            try { return getPackageManager().getPackageInfo(getPackageName(), 0).versionName; } catch (Exception e) { return ""; }
        }

        @JavascriptInterface
        public String apps() {
            String c = appsCache; if (c != null) return c;   // names only change when apps are installed, removed or updated
            JSONArray out = new JSONArray();
            try {
                PackageManager pm = getPackageManager();
                Intent main = new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER);
                Set<String> seen = new HashSet<>();
                for (ResolveInfo ri : pm.queryIntentActivities(main, 0)) {
                    String pkg = ri.activityInfo.packageName;
                    if (pkg.equals(getPackageName()) || !seen.add(pkg)) continue;
                    JSONObject o = new JSONObject();
                    o.put("label", String.valueOf(ri.loadLabel(pm)));
                    o.put("pkg", pkg);
                    out.put(o);
                }
            } catch (Exception ignored) { }
            appsCache = out.toString();
            return appsCache;
        }

        @JavascriptInterface
        public String icon(String pkg) {
            try {
                Drawable d = getPackageManager().getApplicationIcon(pkg);
                int size = 96;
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
                try { startActivity(send); }
                catch (ActivityNotFoundException e) { openUrl("https://claude.ai/new?q=" + Uri.encode(q)); }
            });
        }

        @JavascriptInterface
        public void webSearch(String q) {
            Intent i = new Intent(Intent.ACTION_WEB_SEARCH);
            i.putExtra(SearchManager.QUERY, q);
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            runOnUiThread(() -> {
                try { startActivity(i); }
                catch (ActivityNotFoundException e) { openUrl("https://www.google.com/search?q=" + Uri.encode(q)); }
            });
        }

        @JavascriptInterface
        public void openUrl(String url) {
            start(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
        }

        @JavascriptInterface
        public void toast(String t) {
            runOnUiThread(() -> Toast.makeText(MainActivity.this, t, Toast.LENGTH_SHORT).show());
        }

        @JavascriptInterface
        public void copy(String t) {
            runOnUiThread(() -> {
                ClipboardManager cm = (ClipboardManager) getSystemService(CLIPBOARD_SERVICE);
                if (cm != null) cm.setPrimaryClip(ClipData.newPlainText("Stilla", t));
            });
        }

        @JavascriptInterface
        public boolean isDark() {
            return isSystemDark();
        }

        @JavascriptInterface
        public void setTheme(String mode) {
            runOnUiThread(() -> {
                boolean d = "dark".equals(mode);
                prefs.edit().putString("theme", mode).apply();
                if (d != dark) { dark = d; applyColors(); }
                else applyColors();
            });
        }

        @JavascriptInterface
        public void tick() {
            // crisp, light tick for each letter while scrubbing
            final int kind = Build.VERSION.SDK_INT >= 34 ? HapticFeedbackConstants.SEGMENT_FREQUENT_TICK : HapticFeedbackConstants.CLOCK_TICK;
            runOnUiThread(() -> web.performHapticFeedback(kind));
        }

        @JavascriptInterface
        public void haptic() {
            runOnUiThread(() -> web.performHapticFeedback(HapticFeedbackConstants.LONG_PRESS));
        }

        @JavascriptInterface
        public void fetchText(String url, String id) {
            new Thread(() -> {
                boolean ok = false; String body = "";
                java.net.HttpURLConnection c = null;
                try {
                    c = (java.net.HttpURLConnection) new java.net.URL(url).openConnection();
                    c.setConnectTimeout(10000);
                    c.setReadTimeout(15000);
                    c.setRequestProperty("User-Agent", "Stilla launcher");
                    if (c.getResponseCode() == 200) {
                        try (java.io.InputStream in = c.getInputStream()) {
                            ByteArrayOutputStream bos = new ByteArrayOutputStream();
                            byte[] buf = new byte[16384]; int n;
                            while ((n = in.read(buf)) > 0 && bos.size() < 3_000_000) bos.write(buf, 0, n);
                            body = bos.toString("UTF-8");
                            ok = true;
                        }
                    }
                } catch (Exception ignored) {
                } finally {
                    if (c != null) c.disconnect();
                }
                js("window.onFetched && window.onFetched(" + JSONObject.quote(id) + "," + ok + "," + JSONObject.quote(body) + ")");
            }).start();
        }

        /** The app's monochrome (Android 13 "themed icon") layer as a white mask; falls back to the adaptive foreground. */
        @JavascriptInterface
        public String themedIcon(String pkg) {
            try {
                Drawable d = getPackageManager().getApplicationIcon(pkg);
                if (!(d instanceof android.graphics.drawable.AdaptiveIconDrawable)) return "";
                android.graphics.drawable.AdaptiveIconDrawable ad = (android.graphics.drawable.AdaptiveIconDrawable) d;
                Drawable layer = Build.VERSION.SDK_INT >= 33 ? ad.getMonochrome() : null;
                if (layer == null) layer = ad.getForeground();
                if (layer == null) return "";
                int size = 96, pad = size / 4;
                Bitmap bmp = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888);
                Canvas c = new Canvas(bmp);
                layer.setBounds(-pad, -pad, size + pad, size + pad);   // adaptive layers are 108dp with a 72dp visible centre
                layer.draw(c);
                // No proper monochrome icon (the app only has a full-colour picture as its layer): if the shape fills
                // most of the square it would show as a solid box, so return nothing and Buddha draws the first letter in a circle.
                int[] px = new int[size * size]; bmp.getPixels(px, 0, size, 0, 0, size, size);
                int solid = 0; for (int p : px) if ((p >>> 24) > 200) solid++;
                if (solid > px.length * 0.55) { bmp.recycle(); return ""; }
                ByteArrayOutputStream bos = new ByteArrayOutputStream();
                bmp.compress(Bitmap.CompressFormat.PNG, 100, bos);
                bmp.recycle();
                return Base64.encodeToString(bos.toByteArray(), Base64.NO_WRAP);
            } catch (Exception e) {
                return "";
            }
        }

        // ---------- notifications & media ----------
        /** Which optional parts this build has (the lite build leaves out notification and usage access). */
        @JavascriptInterface
        public String features() {
            JSONObject o = new JSONObject();
            try {
                boolean notif;
                try { getPackageManager().getServiceInfo(new android.content.ComponentName(MainActivity.this, NotificationWatcher.class), 0); notif = true; }
                catch (Exception e) { notif = false; }
                boolean usage = false;
                String[] req = getPackageManager().getPackageInfo(getPackageName(), PackageManager.GET_PERMISSIONS).requestedPermissions;
                if (req != null) for (String r : req) if ("android.permission.PACKAGE_USAGE_STATS".equals(r)) usage = true;
                boolean contacts = false, location = false;
                if (req != null) for (String r : req) { if ("android.permission.READ_CONTACTS".equals(r)) contacts = true; if ("android.permission.ACCESS_COARSE_LOCATION".equals(r)) location = true; }
                o.put("notif", notif);
                o.put("usage", usage);
                o.put("contacts", contacts);
                o.put("location", location);
            } catch (Exception ignored) { }
            return o.toString();
        }

        @JavascriptInterface
        public boolean notifAccess() {
            android.app.NotificationManager nm = (android.app.NotificationManager) getSystemService(NOTIFICATION_SERVICE);
            return nm != null && nm.isNotificationListenerAccessGranted(new android.content.ComponentName(MainActivity.this, NotificationWatcher.class));
        }

        @JavascriptInterface
        public void requestNotifAccess() {
            Intent i = new Intent(Settings.ACTION_NOTIFICATION_LISTENER_DETAIL_SETTINGS);
            i.putExtra(Settings.EXTRA_NOTIFICATION_LISTENER_COMPONENT_NAME, new android.content.ComponentName(MainActivity.this, NotificationWatcher.class).flattenToString());
            try { i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK); startActivity(i); }
            catch (Exception e) { start(new Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS)); }
        }

        @JavascriptInterface
        public String notifications() { return NotificationWatcher.notificationsJson(); }

        @JavascriptInterface
        public boolean openNotification(String key) { return NotificationWatcher.openNotification(key); }

        @JavascriptInterface
        public String media() { return NotificationWatcher.mediaJson(); }

        @JavascriptInterface
        public void mediaAction(String a) { runOnUiThread(() -> NotificationWatcher.media(a)); }

        // ---------- app shortcuts (WhatsApp chats, Maps "home", etc.) ----------
        @JavascriptInterface
        public String shortcuts(String pkg) {
            JSONArray out = new JSONArray();
            try {
                android.content.pm.LauncherApps la = (android.content.pm.LauncherApps) getSystemService(LAUNCHER_APPS_SERVICE);
                if (la == null || !la.hasShortcutHostPermission()) return out.toString();
                android.content.pm.LauncherApps.ShortcutQuery q = new android.content.pm.LauncherApps.ShortcutQuery();
                q.setPackage(pkg);
                q.setQueryFlags(android.content.pm.LauncherApps.ShortcutQuery.FLAG_MATCH_DYNAMIC
                        | android.content.pm.LauncherApps.ShortcutQuery.FLAG_MATCH_MANIFEST
                        | android.content.pm.LauncherApps.ShortcutQuery.FLAG_MATCH_PINNED);
                List<android.content.pm.ShortcutInfo> list = la.getShortcuts(q, android.os.Process.myUserHandle());
                if (list != null) for (android.content.pm.ShortcutInfo si : list) {
                    if (!si.isEnabled()) continue;
                    JSONObject o = new JSONObject();
                    o.put("id", si.getId());
                    CharSequence l = si.getShortLabel() != null ? si.getShortLabel() : si.getLongLabel();
                    o.put("label", l == null ? si.getId() : l.toString());
                    try {
                        Drawable d = la.getShortcutIconDrawable(si, getResources().getDisplayMetrics().densityDpi);
                        if (d != null) o.put("icon", drawableToBase64(d, 72));
                    } catch (Exception ignored) { }
                    out.put(o);
                }
            } catch (Exception ignored) { }
            return out.toString();
        }

        @JavascriptInterface
        public void startShortcut(String pkg, String id) {
            runOnUiThread(() -> {
                try {
                    android.content.pm.LauncherApps la = (android.content.pm.LauncherApps) getSystemService(LAUNCHER_APPS_SERVICE);
                    la.startShortcut(pkg, id, null, null, android.os.Process.myUserHandle());
                } catch (Exception e) {
                    Toast.makeText(MainActivity.this, "That shortcut isn't available now", Toast.LENGTH_SHORT).show();
                }
            });
        }

        // ---------- quick settings from search ----------
        private boolean torchOn = false;

        @JavascriptInterface
        public boolean torch() {
            try {
                android.hardware.camera2.CameraManager cm = (android.hardware.camera2.CameraManager) getSystemService(CAMERA_SERVICE);
                for (String id : cm.getCameraIdList()) {
                    Boolean f = cm.getCameraCharacteristics(id).get(android.hardware.camera2.CameraCharacteristics.FLASH_INFO_AVAILABLE);
                    if (Boolean.TRUE.equals(f)) { torchOn = !torchOn; cm.setTorchMode(id, torchOn); return torchOn; }
                }
            } catch (Exception ignored) { }
            return false;
        }

        @JavascriptInterface
        public void setAlarm(int h, int m, String label) {
            Intent i = new Intent(android.provider.AlarmClock.ACTION_SET_ALARM);
            i.putExtra(android.provider.AlarmClock.EXTRA_HOUR, h);
            i.putExtra(android.provider.AlarmClock.EXTRA_MINUTES, m);
            if (label != null && !label.isEmpty()) i.putExtra(android.provider.AlarmClock.EXTRA_MESSAGE, label);
            i.putExtra(android.provider.AlarmClock.EXTRA_SKIP_UI, true);
            start(i);
        }

        @JavascriptInterface
        public void setTimer(int seconds, String label) {
            Intent i = new Intent(android.provider.AlarmClock.ACTION_SET_TIMER);
            i.putExtra(android.provider.AlarmClock.EXTRA_LENGTH, seconds);
            if (label != null && !label.isEmpty()) i.putExtra(android.provider.AlarmClock.EXTRA_MESSAGE, label);
            i.putExtra(android.provider.AlarmClock.EXTRA_SKIP_UI, true);
            start(i);
        }

        @JavascriptInterface
        public void settingsPanel(String what) {
            String a;
            switch (what) {
                case "wifi": a = Settings.Panel.ACTION_WIFI; break;
                case "internet": a = Settings.Panel.ACTION_INTERNET_CONNECTIVITY; break;
                case "volume": a = Settings.Panel.ACTION_VOLUME; break;
                case "nfc": a = Settings.Panel.ACTION_NFC; break;
                case "bluetooth": a = Settings.ACTION_BLUETOOTH_SETTINGS; break;
                case "dnd": a = "android.settings.ZEN_MODE_SETTINGS"; break;
                case "battery": a = Settings.ACTION_BATTERY_SAVER_SETTINGS; break;
                case "location": a = Settings.ACTION_LOCATION_SOURCE_SETTINGS; break;
                case "airplane": a = Settings.ACTION_AIRPLANE_MODE_SETTINGS; break;
                case "display": a = Settings.ACTION_DISPLAY_SETTINGS; break;
                case "hotspot": a = Settings.ACTION_WIRELESS_SETTINGS; break;
                case "data": a = Settings.ACTION_DATA_USAGE_SETTINGS; break;
                default: a = Settings.ACTION_SETTINGS;
            }
            start(new Intent(a));
        }

        @JavascriptInterface
        public String phones(String q) {
            JSONArray out = new JSONArray();
            if (!hasContacts() || q == null || q.trim().isEmpty()) return out.toString();
            Uri uri = Uri.withAppendedPath(ContactsContract.CommonDataKinds.Phone.CONTENT_FILTER_URI, Uri.encode(q.trim()));
            String[] proj = {ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME_PRIMARY, ContactsContract.CommonDataKinds.Phone.NORMALIZED_NUMBER, ContactsContract.CommonDataKinds.Phone.NUMBER};
            Set<String> seen = new HashSet<>();
            try (Cursor c = getContentResolver().query(uri, proj, null, null, null)) {
                while (c != null && c.moveToNext() && out.length() < 5) {
                    String num = c.getString(1) != null ? c.getString(1) : c.getString(2);
                    if (num == null) continue;
                    num = num.replaceAll("[^0-9+]", "");
                    if (!seen.add(num)) continue;
                    JSONObject o = new JSONObject();
                    o.put("name", c.getString(0));
                    o.put("number", num);
                    out.put(o);
                }
            } catch (Exception ignored) { }
            return out.toString();
        }

        // ---------- screen time ----------
        @JavascriptInterface
        public boolean usageAccess() {
            try {
                android.app.AppOpsManager ops = (android.app.AppOpsManager) getSystemService(APP_OPS_SERVICE);
                return ops.unsafeCheckOpNoThrow(android.app.AppOpsManager.OPSTR_GET_USAGE_STATS, android.os.Process.myUid(), getPackageName()) == android.app.AppOpsManager.MODE_ALLOWED;
            } catch (Exception e) { return false; }
        }

        @JavascriptInterface
        public void requestUsageAccess() { start(new Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS)); }

        /** Today's screen time from app foreground events since midnight: { total, apps:[{pkg,label,ms}] }. */
        @JavascriptInterface
        public String usageToday() {
            JSONObject o = new JSONObject();
            try {
                if (!usageAccess()) return o.toString();
                android.app.usage.UsageStatsManager usm = (android.app.usage.UsageStatsManager) getSystemService(USAGE_STATS_SERVICE);
                java.util.Calendar cal = java.util.Calendar.getInstance();
                cal.set(java.util.Calendar.HOUR_OF_DAY, 0); cal.set(java.util.Calendar.MINUTE, 0); cal.set(java.util.Calendar.SECOND, 0); cal.set(java.util.Calendar.MILLISECOND, 0);
                long start = cal.getTimeInMillis(), now = System.currentTimeMillis();
                android.app.usage.UsageEvents ev = usm.queryEvents(start, now);
                java.util.Map<String, Long> open = new java.util.HashMap<>(), total = new java.util.HashMap<>();
                android.app.usage.UsageEvents.Event e = new android.app.usage.UsageEvents.Event();
                while (ev.hasNextEvent()) {
                    ev.getNextEvent(e);
                    String pkg = e.getPackageName();
                    int t = e.getEventType();
                    if (t == android.app.usage.UsageEvents.Event.ACTIVITY_RESUMED) {
                        open.put(pkg, e.getTimeStamp());
                    } else if (t == android.app.usage.UsageEvents.Event.ACTIVITY_PAUSED || t == android.app.usage.UsageEvents.Event.ACTIVITY_STOPPED) {
                        Long s0 = open.remove(pkg);
                        if (s0 != null) total.merge(pkg, e.getTimeStamp() - s0, Long::sum);
                    }
                }
                for (java.util.Map.Entry<String, Long> en : open.entrySet()) total.merge(en.getKey(), now - en.getValue(), Long::sum);
                total.remove(getPackageName());
                List<java.util.Map.Entry<String, Long>> list = new ArrayList<>(total.entrySet());
                Collections.sort(list, (a, b) -> Long.compare(b.getValue(), a.getValue()));
                long sum = 0;
                JSONArray apps = new JSONArray();
                PackageManager pm = getPackageManager();
                for (java.util.Map.Entry<String, Long> en : list) {
                    if (pm.getLaunchIntentForPackage(en.getKey()) == null) continue;   // skip system UI, keyboards
                    sum += en.getValue();
                    if (apps.length() < 10) {
                        JSONObject a = new JSONObject();
                        a.put("pkg", en.getKey());
                        a.put("ms", en.getValue());
                        apps.put(a);
                    }
                }
                o.put("total", sum);
                o.put("apps", apps);
            } catch (Exception ignored) { }
            return o.toString();
        }

        @JavascriptInterface
        public void pickImages() {
            runOnUiThread(() -> {
                Intent i = new Intent(android.provider.MediaStore.ACTION_PICK_IMAGES);
                i.putExtra(android.provider.MediaStore.EXTRA_PICK_IMAGES_MAX, 30);
                try { startActivityForResult(i, REQ_IMAGES); }
                catch (Exception e) {
                    Intent g = new Intent(Intent.ACTION_GET_CONTENT);
                    g.setType("image/*");
                    g.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
                    startActivityForResult(g, REQ_IMAGES);
                }
            });
        }

        // ---------- backups ----------
        @JavascriptInterface
        public void saveBackup(String json, String filename) {
            runOnUiThread(() -> {
                pendingBackup = json;
                Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType("application/json");
                i.putExtra(Intent.EXTRA_TITLE, filename);
                startActivityForResult(i, REQ_SAVE);
            });
        }

        @JavascriptInterface
        public void openBackup() {
            runOnUiThread(() -> {
                Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType("*/*");
                startActivityForResult(i, REQ_OPEN);
            });
        }

        @JavascriptInterface
        public void autoBackup(String json) { new Thread(() -> autoBackupToDownloads(json)).start(); }

        @JavascriptInterface
        public void downloadSetup(String json) { new Thread(() -> MainActivity.this.downloadSetup(json)).start(); }

        // ---------- Google Keep: open straight on a new text note ----------
        @JavascriptInterface
        public void keepNewNote() {
            runOnUiThread(() -> {
                Intent[] tries = {
                    new Intent("com.google.android.gms.actions.CREATE_NOTE").setPackage("com.google.android.keep"),
                    new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, "").setPackage("com.google.android.keep"),
                    getPackageManager().getLaunchIntentForPackage("com.google.android.keep"),
                    new Intent(Intent.ACTION_VIEW, Uri.parse("https://keep.new"))
                };
                for (Intent i : tries) {
                    if (i == null) continue;
                    try { i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK); startActivity(i); return; } catch (Exception ignored) { }
                }
            });
        }

        @JavascriptInterface
        public void setColors(String json) {
            runOnUiThread(() -> {
                prefs.edit().putString("colors", json).apply();
                loadColors(json);
                prefs.edit().putString("theme", dark ? "dark" : "light").apply();
                applyColors();
            });
        }

        @JavascriptInterface
        public void pickImage() {
            runOnUiThread(() -> {
                Intent i = new Intent(android.provider.MediaStore.ACTION_PICK_IMAGES);
                i.setType("image/*");
                try {
                    startActivityForResult(i, REQ_IMAGE);
                } catch (ActivityNotFoundException e) {
                    Intent g = new Intent(Intent.ACTION_GET_CONTENT);
                    g.setType("image/*");
                    startActivityForResult(g, REQ_IMAGE);
                }
            });
        }

        @JavascriptInterface
        public void removeImage() {
            //noinspection ResultOfMethodCallIgnored
            wallFile().delete();
        }

        @JavascriptInterface
        public void openWidgets() {
            runOnUiThread(MainActivity.this::openPanel);
        }

        @JavascriptInterface
        public void expandNotifications() {
            runOnUiThread(() -> {
                try {
                    Object sbm = getSystemService("statusbar");
                    Method m = Class.forName("android.app.StatusBarManager").getMethod("expandNotificationsPanel");
                    m.invoke(sbm);
                } catch (Exception ignored) { }
            });
        }

        @JavascriptInterface
        public String location() {
            if (checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) != PackageManager.PERMISSION_GRANTED) return "";
            try {
                LocationManager lm = (LocationManager) getSystemService(LOCATION_SERVICE);
                Location best = null;
                for (String p : lm.getProviders(true)) {
                    Location l = lm.getLastKnownLocation(p);
                    if (l != null && (best == null || l.getTime() > best.getTime())) best = l;
                }
                // No recent fix on the phone yet: ask for one (approximate, once) and refresh the weather when it arrives.
                if (best == null || System.currentTimeMillis() - best.getTime() > 3 * 3600_000L) freshFix(lm);
                if (best == null) return "";
                JSONObject o = new JSONObject();
                o.put("lat", best.getLatitude());
                o.put("lon", best.getLongitude());
                return o.toString();
            } catch (Exception e) {
                return "";
            }
        }

        private long lastFixAsk = 0;
        private void freshFix(LocationManager lm) {
            long now = System.currentTimeMillis();
            if (now - lastFixAsk < 10 * 60_000L) return;
            lastFixAsk = now;
            runOnUiThread(() -> {
                try {
                    String prov = lm.isProviderEnabled(LocationManager.NETWORK_PROVIDER) ? LocationManager.NETWORK_PROVIDER
                            : lm.isProviderEnabled(LocationManager.FUSED_PROVIDER) ? LocationManager.FUSED_PROVIDER : null;
                    if (prov == null) return;
                    lm.getCurrentLocation(prov, null, getMainExecutor(), l -> { if (l != null) js("window.onLocation && window.onLocation()"); });
                } catch (Exception ignored) { }
            });
        }

        @JavascriptInterface
        public boolean hasLocation() {
            return checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED;
        }

        @JavascriptInterface
        public void requestLocation() {
            runOnUiThread(() -> { if (!hasLocation()) requestPermissions(new String[]{Manifest.permission.ACCESS_COARSE_LOCATION}, REQ_LOCATION); });
        }

        @JavascriptInterface
        public boolean hasContacts() {
            return checkSelfPermission(Manifest.permission.READ_CONTACTS) == PackageManager.PERMISSION_GRANTED;
        }

        @JavascriptInterface
        public void requestContacts() {
            runOnUiThread(() -> {
                if (hasContacts()) toast("Contacts already appear in search");
                else requestPermissions(new String[]{Manifest.permission.READ_CONTACTS}, REQ_CONTACTS);
            });
        }

        @JavascriptInterface
        public String contacts(String q) {
            JSONArray out = new JSONArray();
            if (!hasContacts() || q == null || q.trim().isEmpty()) return out.toString();
            Uri uri = Uri.withAppendedPath(ContactsContract.Contacts.CONTENT_FILTER_URI, Uri.encode(q.trim()));
            String[] proj = {ContactsContract.Contacts._ID, ContactsContract.Contacts.LOOKUP_KEY, ContactsContract.Contacts.DISPLAY_NAME_PRIMARY};
            try (Cursor c = getContentResolver().query(uri, proj, null, null, null)) {
                while (c != null && c.moveToNext() && out.length() < 5) {
                    JSONObject o = new JSONObject();
                    o.put("name", c.getString(2));
                    o.put("uri", ContactsContract.Contacts.getLookupUri(c.getLong(0), c.getString(1)).toString());
                    out.put(o);
                }
            } catch (Exception ignored) { }
            return out.toString();
        }

        @JavascriptInterface
        public void openContact(String uri) {
            start(new Intent(Intent.ACTION_VIEW, Uri.parse(uri)));
        }
    }
}
