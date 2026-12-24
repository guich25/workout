package com.guich25.workout;

import android.Manifest;
import android.content.Intent;
import android.location.LocationManager;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import org.json.JSONException;

/** Sorties mesurées par le GPS du téléphone. Les positions ne quittent jamais l'appareil. */
@CapacitorPlugin(
    name = "Trajet",
    permissions = {
        @Permission(alias = "position", strings = { Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION }),
        @Permission(alias = "precise", strings = Manifest.permission.ACCESS_FINE_LOCATION)
    }
)
public class TrajetPlugin extends Plugin {

    @PluginMethod
    public void demander(PluginCall call) {
        if (precise()) droits(call);
        else requestPermissionForAlias("position", call, "droits");
    }

    private boolean precise() {
        return getPermissionState("precise") == PermissionState.GRANTED;
    }

    @PermissionCallback
    private void droits(PluginCall call) {
        JSObject o = new JSObject();
        o.put("accord", precise());
        o.put("gps", getContext().getSystemService(LocationManager.class).isProviderEnabled(LocationManager.GPS_PROVIDER));
        call.resolve(o);
    }

    @PluginMethod
    public void demarrer(PluginCall call) {
        if (!precise()) {
            call.reject("Position précise non autorisée", "REFUS");
            return;
        }
        try {
            TrajetService.nouvelle(getContext(), call.getObject("reglages", new JSObject()));
        } catch (JSONException e) {
            call.reject("Réglages illisibles", e);
            return;
        }
        lancer(call);
    }

    private void lancer(PluginCall call) {
        try {
            getContext().startForegroundService(new Intent(getContext(), TrajetService.class));
            call.resolve();
        } catch (RuntimeException e) {
            call.reject("Android a refusé le suivi", "ECHEC", e);
        }
    }

    @PluginMethod
    public void pause(PluginCall call) {
        TrajetService.pause(getContext());
        call.resolve();
    }

    /** Reprend après une pause, ou après un arrêt de l'application. */
    @PluginMethod
    public void reprendre(PluginCall call) {
        TrajetService.reprendre(getContext());
        if (TrajetService.vivante()) call.resolve();
        else lancer(call);
    }

    @PluginMethod
    public void terminer(PluginCall call) throws JSONException {
        TrajetService.terminer(getContext());
        etat(call);
    }

    @PluginMethod
    public void oublier(PluginCall call) {
        TrajetService.oublier(getContext());
        call.resolve();
    }

    @PluginMethod
    public void etat(PluginCall call) throws JSONException {
        call.resolve(JSObject.fromJSONObject(TrajetService.etat(getContext(), call.getInt("depuis", 0))));
    }
}
