package com.guich25.workout;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.database.Cursor;
import android.net.Uri;
import android.provider.OpenableColumns;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/** Sauvegarde dans un fichier choisi une fois (téléphone ou espace en ligne), puis tenu à jour sans rien demander. */
@CapacitorPlugin(name = "Fichier")
public class FichierPlugin extends Plugin {

    // Une écriture à la fois, hors du fil principal : un espace en ligne peut être lent.
    // Commun à tous les écrans et jamais arrêté : une écriture en attente survit à la fermeture, et un écran rouvert passe après elle.
    private static final ExecutorService FILE = Executors.newSingleThreadExecutor();

    private SharedPreferences prefs() {
        return getContext().getSharedPreferences("sauvegarde", Context.MODE_PRIVATE);
    }

    @PluginMethod
    public void choisir(PluginCall call) {
        Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT)
            .addCategory(Intent.CATEGORY_OPENABLE)
            .setType("application/json")
            .putExtra(Intent.EXTRA_TITLE, call.getString("nom", "workout.json"));
        startActivityForResult(call, i, "choisi");
    }

    @ActivityCallback
    private void choisi(PluginCall call, ActivityResult r) {
        if (call == null) return;
        Uri u = r.getResultCode() == Activity.RESULT_OK && r.getData() != null ? r.getData().getData() : null;
        if (u == null) {
            call.reject("Annulé", "ANNULE");
            return;
        }
        try {
            getContext().getContentResolver().takePersistableUriPermission(u, Intent.FLAG_GRANT_WRITE_URI_PERMISSION);
        } catch (SecurityException e) {
            // Certains espaces en ligne n'acceptent qu'une écriture : la première copie reste valable.
        }
        FILE.execute(() -> ecrire(call, u));
    }

    @PluginMethod
    public void ecrire(PluginCall call) {
        // Fichier lu à son tour : un autre a pu être choisi pendant l'attente.
        FILE.execute(() -> {
            String u = prefs().getString("uri", null);
            if (u == null) call.reject("Aucun fichier choisi", "AUCUN");
            else ecrire(call, Uri.parse(u));
        });
    }

    private void ecrire(PluginCall call, Uri u) {
        try (OutputStream o = getContext().getContentResolver().openOutputStream(u, "wt")) {
            if (o == null) throw new IOException("Fichier inaccessible");
            o.write(call.getString("texte", "").getBytes(StandardCharsets.UTF_8));
        } catch (IOException | RuntimeException e) {
            prefs().edit().putBoolean("echec", true).apply();
            call.reject("Écriture impossible", "ECHEC", new Exception(e));
            return;
        }
        prefs().edit().putString("uri", u.toString()).putString("nom", nom(u)).putLong("quand", System.currentTimeMillis()).putBoolean("echec", false).apply();
        call.resolve(etat());
    }

    private String nom(Uri u) {
        try (Cursor c = getContext().getContentResolver().query(u, new String[] { OpenableColumns.DISPLAY_NAME }, null, null, null)) {
            return c != null && c.moveToFirst() ? c.getString(0) : "";
        } catch (RuntimeException e) {
            return "";
        }
    }

    private JSObject etat() {
        SharedPreferences p = prefs();
        JSObject o = new JSObject();
        o.put("choisi", p.contains("uri"));
        o.put("nom", p.getString("nom", ""));
        o.put("quand", p.getLong("quand", 0));
        o.put("echec", p.getBoolean("echec", false));
        return o;
    }

    @PluginMethod
    public void etat(PluginCall call) {
        call.resolve(etat());
    }

    @PluginMethod
    public void oublier(PluginCall call) {
        prefs().edit().clear().apply();
        // À refaire après les écritures déjà demandées : elles retiennent leur fichier en finissant.
        FILE.execute(() -> {
            prefs().edit().clear().apply();
            call.resolve();
        });
    }
}
