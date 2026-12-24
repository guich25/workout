package com.guich25.workout;

import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Build;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.time.Instant;
import org.json.JSONArray;

/** Pont vers Santé Connect. Chaque donnée a sa propre autorisation : l'application se contente de celles qui sont accordées. */
@CapacitorPlugin(
    name = "Sante",
    permissions = @Permission(
        alias = "sante",
        strings = {
            SantePlugin.P + "READ_WEIGHT",
            SantePlugin.P + "READ_SLEEP",
            SantePlugin.P + "READ_RESTING_HEART_RATE",
            SantePlugin.P + "READ_EXERCISE",
            SantePlugin.P + "READ_DISTANCE",
            SantePlugin.P + "WRITE_WEIGHT",
            SantePlugin.P + "WRITE_HYDRATION",
            SantePlugin.P + "WRITE_EXERCISE",
            SantePlugin.P + "WRITE_DISTANCE"
        }
    )
)
public class SantePlugin extends Plugin {

    static final String P = "android.permission.health.";
    private Sante sante;

    @Override
    public void load() {
        if (Build.VERSION.SDK_INT >= 34) sante = new Sante(getContext());
    }

    private boolean possible() {
        return Build.VERSION.SDK_INT >= 34 && sante != null && sante.possible();
    }

    private boolean a(String p) {
        return getContext().checkSelfPermission(P + p) == PackageManager.PERMISSION_GRANTED;
    }

    @PluginMethod
    public void etat(PluginCall call) {
        JSObject o = new JSObject().put("possible", possible());
        JSArray l = new JSArray();
        String[] tous = { "READ_WEIGHT", "READ_SLEEP", "READ_RESTING_HEART_RATE", "READ_EXERCISE", "WRITE_WEIGHT", "WRITE_HYDRATION", "WRITE_EXERCISE", "WRITE_DISTANCE" };
        if (possible()) for (String p : tous) if (a(p)) l.put(p);
        call.resolve(o.put("accords", l));
    }

    @PluginMethod
    public void demander(PluginCall call) {
        if (possible()) requestPermissionForAlias("sante", call, "repondu");
        else etat(call);
    }

    @PermissionCallback
    private void repondu(PluginCall call) {
        etat(call);
    }

    @PluginMethod
    public void lire(PluginCall call) {
        if (!possible()) {
            call.reject("Santé Connect absent", "ABSENT");
            return;
        }
        // La lecture de plus de 30 jours avant l'accord demande une autre autorisation, dont l'application n'a pas besoin.
        Instant d = Instant.ofEpochMilli(call.getLong("debut", System.currentTimeMillis()));
        JSObject o = new JSObject();
        Runnable fin = () -> call.resolve(o);
        Runnable seances = () -> {
            if (a("READ_EXERCISE")) sante.lireSeances(d, a("READ_DISTANCE"), l -> { o.put("seances", l); fin.run(); }, e -> echec(call, e));
            else fin.run();
        };
        Runnable coeur = () -> {
            if (a("READ_RESTING_HEART_RATE")) sante.lireCoeur(d, l -> { o.put("coeur", l); seances.run(); }, e -> echec(call, e));
            else seances.run();
        };
        Runnable sommeil = () -> {
            if (a("READ_SLEEP")) sante.lireSommeil(d, l -> { o.put("sommeil", l); coeur.run(); }, e -> echec(call, e));
            else coeur.run();
        };
        if (a("READ_WEIGHT")) sante.lirePoids(d, l -> { o.put("poids", l); sommeil.run(); }, e -> echec(call, e));
        else sommeil.run();
    }

    /** ajouts : [{id, v, type, a, b, n, k, titre}], retraits : [{id, type}]. */
    @PluginMethod
    public void ecrire(PluginCall call) {
        if (!possible()) {
            call.reject("Santé Connect absent", "ABSENT");
            return;
        }
        JSONArray plus = call.getArray("ajouts", new JSArray());
        JSONArray moins = call.getArray("retraits", new JSArray());
        sante.effacer(moins, () -> sante.ecrire(plus, call::resolve, e -> echec(call, e)), e -> echec(call, e));
    }

    @PluginMethod
    public void ouvrir(PluginCall call) {
        Intent i = new Intent("android.health.connect.action.MANAGE_HEALTH_PERMISSIONS").putExtra(Intent.EXTRA_PACKAGE_NAME, getContext().getPackageName());
        try {
            getActivity().startActivity(i);
            call.resolve();
        } catch (RuntimeException e) {
            call.reject("Santé Connect introuvable", "ABSENT", e);
        }
    }

    private void echec(PluginCall call, Exception e) {
        call.reject("Santé Connect a refusé l'échange", "ECHEC", e);
    }
}
