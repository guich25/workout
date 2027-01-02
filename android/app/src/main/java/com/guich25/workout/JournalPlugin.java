package com.guich25.workout;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;

/** Remet à la page les pannes gardées par Journal. */
@CapacitorPlugin(name = "Journal")
public class JournalPlugin extends Plugin {

    @PluginMethod
    public void lire(PluginCall call) {
        JSArray l = new JSArray();
        String[] noms = Journal.dossier(getContext()).list();
        if (noms != null) for (String nom : noms) {
            try {
                JSObject o = new JSObject();
                o.put("quand", Long.parseLong(nom));
                o.put("t", new String(Files.readAllBytes(new File(Journal.dossier(getContext()), nom).toPath()), StandardCharsets.UTF_8));
                l.put(o);
            } catch (IOException | NumberFormatException e) {
                // Un fichier illisible n'empêche pas de lire les autres.
            }
        }
        call.resolve(new JSObject().put("l", l));
    }

    @PluginMethod
    public void effacer(PluginCall call) {
        new File(Journal.dossier(getContext()), String.valueOf(call.getLong("quand", 0L))).delete();
        call.resolve();
    }
}
