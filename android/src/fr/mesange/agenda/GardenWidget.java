package fr.mesange.agenda;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.Rect;
import android.view.View;
import android.widget.RemoteViews;

import org.json.JSONObject;

import java.util.Calendar;

/** Second widget, « jardin d'observation » : le visiteur du moment posé sur la mangeoire, dans le jardin de la saison. */
public class GardenWidget extends AppWidgetProvider {

    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        for (int id : ids) m.updateAppWidget(id, views(c));
    }

    static void refresh(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        int[] ids = m.getAppWidgetIds(new ComponentName(c, GardenWidget.class));
        for (int id : ids) m.updateAppWidget(id, views(c));
    }

    /** Le jardin (garden_<saison>_<jour|nuit>, 640×480) avec l'oiseau collé sur le plateau de la mangeoire : une seule image, qui garde ses proportions. */
    private static Bitmap scene(Context c, String season, boolean night, String bird) {
        String pkg = c.getPackageName();
        int bg = c.getResources().getIdentifier("garden_" + season + (night ? "_night" : "_day"), "drawable", pkg);
        BitmapFactory.Options o = new BitmapFactory.Options();
        o.inScaled = false; o.inMutable = true;
        Bitmap out = bg != 0 ? BitmapFactory.decodeResource(c.getResources(), bg, o) : null;
        if (out == null) return null;
        int bi = bird == null ? 0 : c.getResources().getIdentifier("bird_" + bird.replace('-', '_'), "drawable", pkg);
        if (bi != 0) {
            Bitmap b = BitmapFactory.decodeResource(c.getResources(), bi, o);
            // gros plan, mêmes coordonnées que l'aperçu de l'artefact : x 85, y 62, 190×144 dans la scène de 320×240 (le bas du dessin de l'oiseau se pose sur la planche, y 196)
            float k = out.getWidth() / 320f;
            if (b != null) new Canvas(out).drawBitmap(b, null, new Rect(Math.round(85 * k), Math.round(62 * k), Math.round(275 * k), Math.round(206 * k)), null);
        }
        return out;
    }

    static RemoteViews views(Context c) {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_garden);
        JSONObject w;
        try { w = new JSONObject(c.getSharedPreferences(Reminders.PREFS, 0).getString("widget", "{}")); } catch (Exception e) { w = new JSONObject(); }
        Calendar now = Calendar.getInstance();
        int h = now.get(Calendar.HOUR_OF_DAY);
        String[] bird = MesangeWidget.visitor(w, c);
        boolean night = bird != null ? "nuit".equals(bird[2]) : (h >= 21 || h < 6);

        Bitmap s = scene(c, MesangeWidget.season(now), night, bird == null ? null : bird[0]);
        if (s != null) v.setImageViewBitmap(R.id.g_scene, s);

        // le nom de l'oiseau, et « Nouveau ! » seulement s'il n'est pas encore dans le carnet
        JSONObject carnet = w.optJSONObject("carnet");
        boolean isNew = bird != null && (carnet == null || carnet.optString(bird[0], "").isEmpty());
        v.setTextViewText(R.id.g_name, bird != null ? bird[1] : c.getString(R.string.garden_title));
        v.setTextColor(R.id.g_name, night ? 0xFFF2F5FA : 0xFF1C2A21);
        v.setViewVisibility(R.id.g_new, isNew ? View.VISIBLE : View.GONE);

        PendingIntent pi = PendingIntent.getActivity(c, 2, new Intent(c, MainActivity.class), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        v.setOnClickPendingIntent(R.id.g_root, pi);
        return v;
    }
}
