package com.ranjith.stilla;

import android.app.Notification;
import android.content.ComponentName;
import android.media.MediaMetadata;
import android.media.session.MediaController;
import android.media.session.MediaSessionManager;
import android.media.session.PlaybackState;
import android.os.Bundle;
import android.service.notification.NotificationListenerService;
import android.service.notification.StatusBarNotification;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.List;

/**
 * Reads notifications (for the dots and previews on home) and the active media session
 * (for the "now playing" line). Only runs once the user turns on notification access for Stilla.
 */
public class NotificationWatcher extends NotificationListenerService {

    static NotificationWatcher instance;
    static Runnable onChange;   // set by MainActivity

    private MediaSessionManager msm;
    private MediaController current;
    private final MediaController.Callback mediaCallback = new MediaController.Callback() {
        @Override public void onPlaybackStateChanged(PlaybackState state) { changed(); }
        @Override public void onMetadataChanged(MediaMetadata metadata) { changed(); }
        @Override public void onSessionDestroyed() { pickSession(); changed(); }
    };
    private final MediaSessionManager.OnActiveSessionsChangedListener sessionsListener = controllers -> { pickSession(); changed(); };

    @Override
    public void onListenerConnected() {
        instance = this;
        try {
            msm = (MediaSessionManager) getSystemService(MEDIA_SESSION_SERVICE);
            msm.addOnActiveSessionsChangedListener(sessionsListener, new ComponentName(this, NotificationWatcher.class));
            pickSession();
        } catch (Exception ignored) { }
        changed();
    }

    @Override
    public void onListenerDisconnected() {
        try { if (msm != null) msm.removeOnActiveSessionsChangedListener(sessionsListener); } catch (Exception ignored) { }
        if (current != null) current.unregisterCallback(mediaCallback);
        current = null;
        instance = null;
        changed();
    }

    @Override public void onNotificationPosted(StatusBarNotification sbn) { changed(); }
    @Override public void onNotificationRemoved(StatusBarNotification sbn) { changed(); }

    private static void changed() {
        Runnable r = onChange;
        if (r != null) r.run();
    }

    private void pickSession() {
        try {
            List<MediaController> list = msm.getActiveSessions(new ComponentName(this, NotificationWatcher.class));
            MediaController best = null;
            for (MediaController c : list) {
                PlaybackState st = c.getPlaybackState();
                if (st != null && st.getState() == PlaybackState.STATE_PLAYING) { best = c; break; }
                if (best == null) best = c;
            }
            if (current != null && (best == null || !best.getSessionToken().equals(current.getSessionToken()))) current.unregisterCallback(mediaCallback);
            if (best != null && (current == null || !best.getSessionToken().equals(current.getSessionToken()))) best.registerCallback(mediaCallback);
            current = best;
        } catch (Exception e) {
            current = null;
        }
    }

    /** { pkg: { count, items: [ {title, text, when, key} ] } } — newest first, a few per app. */
    static String notificationsJson() {
        JSONObject out = new JSONObject();
        NotificationWatcher w = instance;
        if (w == null) return out.toString();
        try {
            for (StatusBarNotification sbn : w.getActiveNotifications()) {
                Notification n = sbn.getNotification();
                if ((n.flags & Notification.FLAG_GROUP_SUMMARY) != 0) continue;
                if (!sbn.isClearable() && (n.flags & Notification.FLAG_ONGOING_EVENT) != 0) continue;   // skip "music playing", "charging", etc.
                Bundle ex = n.extras;
                CharSequence title = ex.getCharSequence(Notification.EXTRA_TITLE);
                CharSequence text = ex.getCharSequence(Notification.EXTRA_TEXT);
                if (title == null && text == null) continue;
                String pkg = sbn.getPackageName();
                JSONObject app = out.optJSONObject(pkg);
                if (app == null) { app = new JSONObject(); app.put("count", 0); app.put("items", new JSONArray()); out.put(pkg, app); }
                app.put("count", app.getInt("count") + 1);
                JSONArray items = app.getJSONArray("items");
                if (items.length() < 4) {
                    JSONObject it = new JSONObject();
                    it.put("title", title == null ? "" : title.toString());
                    it.put("text", text == null ? "" : text.toString());
                    it.put("when", sbn.getPostTime());
                    it.put("key", sbn.getKey());
                    items.put(it);
                }
            }
        } catch (Exception ignored) { }
        return out.toString();
    }

    /** Opens the app the way tapping the notification would. */
    static boolean openNotification(String key) {
        NotificationWatcher w = instance;
        if (w == null) return false;
        try {
            for (StatusBarNotification sbn : w.getActiveNotifications()) {
                if (sbn.getKey().equals(key) && sbn.getNotification().contentIntent != null) {
                    sbn.getNotification().contentIntent.send();
                    return true;
                }
            }
        } catch (Exception ignored) { }
        return false;
    }

    static String mediaJson() {
        JSONObject o = new JSONObject();
        NotificationWatcher w = instance;
        try {
            if (w == null || w.current == null) return o.toString();
            MediaController c = w.current;
            MediaMetadata md = c.getMetadata();
            PlaybackState st = c.getPlaybackState();
            if (md == null) return o.toString();
            String title = md.getString(MediaMetadata.METADATA_KEY_TITLE);
            String artist = md.getString(MediaMetadata.METADATA_KEY_ARTIST);
            if (artist == null) artist = md.getString(MediaMetadata.METADATA_KEY_ALBUM_ARTIST);
            if (title == null) return o.toString();
            o.put("title", title);
            o.put("artist", artist == null ? "" : artist);
            o.put("pkg", c.getPackageName());
            o.put("playing", st != null && st.getState() == PlaybackState.STATE_PLAYING);
        } catch (Exception ignored) { }
        return o.toString();
    }

    static void media(String action) {
        NotificationWatcher w = instance;
        if (w == null || w.current == null) return;
        MediaController.TransportControls t = w.current.getTransportControls();
        PlaybackState st = w.current.getPlaybackState();
        switch (action) {
            case "toggle":
                if (st != null && st.getState() == PlaybackState.STATE_PLAYING) t.pause(); else t.play();
                break;
            case "next": t.skipToNext(); break;
            case "prev": t.skipToPrevious(); break;
        }
    }
}
