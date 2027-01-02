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
import java.io.File;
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

    private Copie copie() {
        return new Copie(new File(getContext().getFilesDir(), "sauvegarde.json"));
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
        FILE.execute(() -> ecrire(call, u, texte(call), System.currentTimeMillis(), call.getBoolean("garder", true)));
    }

    @PluginMethod
    public void ecrire(PluginCall call) {
        // Fichier lu à son tour : un autre a pu être choisi pendant l'attente.
        FILE.execute(() -> {
            String u = prefs().getString("uri", null);
            if (u == null) call.reject("Aucun fichier choisi", "AUCUN");
            else ecrire(call, Uri.parse(u), texte(call), System.currentTimeMillis(), true);
        });
    }

    private static byte[] texte(PluginCall call) {
        return call.getString("texte", "").getBytes(StandardCharsets.UTF_8);
    }

    private void ecrire(PluginCall call, Uri u, byte[] texte, long quand, boolean garder) {
        try {
            // L'ouverture vide le fichier choisi : une copie complète est d'abord gardée ici. Sans elle, le fichier n'est pas touché.
            if (garder) copie().garder(texte);
            // Sur le disque avant d'ouvrir : si l'application est arrêtée ensuite, sa réouverture sait que ce fichier est à réécrire.
            prefs().edit().putString("entame", u.toString()).commit();
            try (OutputStream o = getContext().getContentResolver().openOutputStream(u, "wt")) {
                if (o == null) throw new IOException("Fichier inaccessible");
                o.write(texte);
            }
        } catch (IOException | RuntimeException e) {
            prefs().edit().putBoolean("echec", true).apply();
            call.reject("Écriture impossible : " + e, "ECHEC", new Exception(e));
            return;
        }
        prefs().edit().putString("uri", u.toString()).putString("nom", nom(u)).putLong("quand", quand).putBoolean("echec", false).remove("entame").apply();
        call.resolve(etat());
    }

    // Seulement le fichier tenu à jour : un nouveau fichier dont la première écriture a été coupée n'est pas encore adopté.
    private boolean interrompue() {
        String u = prefs().getString("entame", null);
        return u != null && u.equals(prefs().getString("uri", null));
    }

    /** Réécrit en entier, depuis la copie gardée ici, le fichier laissé incomplet par un arrêt. Marche aussi quand les données de la page sont illisibles. */
    @PluginMethod
    public void reparer(PluginCall call) {
        FILE.execute(() -> {
            if (!interrompue()) {
                call.resolve(etat());
                return;
            }
            try {
                byte[] t = copie().lire();
                if (t == null) call.reject("Aucune copie", "AUCUN");
                else ecrire(call, Uri.parse(prefs().getString("uri", null)), t, copie().quand(), false);
            } catch (IOException e) {
                call.reject("Copie illisible", "ECHEC", e);
            }
        });
    }

    /** Lue sans attendre son tour : elle est toujours complète, et un espace en ligne lent ne doit pas retarder une restauration. */
    @PluginMethod
    public void copie(PluginCall call) {
        try {
            byte[] t = copie().lire();
            JSObject o = new JSObject();
            if (t != null) o.put("texte", new String(t, StandardCharsets.UTF_8));
            call.resolve(o);
        } catch (IOException e) {
            call.reject("Copie illisible", "ECHEC", e);
        }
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
        o.put("interrompue", interrompue());
        return o;
    }

    @PluginMethod
    public void etat(PluginCall call) {
        call.resolve(etat());
    }

    @PluginMethod
    public void oublier(PluginCall call) {
        prefs().edit().clear().apply();
        copie().effacer();
        // À refaire après les écritures déjà demandées : elles retiennent leur fichier en finissant.
        FILE.execute(() -> {
            prefs().edit().clear().apply();
            copie().effacer();
            call.resolve();
        });
    }
}
