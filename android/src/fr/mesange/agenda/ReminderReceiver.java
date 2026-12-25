package fr.mesange.agenda;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.res.AssetFileDescriptor;
import android.graphics.BitmapFactory;
import android.media.AudioAttributes;
import android.media.AudioManager;
import android.media.MediaPlayer;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;

/** Affiche un rappel et joue le chant de l'oiseau ; reprogramme tout après un redémarrage. */
public class ReminderReceiver extends BroadcastReceiver {
    static final String CHANNEL = "rappels";

    @Override
    public void onReceive(Context c, Intent it) {
        String action = it.getAction();
        if (Intent.ACTION_BOOT_COMPLETED.equals(action) || Intent.ACTION_MY_PACKAGE_REPLACED.equals(action)) {
            Reminders.apply(c);
            MesangeWidget.refresh(c);
            GardenWidget.refresh(c);
            return;
        }
        // le téléphone change de langue : les widgets suivent (les noms des oiseaux, eux, à la prochaine ouverture de l'appli)
        if (Intent.ACTION_LOCALE_CHANGED.equals(action)) { MesangeWidget.refresh(c); GardenWidget.refresh(c); return; }
        if (!Reminders.ACTION.equals(action)) return;
        String bird = it.getStringExtra("bird") == null ? "" : it.getStringExtra("bird");

        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel ch = new NotificationChannel(CHANNEL, c.getString(R.string.reminders), NotificationManager.IMPORTANCE_HIGH);
            ch.setDescription(c.getString(R.string.reminders_desc));
            ch.setSound(null, null);           // le chant est joué à part
            ch.enableVibration(true);
            nm.createNotificationChannel(ch);
        }
        Intent open = new Intent(c, MainActivity.class).setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent pi = PendingIntent.getActivity(c, 0, open, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(c, CHANNEL) : new Notification.Builder(c);
        String text = it.getStringExtra("text");
        b.setSmallIcon(R.drawable.ic_notif)
                .setContentTitle(it.getStringExtra("title"))
                .setContentText(text)
                .setStyle(new Notification.BigTextStyle().bigText(text))
                .setColor(0xFF2C6787)
                .setCategory(Notification.CATEGORY_REMINDER)
                .setAutoCancel(true)
                .setContentIntent(pi);
        int img = c.getResources().getIdentifier("bird_" + bird.replace('-', '_'), "drawable", c.getPackageName());
        if (img != 0) b.setLargeIcon(BitmapFactory.decodeResource(c.getResources(), img));
        try { nm.notify(it.getIntExtra("nid", 1), b.build()); } catch (SecurityException ignored) { return; }

        AudioManager am = (AudioManager) c.getSystemService(Context.AUDIO_SERVICE);
        if (am == null || am.getRingerMode() != AudioManager.RINGER_MODE_NORMAL || bird.isEmpty()) return;
        final PendingResult done = goAsync();
        final MediaPlayer mp = new MediaPlayer();
        final boolean[] finished = {false};
        final Runnable stop = new Runnable() {
            @Override public void run() {
                if (finished[0]) return;
                finished[0] = true;
                try { mp.release(); } catch (Exception ignored) { }
                done.finish();
            }
        };
        try {
            AssetFileDescriptor fd = c.getAssets().openFd("sounds/" + bird + ".mp3");
            mp.setAudioAttributes(new AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_NOTIFICATION_EVENT)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build());
            mp.setDataSource(fd.getFileDescriptor(), fd.getStartOffset(), fd.getLength());
            fd.close();
            mp.setOnCompletionListener(new MediaPlayer.OnCompletionListener() {
                @Override public void onCompletion(MediaPlayer m) { stop.run(); }
            });
            mp.prepare();
            mp.start();
            new Handler(Looper.getMainLooper()).postDelayed(stop, 9000);
        } catch (Exception e) {
            stop.run();
        }
    }
}
