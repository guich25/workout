package com.guich25.workout;

import android.view.WindowManager;
import androidx.core.content.ContextCompat;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Garde l'écran allumé pendant une séance guidée. */
@CapacitorPlugin(name = "Screen")
public class ScreenPlugin extends Plugin {

    @PluginMethod
    public void keepOn(PluginCall call) {
        boolean on = Boolean.TRUE.equals(call.getBoolean("on", false));
        getActivity().runOnUiThread(() -> {
            if (on) getActivity().getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            else getActivity().getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            call.resolve();
        });
    }

    /** Fond sous les barres système, visible avec les anciennes WebView : il suit le graphite du repos. */
    @PluginMethod
    public void fond(PluginCall call) {
        int couleur = Boolean.TRUE.equals(call.getBoolean("sombre", false)) ? R.color.fond_repos : R.color.fond;
        getActivity().runOnUiThread(() -> {
            getActivity().getWindow().getDecorView().setBackgroundColor(ContextCompat.getColor(getActivity(), couleur));
            call.resolve();
        });
    }
}
