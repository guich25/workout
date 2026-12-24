package com.guich25.workout;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.util.Log;
import org.json.JSONException;
import org.json.JSONObject;

/** Heure d'un rappel, boutons de la notification, et reprise des alarmes après un redémarrage. */
public class RappelReceiver extends BroadcastReceiver {

    @Override
    public void onReceive(Context c, Intent i) {
        String a = i.getAction(), r = i.getStringExtra(Alarmes.EXTRA);
        try {
            if (r == null) Alarmes.poser(c);
            else if (Alarmes.AFFICHER.equals(a)) Alarmes.afficher(c, new JSONObject(r));
            else {
                Alarmes.noter(c, new JSONObject(r), Alarmes.FAIT.equals(a) ? "done" : "later");
                RappelsPlugin.prevenir();
            }
            ActionWidget.dessiner(c);
        } catch (JSONException e) {
            Log.e("Workout", "Rappel illisible", e);
        }
    }
}
