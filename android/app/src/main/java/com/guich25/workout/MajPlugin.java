package com.guich25.workout;

import android.content.Intent;
import android.net.Uri;
import android.provider.Settings;
import androidx.activity.result.ActivityResult;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.function.BooleanSupplier;
import java.util.function.LongConsumer;

/** Télécharge une version publiée sur GitHub, la vérifie, puis ouvre l'installation d'Android, qui demande toujours confirmation. */
@CapacitorPlugin(name = "Maj")
public class MajPlugin extends Plugin {

    /** Change à chaque départ et à chaque annulation : un téléchargement dépassé s'arrête. */
    private volatile int tour;

    private File fichier() {
        return new File(getContext().getCacheDir(), "workout.apk");
    }

    /** À l'ouverture, le fichier d'une mise à jour installée ou abandonnée ne sert plus. */
    @Override
    public void load() {
        File[] l = getContext().getCacheDir().listFiles((d, n) -> n.startsWith("workout.apk"));
        if (l != null) for (File f : l) f.delete();
    }

    @PluginMethod
    public void autorise(PluginCall call) {
        call.resolve(new JSObject().put("ok", getContext().getPackageManager().canRequestPackageInstalls()));
    }

    /** Ouvre le réglage « Installer des applis inconnues » de cette application. */
    @PluginMethod
    public void autoriser(PluginCall call) {
        startActivityForResult(call, new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + getContext().getPackageName())), "retour");
    }

    @ActivityCallback
    private void retour(PluginCall call, ActivityResult r) {
        if (call != null) call.resolve();
    }

    @PluginMethod
    public void annuler(PluginCall call) {
        tour++;
        ecran(false);
        call.resolve();
    }

    // shortcut: un échec recommence du début, reprendre au même octet (en-tête Range) si les échecs deviennent fréquents.
    @PluginMethod
    public void telecharger(PluginCall call) {
        String version = call.getString("version", ""), attendue = call.getString("empreinte", "");
        if (!version.matches("\\d+\\.\\d+\\.\\d+")) {
            call.reject("Version illisible", "ECHEC");
            return;
        }
        int moi = ++tour;
        fichier().delete();
        ecran(true);
        new Thread(() -> {
            File f = new File(getContext().getCacheDir(), "workout.apk." + moi);
            HttpURLConnection h = null;
            try {
                h = (HttpURLConnection) new URL("https://github.com/guich25/workout/releases/download/v" + version + "/workout.apk").openConnection();
                h.setRequestProperty("Accept-Encoding", "identity");
                h.setConnectTimeout(20000);
                h.setReadTimeout(20000);
                if (h.getResponseCode() != 200) throw new IOException("Réponse " + h.getResponseCode());
                long total = h.getContentLengthLong();
                long[] dit = { 0 };
                String recue;
                try (InputStream in = h.getInputStream()) {
                    recue = copier(in, f, () -> moi != tour, fait -> {
                        if (fait < total && System.currentTimeMillis() - dit[0] < 200) return;
                        dit[0] = System.currentTimeMillis();
                        notifyListeners("avance", new JSObject().put("fait", fait).put("total", total));
                    });
                }
                if (!recue.equals(attendue)) call.reject("Empreinte reçue " + recue + ", attendue " + attendue, "VERIF");
                else if (!f.renameTo(fichier())) call.reject("Fichier non gardé", "ECHEC");
                else call.resolve();
            } catch (IOException | NoSuchAlgorithmException e) {
                if (moi != tour) call.reject("Annulé", "ANNULE");
                else call.reject("Téléchargement interrompu : " + e, "RESEAU", e);
            } finally {
                if (h != null) h.disconnect();
                f.delete();
                if (moi == tour) ecran(false);
            }
        }).start();
    }

    /** Écrit le fichier et rend son empreinte, sous la forme donnée par GitHub. */
    static String copier(InputStream in, File f, BooleanSupplier annule, LongConsumer avance) throws IOException, NoSuchAlgorithmException {
        MessageDigest m = MessageDigest.getInstance("SHA-256");
        long fait = 0;
        try (OutputStream o = new FileOutputStream(f)) {
            byte[] t = new byte[65536];
            for (int k; (k = in.read(t)) > 0;) {
                if (annule.getAsBoolean()) throw new IOException("Annulé");
                o.write(t, 0, k);
                m.update(t, 0, k);
                avance.accept(fait += k);
            }
        }
        StringBuilder s = new StringBuilder("sha256:");
        for (byte b : m.digest()) s.append(String.format("%02x", b));
        return s.toString();
    }

    @PluginMethod
    public void installer(PluginCall call) {
        if (!fichier().exists()) {
            call.reject("Fichier absent", "ABSENT");
            return;
        }
        Uri u = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", fichier());
        getActivity().startActivity(new Intent(Intent.ACTION_VIEW).setDataAndType(u, "application/vnd.android.package-archive").addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION));
        call.resolve();
    }

    /** L'écran éteint, Android peut geler le téléchargement. Séparé de ScreenPlugin, pour ne pas éteindre l'écran d'une séance. */
    private void ecran(boolean allume) {
        getActivity().runOnUiThread(() -> getBridge().getWebView().setKeepScreenOn(allume));
    }
}
