package com.guich25.workout;

import android.app.NotificationManager;
import android.content.Intent;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.lang.ref.WeakReference;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Lien entre la page web et les rappels Android. */
@CapacitorPlugin(name = "Rappels")
public class RappelsPlugin extends Plugin {

    private static WeakReference<RappelsPlugin> actif = new WeakReference<>(null);

    @Override
    public void load() {
        actif = new WeakReference<>(this);
        ouverture(getActivity().getIntent());
    }

    @Override
    protected void handleOnNewIntent(Intent i) {
        super.handleOnNewIntent(i);
        ouverture(i);
    }

    /** L'application est ouverte pendant qu'une action arrive : la page la reprend tout de suite. */
    static void prevenir() {
        RappelsPlugin p = actif.get();
        if (p != null) p.notifyListeners("file", new JSObject());
    }

    private void ouverture(Intent i) {
        String r = i == null ? null : i.getStringExtra(Alarmes.EXTRA);
        if (r == null) return;
        try {
            JSONObject o = new JSONObject(r);
            JSObject d = new JSObject();
            d.put("acte", i.getStringExtra(Alarmes.ACTE));
            d.put("extra", o.optJSONObject("extra"));
            getContext().getSystemService(NotificationManager.class).cancel(o.getInt("id"));
            i.removeExtra(Alarmes.EXTRA);
            notifyListeners("ouvrir", d, true);
        } catch (JSONException e) {
            // Rappel illisible : l'application s'ouvre simplement.
        }
    }

    @PluginMethod
    public void programmer(PluginCall call) {
        JSArray l = call.getArray("liste", new JSArray());
        try {
            Alarmes.remplacer(getContext(), new JSONArray(l.toString()));
            call.resolve();
        } catch (JSONException e) {
            call.reject("Liste de rappels illisible", e);
        }
    }

    @PluginMethod
    public void attente(PluginCall call) throws JSONException {
        JSONArray l = Alarmes.lire(getContext(), "liste");
        int n = 0;
        for (int i = 0; i < l.length(); i++) if (l.getJSONObject(i).getLong("at") > System.currentTimeMillis()) n++;
        JSObject o = new JSObject();
        o.put("nombre", n);
        call.resolve(o);
    }

    /** Actions faites depuis une notification ou le widget, dans l'ordre. */
    @PluginMethod
    public void vider(PluginCall call) {
        JSObject o = new JSObject();
        o.put("actions", Alarmes.vider(getContext()));
        call.resolve(o);
    }

    @PluginMethod
    public void retirer(PluginCall call) throws JSONException {
        JSArray l = call.getArray("ids", new JSArray());
        NotificationManager m = getContext().getSystemService(NotificationManager.class);
        for (int i = 0; i < l.length(); i++) m.cancel(l.getInt(i));
        call.resolve();
    }
}
