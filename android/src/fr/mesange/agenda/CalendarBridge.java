package fr.mesange.agenda;

import android.Manifest;
import android.app.Activity;
import android.content.ContentResolver;
import android.content.ContentUris;
import android.content.ContentValues;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.provider.CalendarContract;
import android.view.View;
import android.view.Window;
import android.webkit.JavascriptInterface;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.TimeZone;

/** Pont JavaScript "MesangeCal" : agendas du téléphone (CalendarContract) et couleurs des barres système. */
public class CalendarBridge {
    static final int REQ = 42;
    private final Activity act;

    CalendarBridge(Activity act) { this.act = act; }

    private boolean granted(String p) {
        return act.checkSelfPermission(p) == PackageManager.PERMISSION_GRANTED;
    }

    private static String hex(int c) { return String.format("#%06X", c & 0xFFFFFF); }

    /** Sauvegarde : enregistre un fichier choisi par l'utilisateur (voir MainActivity). */
    @JavascriptInterface
    public void saveFile(String name, String text) { if (act instanceof MainActivity) ((MainActivity) act).saveFile(name, text); }

    /** Import : ouvre le sélecteur de fichiers ; le texte revient dans window.__fileOpened. */
    @JavascriptInterface
    public void openFile() { if (act instanceof MainActivity) ((MainActivity) act).openFile(); }

    @JavascriptInterface
    public boolean has() { return granted(Manifest.permission.READ_CALENDAR); }

    @JavascriptInterface
    public void request() {
        act.runOnUiThread(new Runnable() {
            @Override public void run() {
                act.requestPermissions(new String[]{Manifest.permission.READ_CALENDAR, Manifest.permission.WRITE_CALENDAR}, REQ);
            }
        });
    }

    @JavascriptInterface
    public String calendars() {
        JSONArray out = new JSONArray();
        if (!has()) return out.toString();
        String[] proj = {
                CalendarContract.Calendars._ID,
                CalendarContract.Calendars.CALENDAR_DISPLAY_NAME,
                CalendarContract.Calendars.ACCOUNT_NAME,
                CalendarContract.Calendars.CALENDAR_COLOR,
                CalendarContract.Calendars.CALENDAR_ACCESS_LEVEL,
                CalendarContract.Calendars.VISIBLE,
        };
        try (Cursor c = act.getContentResolver().query(CalendarContract.Calendars.CONTENT_URI, proj, null, null,
                CalendarContract.Calendars.ACCOUNT_NAME + "," + CalendarContract.Calendars.CALENDAR_DISPLAY_NAME)) {
            while (c != null && c.moveToNext()) {
                JSONObject o = new JSONObject();
                o.put("id", String.valueOf(c.getLong(0)));
                o.put("name", c.getString(1) == null ? act.getString(R.string.calendar) : c.getString(1));
                o.put("account", c.getString(2) == null ? "" : c.getString(2));
                o.put("color", hex(c.getInt(3)));
                o.put("writable", granted(Manifest.permission.WRITE_CALENDAR)
                        && c.getInt(4) >= CalendarContract.Calendars.CAL_ACCESS_CONTRIBUTOR);
                o.put("visible", c.getInt(5) == 1);
                out.put(o);
            }
        } catch (Exception e) { /* renvoie ce qu'on a */ }
        return out.toString();
    }

    @JavascriptInterface
    public String instances(String from, String to, String ids) {
        JSONArray out = new JSONArray();
        if (!has() || ids == null || ids.isEmpty()) return out.toString();
        Uri.Builder b = CalendarContract.Instances.CONTENT_URI.buildUpon();
        ContentUris.appendId(b, Long.parseLong(from));
        ContentUris.appendId(b, Long.parseLong(to));
        String[] proj = {
                CalendarContract.Instances.EVENT_ID,
                CalendarContract.Instances.BEGIN,
                CalendarContract.Instances.END,
                CalendarContract.Instances.TITLE,
                CalendarContract.Instances.ALL_DAY,
                CalendarContract.Instances.CALENDAR_ID,
                CalendarContract.Instances.DISPLAY_COLOR,
                CalendarContract.Instances.DESCRIPTION,
                CalendarContract.Instances.RRULE,
                CalendarContract.Instances.STATUS,
        };
        StringBuilder sel = new StringBuilder(CalendarContract.Instances.CALENDAR_ID + " IN (");
        String[] parts = ids.split(",");
        String[] args = new String[parts.length];
        for (int i = 0; i < parts.length; i++) { sel.append(i == 0 ? "?" : ",?"); args[i] = parts[i].trim(); }
        sel.append(")");
        try (Cursor c = act.getContentResolver().query(b.build(), proj, sel.toString(), args, CalendarContract.Instances.BEGIN)) {
            while (c != null && c.moveToNext()) {
                if (!c.isNull(9) && c.getInt(9) == CalendarContract.Events.STATUS_CANCELED) continue;
                JSONObject o = new JSONObject();
                o.put("eid", String.valueOf(c.getLong(0)));
                o.put("begin", c.getLong(1));
                o.put("end", c.getLong(2));
                o.put("title", c.getString(3) == null ? "" : c.getString(3));
                o.put("allDay", c.getInt(4) == 1);
                o.put("cal", String.valueOf(c.getLong(5)));
                o.put("color", hex(c.getInt(6)));
                o.put("desc", c.getString(7) == null ? "" : c.getString(7));
                o.put("rrule", c.getString(8) == null ? "" : c.getString(8));
                out.put(o);
            }
        } catch (Exception e) { /* renvoie ce qu'on a */ }
        return out.toString();
    }

    /** Crée ou met à jour un événement. Renvoie son id, ou "err:..." */
    @JavascriptInterface
    public String save(String json) {
        if (!granted(Manifest.permission.WRITE_CALENDAR)) return "err:permission";
        try {
            JSONObject j = new JSONObject(json);
            boolean allDay = j.optBoolean("allDay");
            long begin = j.getLong("begin"), end = j.getLong("end");
            String rrule = j.optString("rrule", "");
            ContentValues v = new ContentValues();
            v.put(CalendarContract.Events.CALENDAR_ID, Long.parseLong(j.getString("cal")));
            v.put(CalendarContract.Events.TITLE, j.optString("title"));
            v.put(CalendarContract.Events.DESCRIPTION, j.optString("desc"));
            v.put(CalendarContract.Events.ALL_DAY, allDay ? 1 : 0);
            v.put(CalendarContract.Events.EVENT_TIMEZONE, allDay ? "UTC" : j.optString("tz", TimeZone.getDefault().getID()));
            v.put(CalendarContract.Events.DTSTART, begin);
            if (rrule.isEmpty()) {
                v.put(CalendarContract.Events.DTEND, end);
                v.putNull(CalendarContract.Events.DURATION);
                v.putNull(CalendarContract.Events.RRULE);
            } else {
                long secs = Math.max(60, (end - begin) / 1000);
                v.put(CalendarContract.Events.DURATION, allDay ? "P" + Math.max(1, secs / 86400) + "D" : "P" + secs + "S");
                v.putNull(CalendarContract.Events.DTEND);
                v.put(CalendarContract.Events.RRULE, rrule);
            }
            ContentResolver cr = act.getContentResolver();
            String eid = j.optString("eid", "");
            if (eid.isEmpty()) {
                Uri u = cr.insert(CalendarContract.Events.CONTENT_URI, v);
                return u == null ? "err:insert" : u.getLastPathSegment();
            }
            int n = cr.update(ContentUris.withAppendedId(CalendarContract.Events.CONTENT_URI, Long.parseLong(eid)), v, null, null);
            return n > 0 ? eid : "err:update";
        } catch (Exception e) {
            return "err:" + e.getClass().getSimpleName();
        }
    }

    @JavascriptInterface
    public boolean remove(String eid) {
        if (!granted(Manifest.permission.WRITE_CALENDAR)) return false;
        try {
            return act.getContentResolver().delete(
                    ContentUris.withAppendedId(CalendarContract.Events.CONTENT_URI, Long.parseLong(eid)), null, null) > 0;
        } catch (Exception e) { return false; }
    }

    @JavascriptInterface
    public void open(final String eid) {
        act.runOnUiThread(new Runnable() { @Override public void run() {
            try {
                Intent i = new Intent(Intent.ACTION_VIEW,
                        ContentUris.withAppendedId(CalendarContract.Events.CONTENT_URI, Long.parseLong(eid)));
                act.startActivity(i);
            } catch (Exception ignored) { }
        } });
    }

    // ---------- rappels et widget
    static final int REQ_NOTIF = 43;

    /** Langue et format d'heure du téléphone, pour que la page et les widgets fassent le même choix. */
    @JavascriptInterface
    public String lang() { return java.util.Locale.getDefault().toLanguageTag(); }

    @JavascriptInterface
    public boolean hour24() { return Lang.hour24(act); }

    @JavascriptInterface
    public void setReminders(String json) { Reminders.save(act, json); }

    @JavascriptInterface
    public void setWidget(String json) {
        act.getSharedPreferences(Reminders.PREFS, 0).edit().putString("widget", json).apply();
        MesangeWidget.refresh(act);
        GardenWidget.refresh(act);
    }

    @JavascriptInterface
    public boolean notifAllowed() {
        return Build.VERSION.SDK_INT < 33 || granted("android.permission.POST_NOTIFICATIONS");
    }

    @JavascriptInterface
    public void requestNotif() {
        if (Build.VERSION.SDK_INT < 33) return;
        act.runOnUiThread(new Runnable() {
            @Override public void run() { act.requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, REQ_NOTIF); }
        });
    }

    /** Barres système aux couleurs du thème choisi dans l'appli. */
    @JavascriptInterface
    @SuppressWarnings("deprecation")
    public void setBars(final String top, final String bottom, final boolean dark) {
        act.runOnUiThread(new Runnable() { @Override public void run() {
            try {
                Window w = act.getWindow();
                w.setStatusBarColor(Color.parseColor(top));
                w.setNavigationBarColor(Color.parseColor(bottom));
                View d = w.getDecorView();
                int f = d.getSystemUiVisibility();
                int light = View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR
                        | (Build.VERSION.SDK_INT >= 26 ? View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR : 0);
                d.setSystemUiVisibility(dark ? (f & ~light) : (f | light));
                w.getDecorView().setBackgroundColor(Color.parseColor(top));
            } catch (Exception ignored) { }
        } });
    }
}
