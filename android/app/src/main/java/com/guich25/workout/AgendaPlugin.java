package com.guich25.workout;

import android.Manifest;
import android.content.ContentUris;
import android.database.Cursor;
import android.net.Uri;
import android.provider.CalendarContract.Attendees;
import android.provider.CalendarContract.Events;
import android.provider.CalendarContract.Instances;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

/** Créneaux occupés de l'agenda du téléphone. Seules les heures sont lues : ni titres, ni lieux, ni invités. */
@CapacitorPlugin(name = "Agenda", permissions = @Permission(alias = "agenda", strings = Manifest.permission.READ_CALENDAR))
public class AgendaPlugin extends Plugin {

    @PluginMethod
    public void demander(PluginCall call) {
        if (getPermissionState("agenda") == PermissionState.GRANTED) etat(call);
        else requestPermissionForAlias("agenda", call, "etat");
    }

    @PermissionCallback
    private void etat(PluginCall call) {
        JSObject o = new JSObject();
        o.put("accord", getPermissionState("agenda") == PermissionState.GRANTED);
        call.resolve(o);
    }

    @PluginMethod
    public void lire(PluginCall call) {
        if (getPermissionState("agenda") != PermissionState.GRANTED) {
            call.reject("Agenda non autorisé", "REFUS");
            return;
        }
        Uri.Builder u = Instances.CONTENT_URI.buildUpon();
        ContentUris.appendId(u, call.getLong("debut", 0L));
        ContentUris.appendId(u, call.getLong("fin", 0L));
        String[] champs = { Instances.BEGIN, Instances.END };
        String filtre = Instances.VISIBLE + "=1 AND " + Instances.ALL_DAY + "=0 AND " + Instances.AVAILABILITY + "<>" + Events.AVAILABILITY_FREE
            + " AND " + Instances.SELF_ATTENDEE_STATUS + "<>" + Attendees.ATTENDEE_STATUS_DECLINED
            + " AND (" + Instances.STATUS + " IS NULL OR " + Instances.STATUS + "<>" + Events.STATUS_CANCELED + ")";
        JSArray l = new JSArray();
        try (Cursor q = getContext().getContentResolver().query(u.build(), champs, filtre, null, Instances.BEGIN)) {
            while (q != null && q.moveToNext()) {
                JSObject o = new JSObject();
                o.put("a", q.getLong(0));
                o.put("b", q.getLong(1));
                l.put(o);
            }
        } catch (RuntimeException e) {
            call.reject("Agenda illisible", "ECHEC", e);
            return;
        }
        JSObject o = new JSObject();
        o.put("occupe", l);
        call.resolve(o);
    }
}
