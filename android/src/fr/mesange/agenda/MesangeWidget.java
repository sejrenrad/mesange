package fr.mesange.agenda;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.view.View;
import android.widget.RemoteViews;

import org.json.JSONArray;
import org.json.JSONObject;

import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.Locale;

/** Widget : la date, la branche du jour avec l'oiseau du moment (mêmes tirages que dans l'appli) et les prochains événements. */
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
    static String[] visitor(JSONObject w, Context c) {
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

    static String cap(String s) { return s.isEmpty() ? s : Character.toUpperCase(s.charAt(0)) + s.substring(1); }

    private static String dayLabel(long ms) {
        Calendar a = Calendar.getInstance(), b = Calendar.getInstance();
        b.setTimeInMillis(ms);
        int diff = (int) Math.round((startOfDay(b) - startOfDay(a)) / 86400000.0);
        if (diff == 0) return "Aujourd'hui";
        if (diff == 1) return "Demain";
        return cap(new SimpleDateFormat("EEEE d MMM", Locale.FRENCH).format(new Date(ms)));
    }

    private static long startOfDay(Calendar c) {
        Calendar x = (Calendar) c.clone();
        x.set(Calendar.HOUR_OF_DAY, 0); x.set(Calendar.MINUTE, 0); x.set(Calendar.SECOND, 0); x.set(Calendar.MILLISECOND, 0);
        return x.getTimeInMillis();
    }

    private static String hm(long ms) { return new SimpleDateFormat("HH:mm", Locale.FRENCH).format(new Date(ms)); }

    /** Quand, en peu de mots : « 15:00 », « Demain 09:30 », « Mar. 20 09:30 », « jusqu'à 16:00 » (même texte que l'aperçu de l'artefact). */
    private static String whenShort(JSONObject o, long now) {
        long s = o.optLong("s"), e = o.optLong("e");
        if (o.optBoolean("allDay")) return s <= now ? "Aujourd'hui" : dayLabel(s);
        if (s <= now) return "jusqu'à " + hm(e);
        String d = dayLabel(s);
        if (d.equals("Aujourd'hui")) return hm(s);
        if (d.equals("Demain")) return "Demain " + hm(s);
        return cap(new SimpleDateFormat("EEE d", Locale.FRENCH).format(new Date(s))) + " " + hm(s);
    }

    /** Saison du jour, mêmes bornes que seasonOf() dans la page. */
    static String season(Calendar c) {
        int md = (c.get(Calendar.MONTH) + 1) * 100 + c.get(Calendar.DAY_OF_MONTH);
        return md >= 320 && md < 621 ? "spring" : md >= 621 && md < 922 ? "summer" : md >= 922 && md < 1221 ? "autumn" : "winter";
    }

    /** Arbre du jour, même tirage que treeAt() : [id, poids] dans l'ordre de TREES. */
    private static String tree(JSONObject w, Calendar c) {
        JSONArray t = w.optJSONArray("trees");
        if (t == null || t.length() == 0) return null;
        long tot = 0;
        for (int i = 0; i < t.length(); i++) tot += t.optJSONArray(i).optLong(1);
        if (tot <= 0) return null;
        long x = fnv("arbre:" + dayKey(c)) % tot;
        for (int i = 0; i < t.length(); i++) { x -= t.optJSONArray(i).optLong(1); if (x < 0) return t.optJSONArray(i).optString(0); }
        return t.optJSONArray(0).optString(0);
    }

    private static int color(String hex, int fallback) { try { return Color.parseColor(hex); } catch (Exception e) { return fallback; } }

    private static final int[] EV = {R.id.w_ev1, R.id.w_ev2, R.id.w_ev3}, BAR = {R.id.w_bar1, R.id.w_bar2, R.id.w_bar3},
        WHEN = {R.id.w_when1, R.id.w_when2, R.id.w_when3}, TITLE = {R.id.w_title1, R.id.w_title2, R.id.w_title3};

    static RemoteViews views(Context c) {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget);
        JSONObject w;
        try { w = new JSONObject(c.getSharedPreferences(Reminders.PREFS, 0).getString("widget", "{}")); } catch (Exception e) { w = new JSONObject(); }
        Calendar now = Calendar.getInstance();
        long t = now.getTimeInMillis();
        String pkg = c.getPackageName();

        String[] bird = visitor(w, c);
        int h = now.get(Calendar.HOUR_OF_DAY);
        boolean night = bird != null ? "nuit".equals(bird[2]) : (h >= 21 || h < 6);
        String se = season(now);

        // fond : teinte de la saison le jour, ciel étoilé la nuit
        v.setInt(R.id.w_root, "setBackgroundResource", night ? R.drawable.wb_night
            : se.equals("spring") ? R.drawable.wb_spring : se.equals("autumn") ? R.drawable.wb_autumn : se.equals("winter") ? R.drawable.wb_winter : R.drawable.wb_summer);
        v.setViewVisibility(R.id.w_sky, night ? View.VISIBLE : View.GONE);
        int ink = night ? 0xFFE8EEF8 : 0xFF1C2A21, sub = night ? 0xFFB9C6DC : 0xFF55665A, accent = night ? 0xFFA9C6EA : 0xFF2C6787;

        v.setTextViewText(R.id.w_day, cap(new SimpleDateFormat("EEEE d", Locale.FRENCH).format(now.getTime())));
        v.setTextColor(R.id.w_day, ink);
        v.setTextViewText(R.id.w_month, new SimpleDateFormat("MMM", Locale.FRENCH).format(now.getTime()));
        v.setTextColor(R.id.w_month, accent);

        // la branche du jour (arbre et saison), et l'oiseau posé dessus
        String tr = tree(w, now);
        int br = tr == null ? 0 : c.getResources().getIdentifier("branch_" + tr.replace('-', '_') + "_" + se, "drawable", pkg);
        if (br == 0) br = c.getResources().getIdentifier("branch_chene_" + se, "drawable", pkg);
        if (br != 0) v.setImageViewResource(R.id.w_branch, br);
        if (bird != null) {
            int img = c.getResources().getIdentifier("bird_" + bird[0].replace('-', '_'), "drawable", pkg);
            if (img != 0) v.setImageViewResource(R.id.w_bird, img);
            v.setTextViewText(R.id.w_bird_name, bird[1] + (night ? " · visiteur de la nuit" : " · visiteur du jour"));
        } else {
            v.setTextViewText(R.id.w_bird_name, "Ouvre l'appli pour voir ton visiteur");
        }
        v.setTextColor(R.id.w_bird_name, sub);

        // jusqu'à trois prochains événements, avec la couleur de leur catégorie
        JSONArray up = w.optJSONArray("up");
        int n = 0;
        if (up != null) for (int i = 0; i < up.length() && n < 3; i++) {
            JSONObject o = up.optJSONObject(i);
            if (o == null || o.optLong("e") <= t) continue;
            v.setViewVisibility(EV[n], View.VISIBLE);
            v.setInt(BAR[n], "setColorFilter", color(o.optString("c"), accent));
            v.setTextViewText(WHEN[n], whenShort(o, t));
            v.setTextColor(WHEN[n], sub);
            v.setTextViewText(TITLE[n], o.optString("t"));
            v.setTextColor(TITLE[n], ink);
            n++;
        }
        for (int i = n; i < 3; i++) v.setViewVisibility(EV[i], View.GONE);
        v.setViewVisibility(R.id.w_empty, n == 0 ? View.VISIBLE : View.GONE);
        v.setTextColor(R.id.w_empty, sub);

        PendingIntent pi = PendingIntent.getActivity(c, 1, new Intent(c, MainActivity.class), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        v.setOnClickPendingIntent(R.id.w_root, pi);
        return v;
    }
}
