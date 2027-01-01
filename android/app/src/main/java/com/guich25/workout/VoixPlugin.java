package com.guich25.workout;

import android.speech.tts.Voice;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Coach vocal de la page web. */
@CapacitorPlugin(name = "Voix")
public class VoixPlugin extends Plugin {

    private Parole parole;

    @PluginMethod
    public void preparer(PluginCall call) {
        if (parole == null) parole = new Parole(getContext(), () -> repondre(call));
        else repondre(call);
    }

    private void repondre(PluginCall call) {
        JSObject o = new JSObject();
        o.put("prete", parole != null && parole.prete());
        JSArray liste = new JSArray();
        if (parole != null) {
            for (Voice v : parole.voix()) liste.put(new JSObject().put("id", v.getName()).put("pays", v.getLocale().getCountry()));
            o.put("choix", parole.choix());
        }
        o.put("voix", liste);
        call.resolve(o);
    }

    @PluginMethod
    public void choisir(PluginCall call) {
        if (parole != null) parole.choisir(call.getString("id", ""));
        call.resolve();
    }

    @PluginMethod
    public void parler(PluginCall call) {
        if (parole != null) parole.dire(call.getString("texte", ""), Boolean.TRUE.equals(call.getBoolean("suite", false)), call.getFloat("vitesse", 1.05f));
        call.resolve();
    }

    @PluginMethod
    public void taire(PluginCall call) {
        if (parole != null) parole.taire();
        call.resolve();
    }

    @Override
    protected void handleOnDestroy() {
        if (parole != null) parole.fermer();
        parole = null;
    }
}
