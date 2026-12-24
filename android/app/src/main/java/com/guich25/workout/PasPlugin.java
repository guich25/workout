package com.guich25.workout;

import android.Manifest;
import android.os.Build;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import com.google.android.gms.common.ConnectionResult;
import com.google.android.gms.common.GoogleApiAvailability;
import com.google.android.gms.fitness.FitnessLocal;
import com.google.android.gms.fitness.LocalRecordingClient;
import com.google.android.gms.fitness.data.LocalBucket;
import com.google.android.gms.fitness.data.LocalDataPoint;
import com.google.android.gms.fitness.data.LocalDataSet;
import com.google.android.gms.fitness.data.LocalDataType;
import com.google.android.gms.fitness.data.LocalField;
import com.google.android.gms.fitness.request.LocalDataReadRequest;
import java.util.concurrent.TimeUnit;

/** Pas comptés par le téléphone, sans compte Google. Les services Google Play gardent dix jours sur l'appareil. */
@CapacitorPlugin(name = "Pas", permissions = @Permission(alias = "activite", strings = Manifest.permission.ACTIVITY_RECOGNITION))
public class PasPlugin extends Plugin {

    private boolean accord() {
        return Build.VERSION.SDK_INT < 29 || getPermissionState("activite") == PermissionState.GRANTED;
    }

    private boolean possible() {
        return GoogleApiAvailability.getInstance().isGooglePlayServicesAvailable(getContext(), LocalRecordingClient.LOCAL_RECORDING_CLIENT_MIN_VERSION_CODE) == ConnectionResult.SUCCESS;
    }

    @PluginMethod
    public void activer(PluginCall call) {
        if (!possible()) call.reject("Services Google Play absents ou trop anciens", "ABSENT");
        else if (accord()) abonner(call);
        else requestPermissionForAlias("activite", call, "abonner");
    }

    @PermissionCallback
    private void abonner(PluginCall call) {
        if (!accord()) {
            call.reject("Activité physique non autorisée", "REFUS");
            return;
        }
        FitnessLocal.getLocalRecordingClient(getContext())
            .subscribe(LocalDataType.TYPE_STEP_COUNT_DELTA)
            .addOnSuccessListener(v -> call.resolve())
            .addOnFailureListener(e -> call.reject("Comptage impossible", "ECHEC", e));
    }

    @PluginMethod
    public void arreter(PluginCall call) {
        if (possible()) FitnessLocal.getLocalRecordingClient(getContext()).unsubscribe(LocalDataType.TYPE_STEP_COUNT_DELTA);
        call.resolve();
    }

    /** Pas par tranche de 24 h depuis debut, en millisecondes. */
    @PluginMethod
    public void lire(PluginCall call) {
        if (!possible() || !accord()) {
            call.reject("Comptage indisponible", possible() ? "REFUS" : "ABSENT");
            return;
        }
        LocalDataReadRequest r = new LocalDataReadRequest.Builder()
            .aggregate(LocalDataType.TYPE_STEP_COUNT_DELTA)
            .bucketByTime(1, TimeUnit.DAYS)
            .setTimeRange(call.getLong("debut", 0L), System.currentTimeMillis(), TimeUnit.MILLISECONDS)
            .build();
        FitnessLocal.getLocalRecordingClient(getContext())
            .readData(r)
            .addOnSuccessListener(rep -> {
                JSArray l = new JSArray();
                for (LocalBucket b : rep.getBuckets()) {
                    int n = 0;
                    for (LocalDataSet s : b.getDataSets()) for (LocalDataPoint p : s.getDataPoints()) n += p.getValue(LocalField.FIELD_STEPS).asInt();
                    JSObject o = new JSObject();
                    o.put("t", b.getStartTime(TimeUnit.MILLISECONDS));
                    o.put("n", n);
                    l.put(o);
                }
                JSObject o = new JSObject();
                o.put("jours", l);
                call.resolve(o);
            })
            .addOnFailureListener(e -> call.reject("Lecture impossible", "ECHEC", e));
    }
}
