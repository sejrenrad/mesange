package fr.mesange.agenda;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;

import org.json.JSONArray;
import org.json.JSONObject;

/** Programme les rappels envoyés par la page (liste JSON), et les reprogramme au redémarrage. */
final class Reminders {
    static final String PREFS = "mesange";
    static final String ACTION = "fr.mesange.agenda.REMIND";
    private Reminders() { }

    static void save(Context c, String json) {
        c.getSharedPreferences(PREFS, 0).edit().putString("reminders", json).apply();
        apply(c);
    }

    private static PendingIntent intent(Context c, int slot, Intent extras) {
        Intent it = extras != null ? extras : new Intent(c, ReminderReceiver.class).setAction(ACTION);
        return PendingIntent.getBroadcast(c, slot, it, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    static void apply(Context c) {
        SharedPreferences sp = c.getSharedPreferences(PREFS, 0);
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        int previous = sp.getInt("slots", 0);
        for (int i = 0; i < previous; i++) am.cancel(intent(c, i, null));
        JSONArray list;
        try { list = new JSONArray(sp.getString("reminders", "[]")); } catch (Exception e) { list = new JSONArray(); }
        long now = System.currentTimeMillis();
        boolean exact = Build.VERSION.SDK_INT < 31 || am.canScheduleExactAlarms();
        int slot = 0;
        for (int i = 0; i < list.length() && slot < 60; i++) {
            JSONObject o = list.optJSONObject(i);
            if (o == null || o.optLong("at") <= now) continue;
            Intent it = new Intent(c, ReminderReceiver.class).setAction(ACTION)
                    .putExtra("title", o.optString("title"))
                    .putExtra("text", o.optString("text"))
                    .putExtra("bird", o.optString("bird"))
                    .putExtra("nid", o.optString("id").hashCode());
            PendingIntent pi = intent(c, slot, it);
            if (exact) am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, o.optLong("at"), pi);
            else am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, o.optLong("at"), pi);
            slot++;
        }
        sp.edit().putInt("slots", slot).apply();
    }
}
