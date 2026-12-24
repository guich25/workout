package com.guich25.workout;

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
        call.resolve(o);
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
