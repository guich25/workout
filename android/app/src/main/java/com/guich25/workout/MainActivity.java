package com.guich25.workout;

import android.graphics.Color;
import android.os.Bundle;
import android.view.View;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(ScreenPlugin.class);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        // Anciennes WebView (< 140) : Capacitor garde des marges sous les barres système, on les teinte comme l'en-tête.
        ((View) getBridge().getWebView().getParent()).setBackgroundColor(Color.parseColor("#2A3BFF"));
    }
}
