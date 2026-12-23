package fr.mesange.agenda;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.widget.RemoteViews;

import org.json.JSONArray;
import org.json.JSONObject;

import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.Locale;

/** Widget : l'oiseau du moment (même tirage que dans l'appli) et le prochain événement. */
public class MesangeWidget extends AppWidgetProvider {

    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        for (int id : ids) m.updateAppWidget(id, views(c));
    }

    static void refresh(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        int[] ids = m.getAppWidgetIds(new ComponentName(c, MesangeWidget.class));
        for (int id : ids) m.updateAppWidget(id, views(c));
    }

    /** FNV-1a 32 bits, identique à hash() de la page. */
    private static long fnv(String s) {
        int h = 0x811c9dc5;
        for (int i = 0; i < s.length(); i++) { h ^= s.charAt(i); h *= 16777619; }
        return h & 0xFFFFFFFFL;
    }

    private static String dayKey(Calendar cal) {
        return String.format(Locale.ROOT, "%04d-%02d-%02d", cal.get(Calendar.YEAR), cal.get(Calendar.MONTH) + 1, cal.get(Calendar.DAY_OF_MONTH));
    }

    /** Renvoie {id, nom, "jour"|"nuit"} ou null. */
    private static String[] visitor(JSONObject w) { return visitor(w, null); }

    /** Renvoie {id, nom, "jour"|"nuit"} ou null ; avec un contexte, ignore les espèces qui n'ont plus d'image (retirées de l'appli). */
    private static String[] visitor(JSONObject w, Context c) {
        Calendar now = Calendar.getInstance();
        int h = now.get(Calendar.HOUR_OF_DAY);
        boolean night = h >= 21 || h < 6;
        Calendar day = (Calendar) now.clone();
        if (night && h < 6) day.add(Calendar.DAY_OF_MONTH, -1);
        JSONArray raw = w.optJSONArray(night ? "night" : "day");
        if (raw == null || raw.length() == 0) return null;
        JSONArray pool = new JSONArray();
        for (int i = 0; i < raw.length(); i++) {
            JSONArray b = raw.optJSONArray(i);
            if (b == null) continue;
            if (c != null && c.getResources().getIdentifier("bird_" + b.optString(0).replace('-', '_'), "drawable", c.getPackageName()) == 0) continue;
            // migrateur : [id, nom, poids, premier mois, dernier mois] ; absent hors de ces mois (même tri que visitorAt)
            if (b.length() >= 5) {
                int m = day.get(Calendar.MONTH) + 1, a = b.optInt(3), z = b.optInt(4);
                // visiteur d'hiver : la période passe par le Nouvel An (a > z)
                boolean in = a <= z ? (m >= a && m <= z) : (m >= a || m <= z);
                if (!in) continue;
            }
            pool.put(b);
        }
        if (pool.length() == 0) return null;
        long total = 0;
        for (int i = 0; i < pool.length(); i++) total += pool.optJSONArray(i).optLong(2);
        if (total <= 0) return null;
        long x = fnv((night ? "nuit:" : "visiteur:") + dayKey(day)) % total;
        for (int i = 0; i < pool.length(); i++) {
            JSONArray b = pool.optJSONArray(i);
            x -= b.optLong(2);
            if (x < 0) return new String[]{b.optString(0), b.optString(1), night ? "nuit" : "jour"};
        }
        JSONArray b = pool.optJSONArray(0);
        return new String[]{b.optString(0), b.optString(1), night ? "nuit" : "jour"};
    }

    private static String dayLabel(long ms) {
        Calendar a = Calendar.getInstance(), b = Calendar.getInstance();
        b.setTimeInMillis(ms);
        int diff = (int) Math.round((startOfDay(b) - startOfDay(a)) / 86400000.0);
        if (diff == 0) return "Aujourd'hui";
        if (diff == 1) return "Demain";
        String s = new SimpleDateFormat("EEEE d MMM", Locale.FRENCH).format(new Date(ms));
        return Character.toUpperCase(s.charAt(0)) + s.substring(1);
    }

    private static long startOfDay(Calendar c) {
        Calendar x = (Calendar) c.clone();
        x.set(Calendar.HOUR_OF_DAY, 0); x.set(Calendar.MINUTE, 0); x.set(Calendar.SECOND, 0); x.set(Calendar.MILLISECOND, 0);
        return x.getTimeInMillis();
    }

    private static String hm(long ms) { return new SimpleDateFormat("HH:mm", Locale.FRENCH).format(new Date(ms)); }

    static RemoteViews views(Context c) {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget);
        JSONObject w;
        try { w = new JSONObject(c.getSharedPreferences(Reminders.PREFS, 0).getString("widget", "{}")); } catch (Exception e) { w = new JSONObject(); }

        String[] bird = visitor(w, c);
        if (bird != null) {
            int img = c.getResources().getIdentifier("bird_" + bird[0].replace('-', '_'), "drawable", c.getPackageName());
            if (img != 0) v.setImageViewResource(R.id.w_bird, img);
            v.setTextViewText(R.id.w_bird_name, bird[1] + ("nuit".equals(bird[2]) ? " · visiteur de la nuit" : " · visiteur du jour"));
        } else {
            v.setTextViewText(R.id.w_bird_name, "Ouvre l'appli pour voir ton visiteur");
        }

        long now = System.currentTimeMillis();
        JSONObject next = null;
        JSONArray up = w.optJSONArray("up");
        if (up != null) for (int i = 0; i < up.length(); i++) {
            JSONObject o = up.optJSONObject(i);
            if (o != null && o.optLong("e") > now) { next = o; break; }
        }
        if (next == null) {
            v.setTextViewText(R.id.w_when, "Rien de prévu");
            v.setTextViewText(R.id.w_title, "Profite de ta journée");
        } else {
            long s = next.optLong("s"), e = next.optLong("e");
            String when;
            if (next.optBoolean("allDay")) when = dayLabel(Math.max(s, now)) + " · toute la journée";
            else if (s <= now) when = "En cours · jusqu'à " + hm(e);
            else when = dayLabel(s) + " · " + hm(s) + "–" + hm(e);
            v.setTextViewText(R.id.w_when, when);
            v.setTextViewText(R.id.w_title, next.optString("t"));
        }
        PendingIntent pi = PendingIntent.getActivity(c, 1, new Intent(c, MainActivity.class), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        v.setOnClickPendingIntent(R.id.w_root, pi);
        return v;
    }
}
