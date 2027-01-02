package com.guich25.workout;

import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import androidx.core.content.ContextCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(ScreenPlugin.class);
        registerPlugin(RappelsPlugin.class);
        registerPlugin(VoixPlugin.class);
        registerPlugin(FichierPlugin.class);
        registerPlugin(AgendaPlugin.class);
        registerPlugin(ProduitPlugin.class);
        registerPlugin(CapteurPlugin.class);
        registerPlugin(TrajetPlugin.class);
        registerPlugin(PasPlugin.class);
        registerPlugin(SantePlugin.class);
        registerPlugin(JournalPlugin.class);
        registerPlugin(MajPlugin.class);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        // Anciennes WebView (< 140) : Capacitor garde des marges sous les barres système, on les teinte comme l'en-tête.
        getWindow().getDecorView().setBackgroundColor(ContextCompat.getColor(this, R.color.fond));
    }
}
