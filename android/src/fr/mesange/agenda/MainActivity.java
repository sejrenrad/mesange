package fr.mesange.agenda;

import android.app.Activity;
import android.content.Intent;
import android.content.res.Configuration;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.ValueCallback;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

/** Coquille WebView : affiche l'agenda embarqué dans assets/index.html. */
public class MainActivity extends Activity {
    static final int REQ_SAVE = 51, REQ_OPEN = 52;
    private WebView web;
    private String pendingSave;

    /** Sauvegarde : le téléphone demande où enregistrer le fichier, puis on l'écrit (réponse dans window.__fileSaved). */
    void saveFile(final String name, final String text) {
        runOnUiThread(new Runnable() {
            @Override public void run() {
                pendingSave = text;
                Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType("application/json");
                i.putExtra(Intent.EXTRA_TITLE, name);
                try { startActivityForResult(i, REQ_SAVE); } catch (Exception e) { pendingSave = null; web.evaluateJavascript("window.__fileSaved && window.__fileSaved(false)", null); }
            }
        });
    }

    /** Import : le téléphone propose de choisir un fichier, son texte est passé à window.__fileOpened. */
    void openFile() {
        runOnUiThread(new Runnable() {
            @Override public void run() {
                Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType("*/*");
                i.putExtra(Intent.EXTRA_MIME_TYPES, new String[]{"application/json", "text/plain", "application/octet-stream"});
                try { startActivityForResult(i, REQ_OPEN); } catch (Exception ignored) { }
            }
        });
    }

    @Override
    protected void onActivityResult(int code, int result, Intent data) {
        super.onActivityResult(code, result, data);
        Uri uri = data != null ? data.getData() : null;
        if (code == REQ_SAVE) {
            String text = pendingSave; pendingSave = null;
            if (result != RESULT_OK || uri == null || text == null) return; // annulé : rien à dire
            boolean ok = false;
            try (OutputStream o = getContentResolver().openOutputStream(uri, "wt")) {
                o.write(text.getBytes(StandardCharsets.UTF_8)); ok = true;
            } catch (Exception ignored) { }
            web.evaluateJavascript("window.__fileSaved && window.__fileSaved(" + ok + ")", null);
        } else if (code == REQ_OPEN && result == RESULT_OK && uri != null) {
            try (InputStream in = getContentResolver().openInputStream(uri)) {
                ByteArrayOutputStream buf = new ByteArrayOutputStream();
                byte[] b = new byte[8192]; int n;
                while ((n = in.read(b)) > 0) { buf.write(b, 0, n); if (buf.size() > 20 * 1024 * 1024) break; }
                String txt = new String(buf.toByteArray(), StandardCharsets.UTF_8);
                web.evaluateJavascript("window.__fileOpened && window.__fileOpened(" + JSONObject.quote(txt) + ")", null);
            } catch (Exception e) {
                web.evaluateJavascript("window.__fileOpened && window.__fileOpened('')", null);
            }
        }
    }

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        boolean night = (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK)
                == Configuration.UI_MODE_NIGHT_YES;

        web = new WebView(this);
        web.setBackgroundColor(night ? 0xFF111813 : 0xFFECF0E6);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setUserAgentString(s.getUserAgentString() + " MesangeApp/1.0");

        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
                Uri u = req.getUrl();
                if ("file".equals(u.getScheme())) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception ignored) { }
                return true;
            }
        });

        web.addJavascriptInterface(new CalendarBridge(this), "MesangeCal");
        setContentView(web);
        String page = getIntent() != null ? getIntent().getStringExtra("page") : null;
        if (page != null || state == null || web.restoreState(state) == null) {
            web.loadUrl(urlFor(page));
        }
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] perms, int[] results) {
        boolean ok = results.length > 0 && results[0] == android.content.pm.PackageManager.PERMISSION_GRANTED;
        if (code == CalendarBridge.REQ) web.evaluateJavascript("window.__calPerm && window.__calPerm(" + ok + ")", null);
        else if (code == CalendarBridge.REQ_NOTIF) web.evaluateJavascript("window.__notifPerm && window.__notifPerm(" + ok + ")", null);
    }

    private static String urlFor(String page) { return "file:///android_asset/index.html"; }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        String page = intent.getStringExtra("page");
        if (page != null && web != null) web.loadUrl(urlFor(page));
    }

    @Override
    protected void onResume() {
        super.onResume();
        // l'utilisateur a pu modifier ses agendas dans une autre appli
        if (web != null) web.evaluateJavascript("window.__resume && window.__resume()", null);
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        // La page ferme d'abord une fenêtre ouverte ou revient à la vue Mois ; sinon on quitte.
        web.evaluateJavascript("(window.__back && window.__back()) ? '1' : '0'", new ValueCallback<String>() {
            @Override
            public void onReceiveValue(String v) {
                if (!"\"1\"".equals(v)) quit();
            }
        });
    }

    @SuppressWarnings("deprecation")
    private void quit() {
        super.onBackPressed();
    }
}
