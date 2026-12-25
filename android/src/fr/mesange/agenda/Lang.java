package fr.mesange.agenda;

import android.content.Context;
import android.text.format.DateFormat;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

/** Langue du téléphone : français, ou anglais pour toutes les autres (même règle que EN et LOC dans agenda.html). Les textes sont dans res/values et res/values-fr. */
final class Lang {
    private Lang() { }

    static boolean fr() { return "fr".equals(Locale.getDefault().getLanguage()); }

    private static Locale locale() {
        Locale l = Locale.getDefault();
        return fr() ? Locale.FRENCH : "en".equals(l.getLanguage()) ? l : Locale.UK;
    }

    /** Date : motif fixe en français ; ailleurs, les mêmes éléments dans l'ordre du pays (« Tue, May 20 » ou « Tue 20 May »). */
    static String date(String pattern, long ms) {
        Locale l = locale();
        return MesangeWidget.cap(new SimpleDateFormat(fr() ? pattern : DateFormat.getBestDateTimePattern(l, pattern.replace(" ", "")), l).format(new Date(ms)));
    }

    /** Heure sur 24 h en français ; ailleurs, selon le réglage du téléphone. */
    static boolean hour24(Context c) { return fr() || DateFormat.is24HourFormat(c); }

    static String time(Context c, long ms) { return new SimpleDateFormat(hour24(c) ? "HH:mm" : "h:mm a", locale()).format(new Date(ms)); }
}
